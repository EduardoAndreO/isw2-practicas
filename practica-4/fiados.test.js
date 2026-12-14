const { calcularMora } = require('./fiados');

// --- Mini-runner (sin frameworks) ---
let pasaron = 0;
let fallaron = 0;
function test(nombre, fn) {
  try {
    fn();
    pasaron++;
    console.log(`  ✓ ${nombre}`);
  } catch (e) {
    fallaron++;
    console.log(`  ✗ ${nombre}\n      ${e.message}`);
  }
}
function assertEqual(actual, esperado) {
  if (actual !== esperado) throw new Error(`esperado ${esperado}, recibido ${actual}`);
}
function assertThrows(fn) {
  try { fn(); } catch (e) { return; }
  throw new Error('se esperaba que lanzara un error');
}
// ------------------------------------

test('aplica 5 % de mora cuando hay días vencidos', () => {
  // Arrange
  const monto = 1000;
  const dias = 10;
  // Act
  const mora = calcularMora(monto, dias);
  // Assert
  assertEqual(mora, 50);
});

test('no cobra mora con 0 días vencidos', () => {
  const monto = 1000;
  const dias = 0;
  const mora = calcularMora(monto, dias);
  assertEqual(mora, 0);
});

console.log(`\n${pasaron} pasaron, ${fallaron} fallaron`);
if (fallaron > 0) process.exit(1);
