# Práctica 3 — Antes: `Pedido` con demasiadas responsabilidades

Clase original en JavaScript: un solo método `procesar()` valida stock, calcula el total con ISV, guarda en la base de datos, imprime el ticket y envía un WhatsApp.

```js
const db = require('./db');
const impresora = require('./impresora');
const whatsapp = require('./whatsapp');

class Pedido {
  constructor(cliente, items) {
    this.cliente = cliente;
    this.items = items;
  }

  async procesar() {
    // 1. Validar stock
    for (const item of this.items) {
      const producto = await db.query('SELECT stock FROM productos WHERE id = ?', [item.id]);
      if (producto.stock < item.cantidad) {
        throw new Error('Sin stock: ' + item.id);
      }
    }
    // 2. Calcular total con ISV (15 %)
    let subtotal = 0;
    for (const item of this.items) {
      subtotal += item.precio * item.cantidad;
    }
    const total = subtotal * 1.15;
    // 3. Guardar en la base de datos
    const id = await db.query('INSERT INTO pedidos (cliente, total) VALUES (?, ?)', [this.cliente.id, total]);
    // 4. Imprimir ticket
    impresora.imprimir('Pedido #' + id + '\nCliente: ' + this.cliente.nombre + '\nTotal: L ' + total.toFixed(2));
    // 5. Enviar WhatsApp
    await whatsapp.enviar(this.cliente.telefono, 'Tu pedido #' + id + ' por L ' + total.toFixed(2) + ' fue recibido.');
    return id;
  }
}

module.exports = Pedido;
```

## Razones para cambiar (cinco en un solo método)

1. Cambia la regla de stock (por ejemplo, permitir reservas).
2. Cambia el impuesto (tasa del ISV, productos exentos).
3. Cambia la base de datos o el esquema de `pedidos`.
4. Cambia el formato del ticket o la impresora.
5. Cambia el canal de notificación (SMS, correo en lugar de WhatsApp).

Además, `Pedido` depende directamente de `db`, `impresora` y `whatsapp`, así que no se puede probar sin una base de datos real ni sin enviar mensajes de verdad.
