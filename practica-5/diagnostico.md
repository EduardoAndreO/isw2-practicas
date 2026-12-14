# Práctica 5 — Diagnóstico: de `enfermo.js` a `sano.js`

Proceso seguido:

1. Escribí `enfermo.js` (44 líneas) con problemas sembrados a propósito.
2. **Antes de tocar nada**, fijé su comportamiento con 9 tests de caracterización (`enfermo.test.js`, mini-runner de la Práctica 4).
3. Refactoricé en 6 commits pequeños (`git log --oneline -- practica-5`), corriendo la suite después de cada uno.
4. La misma suite corre contra `enfermo.js` y `sano.js`: 18 de 18 en verde. Así se demuestra que el comportamiento no cambió.

```
node practica-5/enfermo.test.js   →   18 pasaron, 0 fallaron
```

## Tabla de diagnóstico

| # | Problema en `enfermo.js` | Tipo | Principio (decálogo) | Refactor aplicado en `sano.js` |
|---|---|---|---|---|
| 1 | Nombres crípticos: `calc`, `x`, `d`, `n`, `e.t`, `e.s` | Smell M1 | 1 — El código se escribe para humanos | Renombrar variables (`bruto`, `deducciones`, `neto`) y desestructurar `e` con nombres descriptivos |
| 2 | Números mágicos: `160`, `1.25`, `0.035`, `15000`, `0.1`, `0.03` | Smell M1 | 1 — El código se escribe para humanos | Extraer constantes con nombre (`HORAS_BASE_MES`, `UMBRAL_TRAMO_ALTO`…) |
| 3 | Comentario de ruido `// calcula` | Smell M1 | 3 — Comentá el porqué, no el qué | Eliminarlo y dejar un comentario de intención en la tabla de calculadoras |
| 4 | `calcTodos` repite el cálculo del bruto y lo descarta (código duplicado y muerto) | Smell M1 / DRY | 4 — No te repitas (DRY) | Reemplazar el ciclo por un `reduce` que solo llama a `calc` |
| 5 | `calc` hace todo: bruto, deducciones, formato del recibo e impresión | Violación de S (M3) | 2 — Una función, una responsabilidad | Extraer `calcularBruto`, `calcularDeducciones` y `formatearRecibo` |
| 6 | Cadena `if/else` por tipo de contrato: cada tipo nuevo obliga a editar la función | Violación de O (M3) | 9 — Diseñá para el cambio | Tabla `calculadorasBruto` (estrategia por tipo); un tipo nuevo es una entrada nueva |
| 7 | `console.log` fijo dentro de la regla de negocio | Violación de D (M3) | 9 — Diseñá para el cambio | Inyectar `registrar` como parámetro (por defecto `console.log`, para no romper la interfaz) |
| 8 | Comparaciones flojas `==` | Smell M1 | 5 — Simple gana (KISS) | Usar `===`, y luego eliminarlas con la tabla de estrategias |
| 9 | Horas extra calculadas con dos fórmulas casi iguales | DRY | 4 — No te repitas (DRY) | Extraer `pagoHorasExtra(horas, valorHora, recargo)` |

## Red de seguridad (principio 6: "Sin red de seguridad no hay cambio")

Los tests no verifican cómo está escrito el código, sino lo que hace: montos, tramos, el formato exacto del recibo, el tipo desconocido y la lista vacía. Por eso se pudo reescribir casi todo `calc` sin miedo.

## Lo que no cambié a propósito

- La interfaz pública (`calc(empleado)` y los campos cortos `n`, `t`, `s`, `h`, `v`): cambiarla rompería a quien ya llama al módulo. Lo correcto sería migrarla en un PR aparte.
- El comportamiento con un tipo desconocido (devuelve 0). Es dudoso, pero un refactor no cambia comportamiento; se anota como mejora futura (lanzar error).
