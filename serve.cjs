const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname);
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2'
};
http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const reply = (status, text) => { res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(req.method === 'HEAD' ? undefined : text); };
  if (!['GET', 'HEAD'].includes(req.method)) { res.setHeader('Allow', 'GET, HEAD'); return reply(405, 'Method not allowed'); }
  let pathname;
  try { pathname = decodeURIComponent((req.url || '/').split('?')[0]); }
  catch { return reply(400, 'Malformed URL'); }
  if (!pathname.startsWith('/') || /[\\\0]/.test(pathname) || pathname.split('/').some(segment => segment.startsWith('.'))) return reply(403, 'Forbidden');
  const candidate = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
  if (!candidate.startsWith(root + path.sep)) return reply(403, 'Forbidden');
  const type = types[path.extname(candidate).toLowerCase()];
  if (!type) return reply(404, 'Not found');
  fs.realpath(candidate, (realError, realPath) => {
    if (realError) return reply(404, 'Not found');
    if (!realPath.startsWith(root + path.sep)) return reply(403, 'Forbidden');
    fs.readFile(realPath, (error, body) => {
      if (error) return reply(404, 'Not found');
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    });
  });
}).listen(port, '127.0.0.1', () => console.log(`Ruwa Studio en http://127.0.0.1:${port}`));
