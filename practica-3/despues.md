# Práctica 3 — Después: responsabilidades separadas (S) y dependencias inyectadas (D)

```js
// Regla de negocio pura: solo calcula. No conoce DB, impresora ni WhatsApp.
class CalculadoraTotal {
  constructor(tasaIsv = 0.15) {
    this.tasaIsv = tasaIsv;
  }
  calcular(items) {
    const subtotal = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
    return subtotal * (1 + this.tasaIsv);
  }
}

// Solo valida disponibilidad; la fuente del stock se inyecta.
class ValidadorStock {
  constructor(inventario) {
    this.inventario = inventario; // { stockDe(id) }
  }
  async validar(items) {
    for (const item of items) {
      if ((await this.inventario.stockDe(item.id)) < item.cantidad) {
        throw new Error(`Sin stock: ${item.id}`);
      }
    }
  }
}

// Caso de uso: coordina los pasos y depende solo de abstracciones (puertos).
class ProcesarPedido {
  constructor({ validador, calculadora, repositorio, notificadores }) {
    this.validador = validador;
    this.calculadora = calculadora;
    this.repositorio = repositorio;     // { guardar(pedido) -> id }
    this.notificadores = notificadores; // [{ notificar(pedido) }]
  }

  async ejecutar(cliente, items) {
    await this.validador.validar(items);
    const total = this.calculadora.calcular(items);
    const pedido = { cliente, items, total };
    pedido.id = await this.repositorio.guardar(pedido);
    for (const n of this.notificadores) await n.notificar(pedido);
    return pedido.id;
  }
}

// Adaptadores concretos (detalles): se pueden reemplazar sin tocar el caso de uso.
class RepositorioPedidosSql {
  constructor(db) { this.db = db; }
  guardar(p) {
    return this.db.query('INSERT INTO pedidos (cliente, total) VALUES (?, ?)', [p.cliente.id, p.total]);
  }
}

class TicketImpreso {
  constructor(impresora) { this.impresora = impresora; }
  notificar(p) {
    this.impresora.imprimir(`Pedido #${p.id}\nCliente: ${p.cliente.nombre}\nTotal: L ${p.total.toFixed(2)}`);
  }
}

class AvisoWhatsapp {
  constructor(whatsapp) { this.whatsapp = whatsapp; }
  notificar(p) {
    return this.whatsapp.enviar(p.cliente.telefono, `Tu pedido #${p.id} por L ${p.total.toFixed(2)} fue recibido.`);
  }
}

// Composición (único lugar que conoce las piezas concretas):
// const procesar = new ProcesarPedido({
//   validador: new ValidadorStock(inventarioSql),
//   calculadora: new CalculadoraTotal(0.15),
//   repositorio: new RepositorioPedidosSql(db),
//   notificadores: [new TicketImpreso(impresora), new AvisoWhatsapp(whatsapp)],
// });
```

## Qué ganamos

- Cada clase tiene una sola razón para cambiar.
- `ProcesarPedido` se prueba con dobles en memoria (un repositorio falso, notificadores espía), sin base de datos ni WhatsApp real.
- Agregar un aviso por correo es crear `AvisoCorreo` y sumarlo a `notificadores`, sin editar el caso de uso (O de SOLID como efecto secundario).
