const http = require('http');
const fs = require('fs');
const path = require('path');
const favoritesController = require('./controllers/favoritesController');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;

function handleApi(req, res, reqUrl) {
  if (req.method === 'GET' && reqUrl.pathname === '/api/favorites') {
    return favoritesController.list(req, res);
  }
  if (req.method === 'POST' && reqUrl.pathname === '/api/favorites') {
    return favoritesController.add(req, res);
  }
  if (req.method === 'DELETE' && reqUrl.pathname === '/api/favorites') {
    return favoritesController.clear(req, res);
  }
  const match = reqUrl.pathname.match(/^\/api\/favorites\/([^/]+)$/);
  if (req.method === 'DELETE' && match) {
    return favoritesController.remove(req, res, match[1]);
  }
  return favoritesController.sendJson(res, 404, { error: 'Endpoint no encontrado.' });
}

function serveStatic(reqUrl, res) {
  const relative = reqUrl.pathname === '/' ? 'index.html' : decodeURIComponent(reqUrl.pathname.slice(1));
  const filePath = path.resolve(ROOT, relative);
  if (!filePath.startsWith(ROOT + path.sep)) return favoritesController.sendJson(res, 403, { error: 'Acceso prohibido.' });

  fs.readFile(filePath, (error, content) => {
    if (error) return favoritesController.sendJson(res, 404, { error: 'Archivo no encontrado.' });
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
    res.writeHead(200, { 'Content-Type': `${types[path.extname(filePath)] || 'application/octet-stream'}; charset=utf-8` });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);
  if (reqUrl.pathname.startsWith('/api/')) return handleApi(req, res, reqUrl);
  serveStatic(reqUrl, res);
});

server.listen(PORT, HOST, () => {
  console.log(`Pokédex disponible en http://${HOST}:${PORT}`);
});
