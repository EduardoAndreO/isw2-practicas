// Tests de caracterización: fijan el comportamiento ACTUAL antes de refactorizar.
// La misma suite corre contra enfermo.js y, cuando exista, contra sano.js.
const fs = require('fs');
const path = require('path');

// --- Mini-runner (el mismo de la Práctica 4) ---
let pasaron = 0;
let fallaron = 0;
function test(nombre, fn) {
  try { fn(); pasaron++; console.log(`  ✓ ${nombre}`); }
  catch (e) { fallaron++; console.log(`  ✗ ${nombre}\n      ${e.message}`); }
}
function assertEqual(actual, esperado) {
  if (actual !== esperado) throw new Error(`esperado ${esperado}, recibido ${actual}`);
}
function assertCerca(actual, esperado) {
  if (Math.abs(actual - esperado) > 0.005) throw new Error(`esperado ≈${esperado}, recibido ${actual}`);
}
// ------------------------------------------------

// Silenciamos console.log mientras corre el código bajo prueba.
function silencio(fn) {
  const original = console.log;
  console.log = () => {};
  try { return fn(); } finally { console.log = original; }
}

const modulos = ['enfermo', 'sano'].filter((m) => fs.existsSync(path.join(__dirname, `${m}.js`)));

for (const nombreModulo of modulos) {
  const { calc, calcTodos } = require(`./${nombreModulo}`);
  console.log(`\n${nombreModulo}.js`);

  const ana = { n: 'Ana', t: 'fijo', s: 16000, h: 160 };
  const beto = { n: 'Beto', t: 'fijo', s: 16000, h: 170 };
  const caro = { n: 'Caro', t: 'hora', s: 100, h: 150 };
  const dani = { n: 'Dani', t: 'hora', s: 100, h: 170 };
  const eli = { n: 'Eli', t: 'comision', s: 8000, v: 50000 };

  test('fijo sin horas extra: deducción con tramo sobre 15 000', () => {
    const r = silencio(() => calc(ana));
    assertCerca(r.bruto, 16000);
    assertCerca(r.deducciones, 660);
    assertCerca(r.neto, 15340);
  });

  test('fijo con 10 horas extra al 125 %', () => {
    const r = silencio(() => calc(beto));
    assertCerca(r.bruto, 17250);
    assertCerca(r.neto, 16421.25);
  });

  test('por hora exactamente en 15 000 no aplica tramo extra', () => {
    const r = silencio(() => calc(caro));
    assertCerca(r.bruto, 15000);
    assertCerca(r.deducciones, 525);
    assertCerca(r.neto, 14475);
  });

  test('por hora con extra pagan un 25 % adicional', () => {
    const r = silencio(() => calc(dani));
    assertCerca(r.bruto, 17250);
  });

  test('comisión: base más 3 % de ventas', () => {
    const r = silencio(() => calc(eli));
    assertCerca(r.bruto, 9500);
    assertCerca(r.neto, 9167.5);
  });

  test('tipo desconocido devuelve todo en 0', () => {
    const r = silencio(() => calc({ n: 'X', t: 'otro', s: 5000, h: 100 }));
    assertEqual(r.bruto, 0);
    assertEqual(r.neto, 0);
  });

  test('el recibo conserva el formato exacto', () => {
    const r = silencio(() => calc(ana));
    assertEqual(r.recibo, 'Ana | bruto: L 16000.00 | deducciones: L 660.00 | neto: L 15340.00');
  });

  test('calcTodos suma los netos', () => {
    const total = silencio(() => calcTodos([ana, caro, eli]));
    assertCerca(total, 38982.5);
  });

  test('calcTodos de lista vacía es 0', () => {
    assertEqual(silencio(() => calcTodos([])), 0);
  });
}

console.log(`\n${pasaron} pasaron, ${fallaron} fallaron`);
if (fallaron > 0) process.exit(1);
