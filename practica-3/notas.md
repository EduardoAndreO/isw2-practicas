# Práctica 3 — Notas por principio aplicado

## S — Responsabilidad única (principio 2: "Una función, una responsabilidad")
1. El `procesar()` original tenía cinco razones para cambiar: stock, impuesto, persistencia, ticket y mensaje.
2. Lo separé en `ValidadorStock`, `CalculadoraTotal`, `RepositorioPedidosSql`, `TicketImpreso` y `AvisoWhatsapp`.
3. `ProcesarPedido` conserva una sola responsabilidad: orquestar el flujo del caso de uso.
4. Si sube el ISV, solo se toca `CalculadoraTotal` (y su configuración), nada más.
5. Las clases pequeñas tienen nombres que explican su intención (principio 1: el código se escribe para humanos).

## D — Inversión de dependencias (principio 9: "Diseñá para el cambio")
1. El caso de uso ya no hace `require` de `db`, `impresora` ni `whatsapp`; los recibe por constructor.
2. Depende de contratos mínimos (`guardar`, `notificar`, `stockDe`), no de implementaciones concretas.
3. Las dependencias apuntan hacia adentro: los detalles (SQL, impresora, WhatsApp) dependen de la regla, no al revés.
4. Cambiar WhatsApp por SMS es escribir un adaptador nuevo; el núcleo no se edita.
5. Esto habilita pruebas con dobles en memoria, que es la red de seguridad para cambiar sin miedo (principio 6).
