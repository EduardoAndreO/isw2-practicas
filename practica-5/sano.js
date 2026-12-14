// Cálculo de planilla de una tienda (versión en refactor).
const HORAS_BASE_MES = 160;
const RECARGO_EXTRA_FIJO = 1.25;
const RECARGO_EXTRA_HORA = 0.25;
const TASA_COMISION = 0.03;
const TASA_DEDUCCION_BASE = 0.035;
const UMBRAL_TRAMO_ALTO = 15000;
const TASA_TRAMO_ALTO = 0.1;

function calcularBruto({ t: tipo, s: salario, h: horas, v: ventas }) {
  let bruto = 0;
  if (tipo === 'fijo') {
    bruto = salario;
    if (horas > HORAS_BASE_MES) {
      bruto += (horas - HORAS_BASE_MES) * (salario / HORAS_BASE_MES) * RECARGO_EXTRA_FIJO;
    }
  } else if (tipo === 'hora') {
    bruto = horas * salario;
    if (horas > HORAS_BASE_MES) {
      bruto += (horas - HORAS_BASE_MES) * salario * RECARGO_EXTRA_HORA;
    }
  } else if (tipo === 'comision') {
    bruto = salario + ventas * TASA_COMISION;
  }
  return bruto;
}

function calcularDeducciones(bruto) {
  const excedente = Math.max(0, bruto - UMBRAL_TRAMO_ALTO);
  return bruto * TASA_DEDUCCION_BASE + excedente * TASA_TRAMO_ALTO;
}

function formatearRecibo(nombre, { bruto, deducciones, neto }) {
  const lempiras = (monto) => `L ${monto.toFixed(2)}`;
  return `${nombre} | bruto: ${lempiras(bruto)} | deducciones: ${lempiras(deducciones)} | neto: ${lempiras(neto)}`;
}

function calc(empleado) {
  const bruto = calcularBruto(empleado);
  const deducciones = calcularDeducciones(bruto);
  const neto = bruto - deducciones;
  const recibo = formatearRecibo(empleado.n, { bruto, deducciones, neto });
  console.log(recibo);
  return { bruto, deducciones, neto, recibo };
}

function calcTodos(empleados) {
  return empleados.reduce((total, empleado) => total + calc(empleado).neto, 0);
}

module.exports = { calc, calcTodos };
