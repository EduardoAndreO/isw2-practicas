const TASA_MORA = 0.05;

/**
 * Calcula la mora de un fiado vencido.
 * @param {number} monto - saldo adeudado (no negativo)
 * @param {number} diasVencidos - días de atraso; 0 o negativo = sin atraso
 * @returns {number} 5 % del monto si hay atraso, si no 0
 */
function calcularMora(monto, diasVencidos) {
  if (typeof monto !== 'number' || Number.isNaN(monto) || monto < 0) {
    throw new Error('El monto debe ser un número mayor o igual a 0');
  }
  if (typeof diasVencidos !== 'number' || Number.isNaN(diasVencidos)) {
    throw new Error('Los días vencidos deben ser un número');
  }
  return diasVencidos > 0 ? monto * TASA_MORA : 0;
}

function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  let saldo = monto;
  for (const a of abonos) saldo -= a;
  if (saldo < 0) saldo = 0;
  return calcularMora(saldo, diasVencidos);
}

module.exports = { calcularMora, calcularMoraConAbonos };
