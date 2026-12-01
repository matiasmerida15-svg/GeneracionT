// Variables globales
let allPokemons = [];
let filteredPokemons = [];
let favorites = [];
let currentFilter = 'all';
const POKEMON_API = 'https://pokeapi.co/api/v2/pokemon';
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
grid.innerHTML = pokemons.map(pokemon => `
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
onclick="event.stopPropagation(); toggleFavorite('${pokemon.name}')">
${isFavorite(pokemon.name) ? '❤️' : '🤍'}
</button>
</div>
</div>
`).join('');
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
function toggleFavorite(pokemonName) {
const index = favorites.indexOf(pokemonName);
if (index > -1) {
favorites.splice(index, 1);
} else {
favorites.push(pokemonName);
}
saveFavorites();
updateFavoriteCounts();
updateFavoriteButtons();
updateFavoritesPage();
}
function isFavorite(pokemonName) {
return favorites.includes(pokemonName);
}
function saveFavorites() {
localStorage.setItem('pokemonFavorites', JSON.stringify(favorites));
}
function loadFavorites() {
const saved = localStorage.getItem('pokemonFavorites');
favorites = saved ? JSON.parse(saved) : [];
}
function updateFavoriteCounts() {
const count = favorites.length;
document.querySelectorAll('.favorite-count').forEach(el => {
el.textContent = count;
});
}
function updateFavoriteButtons() {
document.querySelectorAll('.favorite-btn').forEach(btn => {
btn.classList.remove('active');
});
document.querySelectorAll('.pokemon-card').forEach(card => {
const name = card.querySelector('.pokemon-name').textContent.toLowerCase();
const btn = card.querySelector('.favorite-btn');
if (favorites.some(fav => fav === name || fav.includes(name))) {
btn.classList.add('active');
btn.textContent = '❤️';
} else {
btn.textContent = '🤍';
}
});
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
favGrid.innerHTML = favPokemon.map(pokemon => `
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
<button class="favorite-btn active"
onclick="event.stopPropagation(); toggleFavorite('${pokemon.name}')">
❤️
</button>
</div>
</div>
`).join('');
}
// Limpiar todos los favoritos
function clearAllFavorites() {
if (confirm('¿Estás seguro de que deseas eliminar todos tus favoritos?')) {
favorites = [];
saveFavorites();
updateFavoriteCounts();
updateFavoriteButtons();
updateFavoritesPage();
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