const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'favorites.json');

function read() {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, '[]', 'utf8');
  const parsed = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  return Array.isArray(parsed) ? parsed : [];
}

function write(favorites) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify([...new Set(favorites)], null, 2), 'utf8');
}

module.exports = { read, write };
