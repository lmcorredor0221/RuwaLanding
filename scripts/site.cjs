// Única lista pública para el servidor de desarrollo y el artefacto de Azure.
const fs = require('node:fs');
const path = require('node:path');

const files = [
  'index.html', 'nosotros.html', 'para-instituciones.html', 'solicitar-demo.html',
  'productos/daniela.html', 'fundamentos/index.html', 'fundamentos/pistas.html',
  'fundamentos/tutoria.html', 'fundamentos/evidencia.html',
  'assets/styles.css', 'assets/site.js', 'assets/solicitud.js',
  'assets/experiencia.css', 'assets/experiencia.js', 'assets/criterio.js',
  'assets/lecturas.css', 'assets/img/lectura-pistas.svg',
  'assets/img/lectura-tutoria.svg', 'assets/img/lectura-evidencia.svg',
  'assets/img/ruwa-studio-logo.jpg', 'assets/img/daniela-author.webp',
  'assets/img/daniela-evaluator.webp', 'assets/img/daniela-thinking.webp',
  'assets/img/daniela-mascota.webp', 'robots.txt', 'sitemap.xml'
];
module.exports = files;

if (require.main === module) {
  const root = fs.realpathSync(path.resolve(__dirname, '..'));
  const output = path.join(root, 'site');
  const approved = new Set([...files, 'staticwebapp.config.json']);
  // Se puede repetir la compilación sin borrar archivos ni incluir recursos antiguos.
  function verifyDirectory(folder) {
    if (fs.lstatSync(folder).isSymbolicLink()) throw new Error('Directorio enlazado: ' + folder);
    for (const item of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, item.name);
      if (item.isDirectory() && !item.isSymbolicLink()) {
        verifyDirectory(full);
        continue;
      }
      const relative = path.relative(output, full).split(path.sep).join('/');
      if (!item.isFile() || fs.lstatSync(full).nlink !== 1 || !approved.has(relative)) {
        throw new Error('Archivo ajeno al paquete: ' + relative);
      }
    }
  }
  fs.mkdirSync(output, { recursive: true });
  verifyDirectory(output);
  for (const file of approved) {
    const source = path.join(root, file);
    if (fs.realpathSync(source) !== source || !fs.statSync(source).isFile()) {
      throw new Error('Recurso público inválido: ' + file);
    }
    const target = path.join(output, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
  console.log('Sitio preparado en site/.');
}
