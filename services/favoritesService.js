const repository = require('../repositories/favoritesRepository');

function normalizeName(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function getAll() {
  return repository.read();
}

function add(name) {
  const normalized = normalizeName(name);
  if (!normalized) throw new Error('El nombre del Pokémon es obligatorio.');
  const favorites = repository.read();
  if (!favorites.includes(normalized)) favorites.push(normalized);
  repository.write(favorites);
  return { favorites: repository.read(), added: normalized };
}

function remove(name) {
  const normalized = normalizeName(name);
  if (!normalized) throw new Error('El nombre del Pokémon es obligatorio.');
  const remaining = repository.read().filter(item => item !== normalized);
  repository.write(remaining);
  return { favorites: remaining, removed: normalized };
}

function clear() {
  repository.write([]);
  return [];
}

module.exports = { getAll, add, remove, clear };
