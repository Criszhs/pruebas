const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 4176);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Puerto inválido. PORT debe ser un número entero entre 1 y 65535.');
  process.exit(1);
}
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = http.createServer((req, res) => {
  let file;
  try { file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname)); }
  catch { res.writeHead(400); return res.end('Solicitud inválida'); }
  if (file === root) file = path.join(root, 'dashboard.html');
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative) || relative.split(path.sep).some(p => p.startsWith('.')) || relative.startsWith('node_modules')) {
    res.writeHead(403); return res.end('Acceso denegado');
  }
  fs.readFile(file, (error, body) => {
    if (error) { res.writeHead(404); return res.end('Archivo no encontrado'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  });
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE'
    ? `El puerto ${port} ya está ocupado. Si abriste esta carpeta con Live Server, usa la pestaña que abrió; no inicies ambos servidores a la vez. Para usar npm start, detén primero Live Server u otro servidor en ese puerto y vuelve a intentarlo.`
    : `No se pudo iniciar el servidor local: ${error.message}`);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Local: http://127.0.0.1:${port}/dashboard.html`));
