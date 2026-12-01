const service = require('../services/favoritesService');

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

function list(req, res) {
  sendJson(res, 200, { favorites: service.getAll() });
}

function add(req, res) {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    try {
      const payload = JSON.parse(body || '{}');
      sendJson(res, 201, service.add(payload.name));
    } catch (error) {
      sendJson(res, 400, { error: error.message || 'JSON inválido.' });
    }
  });
}

function remove(req, res, name) {
  try {
    sendJson(res, 200, service.remove(decodeURIComponent(name)));
  } catch (error) {
    sendJson(res, 400, { error: error.message });
  }
}

function clear(req, res) {
  sendJson(res, 200, { favorites: service.clear() });
}

module.exports = { sendJson, list, add, remove, clear };
