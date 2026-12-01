// Variables globales
let allPokemons = [];
let filteredPokemons = [];
let favorites = [];
let currentFilter = 'all';
const POKEMON_API = 'https://pokeapi.co/api/v2/pokemon';
const FAVORITES_API = '/api/favorites';
// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
loadFavorites();
updateFavoriteCounts();
loadInitialPokemons();
});

// Cargar Pokémon iniciales
async function loadInitialPokemons() {
showLoading();
try {
const response = await fetch(`${POKEMON_API}?limit=150`);
const data = await response.json();
for (const pokemon of data.results) {
const pokemonData = await fetch(pokemon.url).then(r => r.json());
allPokemons.push(pokemonData);
}
filteredPokemons = [...allPokemons];
displayPokemons(filteredPokemons);
hideLoading();
} catch (error) {
console.error('Error cargando Pokémon:', error);
hideLoading();
showError('Error al cargar los Pokémon');
}
}
// Mostrar Pokémon en la grid
function displayPokemons(pokemons) {
const grid = document.getElementById('pokemonGrid');
const noResults = document.getElementById('noResults');
if (pokemons.length === 0) {
grid.innerHTML = '';
noResults.style.display = 'block';
return;
}
noResults.style.display = 'none';
grid.innerHTML = pokemons.map(createPokemonCard).join('');
}
// Crear la tarjeta reutilizable de un Pokémon
function createPokemonCard(pokemon) {
return `
<div class="pokemon-card" onclick="showPokemonDetails('${pokemon.name}')">
<div class="pokemon-number">#${pokemon.id.toString().padStart(3, '0')}</div>
<img src="${pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}"
alt="${pokemon.name}"
class="pokemon-image"
onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
<div class="pokemon-name">${pokemon.name}</div>
<div class="pokemon-types">
${pokemon.types.map(type => `
<span class="type-badge type-${type.type.name}">${type.type.name}</span>
`).join('')}
</div>
<div class="pokemon-card-footer">
<span style="flex: 1;"></span>
<button class="favorite-btn ${isFavorite(pokemon.name) ? 'active' : ''}"
data-pokemon-name="${pokemon.name}"
onclick="event.stopPropagation(); toggleFavorite('${pokemon.name}')">
${isFavorite(pokemon.name) ? '❤️' : '🤍'}
</button>
</div>
</div>
`;
}
// Buscar Pokémon
function searchPokemon() {
const searchTerm = document.getElementById('searchInput').value.toLowerCase();
if (searchTerm === '') {
filteredPokemons = currentFilter === 'all'
? [...allPokemons]
: allPokemons.filter(p => p.types.some(t => t.type.name === currentFilter));
} else {
filteredPokemons = allPokemons.filter(pokemon =>
pokemon.name.toLowerCase().includes(searchTerm) ||
pokemon.id.toString().includes(searchTerm)
);
if (currentFilter !== 'all') {
filteredPokemons = filteredPokemons.filter(p =>
p.types.some(t => t.type.name === currentFilter)
);
}
}
displayPokemons(filteredPokemons);
}
// Filtrar por tipo
function filterByType(type) {
currentFilter = type;
// Actualizar botones activos
document.querySelectorAll('.filter-btn').forEach(btn => {
btn.classList.remove('active');
});
event.target.classList.add('active');

// Filtrar Pokémon
const searchTerm = document.getElementById('searchInput').value.toLowerCase();
if (type === 'all') {
filteredPokemons = allPokemons.filter(pokemon =>
pokemon.name.toLowerCase().includes(searchTerm) ||
pokemon.id.toString().includes(searchTerm)
);
} else {
filteredPokemons = allPokemons.filter(pokemon => {
const hasType = pokemon.types.some(t => t.type.name === type);
const matchesSearch = searchTerm === '' ||

pokemon.name.toLowerCase().includes(searchTerm) ||
pokemon.id.toString().includes(searchTerm);

return hasType && matchesSearch;
});
}
displayPokemons(filteredPokemons);
}
// Mostrar detalles del Pokémon en modal
async function showPokemonDetails(pokemonName) {
try {
const response = await fetch(`${POKEMON_API}/${pokemonName}`);
const pokemon = await response.json();
const modal = document.getElementById('detailsModal');
const modalBody = document.getElementById('modalBody');
const isFav = isFavorite(pokemon.name);
const typeColors = pokemon.types.map(type => `
<span class="type-badge type-${type.type.name}">${type.type.name}</span>
`).join('');
const statsHTML = pokemon.stats.map(stat => {
const maxStat = 255;
const percentage = (stat.base_stat / maxStat) * 100;
return `
<div class="stat-row">
<span class="stat-label">${stat.stat.name}</span>
<div class="stat-bar">
<div class="stat-fill" style="width: ${percentage}%"></div>
</div>
<span class="stat-value">${stat.base_stat}</span>
</div>
`;
}).join('');
const abilitiesHTML = pokemon.abilities.map(ability => `
<div class="ability">${ability.ability.name}</div>
`).join('');
modalBody.innerHTML = `
<div class="modal-header">
<div>
<h2>${pokemon.name}</h2>
<div class="pokemon-number">#${pokemon.id.toString().padStart(3, '0')}</div>
</div>
<button class="favorite-btn ${isFav ? 'active' : ''}"
data-pokemon-name="${pokemon.name}"
onclick="toggleFavorite('${pokemon.name}'); event.stopPropagation();">
${isFav ? '❤️' : '🤍'}
</button>
</div>
<img src="${pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}"
alt="${pokemon.name}"
class="modal-image"
onerror="this.src='https://via.placeholder.com/250?text=No+Image'">
<div class="pokemon-types">
${typeColors}
</div>
<div style="margin: 1.5rem 0; text-align: left;">
<p><strong>Altura:</strong> ${(pokemon.height / 10).toFixed(1)} m</p>
<p><strong>Peso:</strong> ${(pokemon.weight / 10).toFixed(1)} kg</p>
</div>
<div class="stats-container">
<h4 style="margin-bottom: 1rem; text-align: left;">Estadísticas</h4>
${statsHTML}
</div>
<div class="abilities-container">
<h4>Habilidades</h4>
<div class="abilities">
${abilitiesHTML}
</div>
</div>

`;
modal.classList.add('show');
} catch (error) {
console.error('Error cargando detalles:', error);
showError('Error al cargar los detalles del Pokémon');
}
}
// Cerrar modal
function closeModal() {
const modal = document.getElementById('detailsModal');
modal.classList.remove('show');
}
// Cerrar modal al hacer clic fuera
document.addEventListener('click', (event) => {
const modal = document.getElementById('detailsModal');
if (event.target === modal) {
closeModal();
}
});
// Sistema de Favoritos
function normalizePokemonName(pokemonName) {
return typeof pokemonName === 'string'
? pokemonName.trim().toLowerCase()
: '';
}
const favoriteStore = {
has(pokemonName) {
const normalizedName = normalizePokemonName(pokemonName);
return normalizedName !== '' && favorites.includes(normalizedName);
},
toggle(pokemonName) {
const normalizedName = normalizePokemonName(pokemonName);
if (normalizedName === '') {
return false;
}
const index = favorites.indexOf(normalizedName);
if (index > -1) {
favorites.splice(index, 1);
return false;
}
favorites.push(normalizedName);
return true;
},
clear() {
favorites = [];
},
load(savedFavorites) {
if (!savedFavorites) {
favorites = [];
return;
}
try {
const parsed = JSON.parse(savedFavorites);
favorites = Array.isArray(parsed)
? [...new Set(parsed
.map(normalizePokemonName)
.filter(Boolean))]
: [];
} catch (error) {
console.error('Error cargando favoritos:', error);
favorites = [];
}
},
save() {
localStorage.setItem('pokemonFavorites', JSON.stringify(favorites));
},
getAll() {
return [...favorites];
}
};
async function toggleFavorite(pokemonName) {
const wasFavorite = isFavorite(pokemonName);
favoriteStore.toggle(pokemonName);
syncFavorites();
try {
if (wasFavorite) {
await fetch(`${FAVORITES_API}/${encodeURIComponent(pokemonName.toLowerCase())}`, { method: 'DELETE' });
} else {
await fetch(FAVORITES_API, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ name: pokemonName })
});
}
} catch (error) {
console.warn('El favorito se guardó localmente, pero no pudo sincronizarse con el backend:', error);
}
}
function isFavorite(pokemonName) {
return favoriteStore.has(pokemonName);
}
function saveFavorites() {
favoriteStore.save();
}
async function loadFavorites() {
try {
const response = await fetch(FAVORITES_API);
if (!response.ok) throw new Error('No se pudo consultar el backend');
const data = await response.json();
favoriteStore.load(JSON.stringify(data.favorites));
const status = document.getElementById('backendStatus');
if (status) {
status.textContent = 'Backend conectado · favoritos persistidos en el servidor';
status.classList.add('status-connected');
status.classList.remove('status-local');
}
} catch (error) {
const status = document.getElementById('backendStatus');
if (status) {
status.textContent = 'Modo local · backend no disponible';
status.classList.add('status-local');
status.classList.remove('status-connected');
}
console.warn('Usando favoritos locales:', error);
favoriteStore.load(localStorage.getItem('pokemonFavorites'));
}
updateFavoriteCounts();
updateFavoriteButtons();
updateFavoritesPage();
}
function updateFavoriteCounts() {
const count = favorites.length;
document.querySelectorAll('.favorite-count').forEach(el => {
el.textContent = count;
});
}
function updateFavoriteButtons() {
document.querySelectorAll('.favorite-btn[data-pokemon-name]').forEach(btn => {
const name = btn.dataset.pokemonName.toLowerCase();
const active = isFavorite(name);
btn.classList.toggle('active', active);
btn.textContent = active ? '❤️' : '🤍';
});
}
function syncFavorites() {
saveFavorites();
updateFavoriteCounts();
updateFavoriteButtons();
updateFavoritesPage();
}
// Actualizar página de favoritos
function updateFavoritesPage() {
const favGrid = document.getElementById('favoritesGrid');
const noFavorites = document.getElementById('noFavorites');
const clearBtn = document.getElementById('clearBtn');
if (favorites.length === 0) {
favGrid.innerHTML = '';
noFavorites.style.display = 'block';
clearBtn.style.display = 'none';
return;
}
noFavorites.style.display = 'none';
clearBtn.style.display = 'block';

const favPokemon = allPokemons.filter(p => favorites.includes(p.name));
favGrid.innerHTML = favPokemon.map(createPokemonCard).join('');
}
// Limpiar todos los favoritos
async function clearAllFavorites() {
if (confirm('¿Estás seguro de que deseas eliminar todos tus favoritos?')) {
favoriteStore.clear();
syncFavorites();
try {
await fetch(FAVORITES_API, { method: 'DELETE' });
} catch (error) {
console.warn('La limpieza local se realizó, pero el backend no pudo sincronizarse:', error);
}
}
}
// Navegación entre páginas
function goToPage(pageId) {
// Ocultar todas las páginas
document.querySelectorAll('.page').forEach(page => {
page.classList.remove('active');
});
// Mostrar la página seleccionada
document.getElementById(pageId).classList.add('active');
// Si es la página de favoritos, actualizar
if (pageId === 'favoritesPage') {
updateFavoritesPage();
}
// Si es la página de búsqueda, asegurar que los Pokémon están cargados
if (pageId === 'searchPage' && allPokemons.length === 0) {
loadInitialPokemons();
}
// Scroll al inicio
window.scrollTo(0, 0);
// Cerrar modal si está abierto
closeModal();
}
// Mostrar/Ocultar loading
function showLoading() {
document.getElementById('loadingSpinner').style.display = 'flex';
}
function hideLoading() {
document.getElementById('loadingSpinner').style.display = 'none';
}
// Mostrar errores
function showError(message) {
alert(message);
}
// Permitir búsqueda con Enter
document.addEventListener('DOMContentLoaded', () => {
const searchInput = document.getElementById('searchInput');
if (searchInput) {
searchInput.addEventListener('keypress', (e) => {
if (e.key === 'Enter') {
searchPokemon();
}
});
}
});