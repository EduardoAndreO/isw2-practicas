// Cálculo de planilla de una tienda (versión en refactor).
const HORAS_BASE_MES = 160;
const RECARGO_EXTRA_FIJO = 1.25;
const RECARGO_EXTRA_HORA = 0.25;
const TASA_COMISION = 0.03;
const TASA_DEDUCCION_BASE = 0.035;
const UMBRAL_TRAMO_ALTO = 15000;
const TASA_TRAMO_ALTO = 0.1;

function calc(empleado) {
  const { n: nombre, t: tipo, s: salario, h: horas, v: ventas } = empleado;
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
  let deducciones = bruto * TASA_DEDUCCION_BASE;
  if (bruto > UMBRAL_TRAMO_ALTO) {
    deducciones += (bruto - UMBRAL_TRAMO_ALTO) * TASA_TRAMO_ALTO;
  }
  const neto = bruto - deducciones;
  const recibo = `${nombre} | bruto: L ${bruto.toFixed(2)} | deducciones: L ${deducciones.toFixed(2)} | neto: L ${neto.toFixed(2)}`;
  console.log(recibo);
  return { bruto, deducciones, neto, recibo };
}

function calcTodos(lista) {
  let total = 0;
  for (let i = 0; i < lista.length; i++) {
    let x = 0;
    if (lista[i].t == 'fijo') {
      x = lista[i].s;
    } else if (lista[i].t == 'hora') {
      x = lista[i].h * lista[i].s;
    } else if (lista[i].t == 'comision') {
      x = lista[i].s + lista[i].v * 0.03;
    }
    total = total + calc(lista[i]).neto;
  }
  return total;
}

module.exports = { calc, calcTodos };
