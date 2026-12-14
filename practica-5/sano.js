// Cálculo de planilla de una tienda (versión en refactor).
const HORAS_BASE_MES = 160;
const RECARGO_EXTRA_FIJO = 1.25;
const RECARGO_EXTRA_HORA = 0.25;
const TASA_COMISION = 0.03;
const TASA_DEDUCCION_BASE = 0.035;
const UMBRAL_TRAMO_ALTO = 15000;
const TASA_TRAMO_ALTO = 0.1;

const pagoHorasExtra = (horas, valorHora, recargo) =>
  Math.max(0, horas - HORAS_BASE_MES) * valorHora * recargo;

// Agregar un tipo de contrato = agregar una entrada; no se edita calcularBruto.
const calculadorasBruto = {
  fijo: ({ s, h }) => s + pagoHorasExtra(h, s / HORAS_BASE_MES, RECARGO_EXTRA_FIJO),
  hora: ({ s, h }) => h * s + pagoHorasExtra(h, s, RECARGO_EXTRA_HORA),
  comision: ({ s, v }) => s + v * TASA_COMISION,
};

function calcularBruto(empleado) {
  const calcular = calculadorasBruto[empleado.t];
  return calcular ? calcular(empleado) : 0;
}

function calcularDeducciones(bruto) {
  const excedente = Math.max(0, bruto - UMBRAL_TRAMO_ALTO);
  return bruto * TASA_DEDUCCION_BASE + excedente * TASA_TRAMO_ALTO;
}

function formatearRecibo(nombre, { bruto, deducciones, neto }) {
  const lempiras = (monto) => `L ${monto.toFixed(2)}`;
  return `${nombre} | bruto: ${lempiras(bruto)} | deducciones: ${lempiras(deducciones)} | neto: ${lempiras(neto)}`;
}

function calc(empleado, registrar = console.log) {
  const bruto = calcularBruto(empleado);
  const deducciones = calcularDeducciones(bruto);
  const neto = bruto - deducciones;
  const recibo = formatearRecibo(empleado.n, { bruto, deducciones, neto });
  registrar(recibo);
  return { bruto, deducciones, neto, recibo };
}

function calcTodos(empleados, registrar = console.log) {
  return empleados.reduce((total, empleado) => total + calc(empleado, registrar).neto, 0);
}

module.exports = { calc, calcTodos };
