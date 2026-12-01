const { spawn } = require('child_process');

const server = spawn(process.execPath, ['server.js'], { stdio: 'ignore' });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  await wait(500);
  const base = 'http://127.0.0.1:3000/api/favorites';

  await fetch(base, { method: 'DELETE' });
  const add = await fetch(base, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: ' Pikachu ' })
  });
  if (add.status !== 201) throw new Error('POST favoritos falló');

  const list = await (await fetch(base)).json();
  if (!list.favorites.includes('pikachu')) throw new Error('GET no encontró pikachu');

  const remove = await fetch(`${base}/pikachu`, { method: 'DELETE' });
  if (remove.status !== 200) throw new Error('DELETE favorito falló');

  const empty = await (await fetch(base)).json();
  if (empty.favorites.length !== 0) throw new Error('El favorito no se eliminó');

  console.log('Pruebas API aprobadas: crear, listar y eliminar favorito.');
}

main().then(() => server.kill(), error => {
  console.error(error);
  server.kill();
  process.exitCode = 1;
});
