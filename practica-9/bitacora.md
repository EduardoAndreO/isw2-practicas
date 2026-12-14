# Práctica 9 — Bitácora de la sesión agéntica

**Funcionalidad:** abonos parciales en la calculadora de fiados (Práctica 4). Los abonos reducen el saldo antes de calcular la mora.
**Asistente:** Claude (Claude Code, agente en terminal).
**Archivos:** `practica-4/fiados.js` (función `calcularMoraConAbonos`) y `practica-9/abonos.test.js` (contrato).

## 1. El contrato primero

Antes de pedir código escribí 5 tests en `abonos.test.js` (commit `test(practica-9): red — …`):

| Test | Entrada | Esperado |
|---|---|---|
| Abonos reducen el saldo | 1000, [200, 300], 10 días | 25 |
| Sin abonos | 1000, [], 10 días | 50 |
| Abonos cubren todo | 1000, [600, 600], 10 días | 0 |
| Abono negativo | 1000, [200, -50] | error |
| Abono no numérico | 1000, ['200'] | error |

## 2. Prompts clave (reconstruidos de la sesión, no son citas literales)

1. > "En `practica-4/fiados.js` agregá `calcularMoraConAbonos(monto, abonos, diasVencidos)`. Los abonos se restan del monto antes de calcular la mora con `calcularMora`. El contrato está en `practica-9/abonos.test.js`; no modifiques los tests."
2. > "Corré `node practica-9/abonos.test.js` y explicá cada test que falle."
3. > "¿Qué pasa si los abonos suman más que el monto? ¿Debería existir saldo a favor?"

## 3. Lo que propuso la IA (commit `feat(fiados): IA — propuesta inicial …`)

```js
function calcularMoraConAbonos(monto, abonos, diasVencidos) {
  let saldo = monto;
  for (const a of abonos) saldo -= a;
  if (saldo < 0) saldo = 0;
  return calcularMora(saldo, diasVencidos);
}
```

Resultado: **3 de 5 tests en verde**. Fallaron los dos de validación.

## 4. Crítica del diff

**Observación 1 — Rechazado: no valida los abonos (principio 6, "Sin red de seguridad no hay cambio", y principio 12, "La IA propone, el ingeniero dispone").**
Un abono negativo *aumentaba* la deuda en silencio, y `'200'` (texto) se restaba gracias a la conversión implícita de JavaScript. En dinero, un dato inválido debe fallar fuerte, no producir un número creíble. Agregué `esMontoValido` y un error explícito. Los tests del contrato lo detectaron: para eso se escribieron primero.

**Observación 2 — Corregido: nombres de una letra y mutación (principio 1, "El código se escribe para humanos").**
`a` y `saldo -= a` dentro de un `for` obligan a seguir el estado mentalmente. Lo cambié por `totalAbonado` (con `reduce`) y `saldoPendiente` (con `Math.max`). Es el mismo cálculo, pero se lee como la regla de negocio.

**Observación 3 — Aceptado: reutilizar `calcularMora` (principio 4, "No te repitas").**
La IA no duplicó la tasa del 5 % ni las validaciones de días; delegó en la función existente. Lo acepté tal cual: si la tasa cambia, cambia en un solo lugar.

**Observación 4 — Hallazgo sobre mis propios tests (principio 8, "Todo cambio entra por revisión").**
En el commit rojo, los 2 tests de error **pasaban** aunque la función no existía: `calcularMoraConAbonos is not a function` también es un error, y `assertThrows` aceptaba cualquiera. Era un falso verde. Reforcé `assertThrows` para exigir que el mensaje mencione "abonos" (commit `test(practica-9): exigir el mensaje de error …`). Lección: un test de error debe fallar por la razón correcta.

**Observación 5 — Aceptado con documentación: el sobrepago deja el saldo en 0 (principio 5, YAGNI).**
La IA recortaba el saldo a 0 sin avisar. Discutí si debería existir "saldo a favor"; hoy nadie lo pidió, así que lo dejé fuera (YAGNI), pero lo documenté en el JSDoc de la función para que no sea una sorpresa.

## 5. Resultado

```
node practica-9/abonos.test.js   →   5 pasaron, 0 fallaron
node practica-4/fiados.test.js   →   7 pasaron, 0 fallaron (sin regresiones)
node practica-5/enfermo.test.js  →   18 pasaron, 0 fallaron
```

La suite de abonos también se agregó al pipeline de CI (`.github/workflows/ci.yml`).

## 6. Honestidad sobre el uso de IA

Esta práctica se hizo con un agente de IA. El historial de commits muestra el orden real: tests → propuesta de la IA (en rojo) → revisión y correcciones → verde. Lo que se evalúa es el criterio de la revisión, así que antes de la sustentación hay que poder defender con palabras propias cada observación de la sección 4.
