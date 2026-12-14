# ADR-001: Arquitectura para la venta de boletos en línea de la cooperativa de buses

- **Estado:** Aceptado
- **Fecha:** 2026-12-14
- **Decisores:** equipo de desarrollo (con la gerencia como interesada)

## Contexto

La cooperativa quiere vender boletos en línea. Datos del problema:

- ~50 000 usuarios registrados; el tráfico es bajo casi todo el día.
- **Pico de ventas a las 5:00 a. m.**, cuando salen los primeros buses y la gente compra a última hora.
- El gerente pide "microservicios" porque es lo que usan las empresas grandes.
- Equipo pequeño (2 a 4 desarrolladores) y presupuesto limitado.

Atributos de calidad priorizados (en orden):

1. **Consistencia / integridad:** nunca vender el mismo asiento dos veces. Un error aquí es dinero y confianza perdidos.
2. **Disponibilidad y rendimiento en el pico de las 5:00 a. m.:** si la página se cae justo en el pico, se pierden las ventas del día.
3. **Mantenibilidad:** un equipo pequeño debe poder entender, probar y desplegar todo el sistema.
4. **Costo:** pagar por capacidad del pico las 24 horas sería un desperdicio.

## Opciones consideradas

### Opción A — Monolito modular

Una sola aplicación desplegable, dividida en módulos con fronteras claras (`rutas`, `asientos`, `ventas`, `pagos`, `usuarios`) y una base de datos relacional.

- ✅ La reserva de asiento + pago ocurre en **una transacción** de base de datos: la consistencia es fácil de garantizar.
- ✅ Un solo despliegue, un solo pipeline y un solo lugar para depurar: encaja con un equipo pequeño.
- ✅ Escala horizontalmente detrás de un balanceador si es *stateless*.
- ❌ Todo escala junto: para aguantar el pico de "búsqueda de horarios" también se replica el módulo de usuarios.
- ❌ Si las fronteras entre módulos no se respetan, degenera en "monolito espagueti".

### Opción B — Microservicios

Servicios independientes (rutas, asientos, ventas, pagos, notificaciones), cada uno con su base de datos, comunicándose por red y mensajería.

- ✅ Cada servicio escala y se despliega por separado.
- ✅ Equipos grandes pueden trabajar en paralelo sin pisarse.
- ❌ Vender un asiento pasa a ser una **transacción distribuida** (asientos + ventas + pagos): requiere sagas, compensaciones e idempotencia. Es justo el atributo #1 que más nos importa y el más difícil aquí.
- ❌ Costo operativo alto: N pipelines, observabilidad distribuida, red entre servicios. Desproporcionado para 2-4 desarrolladores.
- ❌ El problema real (un pico de una hora) no lo resuelve partir el sistema; lo resuelven las palancas de escala.

### Opción C — Serverless (funciones + base de datos gestionada)

Funciones por endpoint (buscar, reservar, pagar) que escalan automáticamente, con una base de datos gestionada.

- ✅ Escala casi a cero de noche y escala solo en el pico: buen costo.
- ✅ Sin servidores que administrar.
- ❌ Arranques en frío justo en el pico de las 5:00 a. m.
- ❌ Miles de funciones abriendo conexiones a la vez pueden saturar la base de datos relacional (hace falta un *pooler*).
- ❌ Más difícil de probar y depurar localmente; lógica repartida en muchas funciones.

## Decisión

Elegimos la **Opción A: monolito modular**, *stateless*, con estas palancas de escala, cada una justificada por el pico de las 5:00 a. m.:

1. **Caché** (CDN + caché en memoria) para la consulta de rutas y horarios, que es lectura masiva y cambia poco. Quita la mayor parte de la carga del pico.
2. **Balanceador de carga** con 2 instancias en horario normal y autoescalado a más instancias entre las 4:30 y las 6:00 a. m. (escalado programado, porque el pico es predecible).
3. **Réplica de lectura** de la base de datos para búsquedas y reportes; la **escritura** (reservar asiento) va siempre a la base principal, dentro de una transacción con bloqueo del asiento.

A la gerencia se le responde con datos: los microservicios resuelven un problema de **organización de equipos grandes**, no el pico de una hora. Se deja la puerta abierta: si en el futuro un módulo (por ejemplo `pagos`) lo necesita, se extrae con el patrón *Strangler Fig*.

```mermaid
flowchart LR
    usuario["👤 Pasajero"] --> cdn["CDN<br/>(caché de horarios y estáticos)"]
    cdn --> lb["Balanceador de carga"]
    lb --> app1["Monolito modular<br/>instancia 1"]
    lb --> app2["Monolito modular<br/>instancia 2"]
    lb -. "autoescalado 4:30–6:00 a. m." .-> appN["instancia N"]
    app1 & app2 & appN --> cache[("Caché en memoria<br/>rutas y horarios")]
    app1 & app2 & appN -- "reservas (escritura, transacción)" --> dbp[("BD principal")]
    app1 & app2 & appN -- "búsquedas (lectura)" --> dbr[("Réplica de lectura")]
    dbp -. "replicación" .-> dbr
```

## Consecuencias

Lo que aceptamos ganar:

- Consistencia simple: reservar y pagar en una transacción local; no hay doble venta de asientos.
- Un solo despliegue, más fácil de probar (principio 6) y de operar para un equipo pequeño.
- Costo moderado: solo se paga capacidad extra durante el pico.

Lo que aceptamos perder:

- **Escalado independiente por módulo:** todo el monolito se replica en el pico, aunque solo lo necesite la búsqueda.
- **Despliegue independiente:** un cambio en `usuarios` obliga a desplegar toda la aplicación.
- **Consistencia inmediata en las búsquedas:** la réplica de lectura y la caché pueden mostrar disponibilidad con unos segundos de retraso. La reserva siempre confirma contra la base principal, así que el peor caso es "ese asiento ya no está disponible", nunca una doble venta.
- **Disciplina obligatoria:** hay que vigilar las fronteras entre módulos (revisiones y pruebas) para que no se convierta en un monolito acoplado.

Se revisará esta decisión si el equipo pasa de ~10 personas o si un módulo necesita escalar con un perfil muy distinto al resto (principio 11: medir en producción antes de decidir).
