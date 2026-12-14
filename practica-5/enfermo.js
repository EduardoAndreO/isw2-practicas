// Cálculo de planilla de una tienda (código enfermo a propósito).
function calc(e) {
  let x = 0;
  // calcula
  if (e.t == 'fijo') {
    x = e.s;
    if (e.h > 160) {
      x = x + (e.h - 160) * (e.s / 160) * 1.25;
    }
  } else if (e.t == 'hora') {
    x = e.h * e.s;
    if (e.h > 160) {
      x = x + (e.h - 160) * e.s * 0.25;
    }
  } else if (e.t == 'comision') {
    x = e.s + e.v * 0.03;
  }
  let d = x * 0.035;
  if (x > 15000) {
    d = d + (x - 15000) * 0.1;
  }
  let n = x - d;
  let txt = e.n + ' | bruto: L ' + x.toFixed(2) + ' | deducciones: L ' + d.toFixed(2) + ' | neto: L ' + n.toFixed(2);
  console.log(txt);
  return { bruto: x, deducciones: d, neto: n, recibo: txt };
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
