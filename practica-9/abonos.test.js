// Contrato de la funcionalidad "abonos parciales": escrito ANTES de pedirle código a la IA.
const { calcularMoraConAbonos } = require('../practica-4/fiados');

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
function assertThrows(fn, mensajeEsperado) {
  try { fn(); } catch (e) {
    if (mensajeEsperado && !e.message.includes(mensajeEsperado)) {
      throw new Error(`lanzó otro error: "${e.message}"`);
    }
    return;
  }
  throw new Error('se esperaba que lanzara un error');
}
// ------------------------------------------------

test('los abonos reducen el saldo antes de calcular la mora', () => {
  const mora = calcularMoraConAbonos(1000, [200, 300], 10);
  assertEqual(mora, 25); // 5 % de 500
});

test('sin abonos se comporta igual que calcularMora', () => {
  assertEqual(calcularMoraConAbonos(1000, [], 10), 50);
});

test('si los abonos cubren todo el saldo no hay mora', () => {
  assertEqual(calcularMoraConAbonos(1000, [600, 600], 10), 0);
});

test('un abono negativo lanza error', () => {
  assertThrows(() => calcularMoraConAbonos(1000, [200, -50], 10), 'abonos');
});

test('un abono no numérico lanza error', () => {
  assertThrows(() => calcularMoraConAbonos(1000, ['200'], 10), 'abonos');
});

console.log(`\n${pasaron} pasaron, ${fallaron} fallaron`);
if (fallaron > 0) process.exit(1);
