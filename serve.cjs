const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = new Set(require('./scripts/site.cjs'));
const root = path.resolve(__dirname, process.argv.includes('--site') ? 'site' : '.');
const { globalHeaders } = require('./staticwebapp.config.json');
// Nunca utilizar credenciales de producción en el servidor local.
const emulated = process.env.RUWA_USE_AZURITE === '1';
function localApi() {
  const { handler, table, LIMIT } = require('./api/inbox');
  const { TableClient } = require('./api/node_modules/@azure/data-tables');
  const receive = handler(TableClient.fromConnectionString('UseDevelopmentStorage=true', table));
  return async (req) => {
    const data = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > LIMIT) return { status: 413, jsonBody: { recibido: false } };
      data.push(chunk);
    }
    return receive({ method: req.method, headers: new Headers(req.headers),
      text: async () => Buffer.concat(data).toString('utf8') });
  };
}
const receive = emulated && localApi();
const port = Number(process.env.PORT || 4173);
const types = {
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2'
};
http.createServer(async (req, res) => {
  for (const [name, value] of Object.entries(globalHeaders)) res.setHeader(name, value);
  if (req.url === '/api/solicitudes') {
    let response = { status: 503, jsonBody: { recibido: false } };
    if (receive) {
      try { response = await receive(req); } catch { /* Sin acuse ante errores de transporte. */ }
    }
    res.writeHead(response.status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ ...response.jsonBody, prueba: true }));
  }
  const reply = (status, text) => { res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(req.method === 'HEAD' ? undefined : text); };
  if (!['GET', 'HEAD'].includes(req.method)) { res.setHeader('Allow', 'GET, HEAD'); return reply(405, 'Method not allowed'); }
  let pathname;
  try { pathname = decodeURIComponent((req.url || '/').split('?')[0]); }
  catch { return reply(400, 'Malformed URL'); }
  if (!pathname.startsWith('/') || /[\\\0]/.test(pathname) || pathname.split('/').some(segment => segment.startsWith('.'))) return reply(403, 'Forbidden');
  if (pathname === '/fundamentos') { res.writeHead(301, { Location: '/fundamentos/' }); return res.end(); }
  if (pathname.endsWith('/')) pathname += 'index.html';
  if (!files.has(pathname.slice(1))) return reply(404, 'Not found');
  const candidate = path.resolve(root, '.' + pathname);
  if (!candidate.startsWith(root + path.sep)) return reply(403, 'Forbidden');
  const type = types[path.extname(candidate).toLowerCase()];
  if (!type) return reply(404, 'Not found');
  fs.realpath(candidate, (realError, realPath) => {
    if (realError) return reply(404, 'Not found');
    if (realPath !== candidate) return reply(403, 'Forbidden');
    fs.readFile(realPath, (error, body) => {
      if (error) return reply(404, 'Not found');
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    });
  });
}).listen(port, '127.0.0.1', () => console.log(`Ruwa Studio en http://127.0.0.1:${port}`));
