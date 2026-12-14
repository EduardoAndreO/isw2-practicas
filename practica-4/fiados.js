const TASA_MORA = 0.05;

function calcularMora(monto, diasVencidos) {
  return diasVencidos > 0 ? monto * TASA_MORA : 0;
}

module.exports = { calcularMora };
