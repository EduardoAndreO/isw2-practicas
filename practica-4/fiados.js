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

function esMontoValido(valor) {
  return typeof valor === 'number' && !Number.isNaN(valor) && valor >= 0;
}

/**
 * Mora sobre el saldo pendiente después de aplicar los abonos.
 * Un sobrepago deja el saldo en 0 (no genera saldo a favor en este módulo).
 */
function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  if (!Array.isArray(abonos) || !abonos.every(esMontoValido)) {
    throw new Error('Los abonos deben ser una lista de números mayores o iguales a 0');
  }
  const totalAbonado = abonos.reduce((suma, abono) => suma + abono, 0);
  const saldoPendiente = Math.max(0, monto - totalAbonado);
  return calcularMora(saldoPendiente, diasVencidos);
}

module.exports = { calcularMora, calcularMoraConAbonos };
