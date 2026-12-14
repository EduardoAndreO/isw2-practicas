# Práctica 4 — Evidencia

Salida de `node practica-4/fiados.test.js` (Node v24.16.0):

```
  ✓ aplica 5 % de mora cuando hay días vencidos
  ✓ no cobra mora con 0 días vencidos
  ✓ monto 0 no genera mora aunque esté vencido
  ✓ lanza error si el monto es negativo
  ✓ lanza error si los días no son un número
  ✓ lanza error si los días son NaN
  ✓ días negativos (pago adelantado) no generan mora

7 pasaron, 0 fallaron
```

## Historial rojo → verde

Los tests se escribieron antes de su implementación, en dos ciclos:

1. `test(fiados): red — caso feliz y caso 0 días` → 0 pasaron, 2 fallaron (la función aún lanzaba "No implementado").
2. `feat(fiados): calcular 5 % de mora si hay días vencidos` → verde.
3. `test(fiados): red — caso monto negativo y días no numéricos` → los tests de validación fallaban (la función no lanzaba error).
4. `feat(fiados): validar monto negativo y días no numéricos` → 7 de 7 en verde.

Se puede comprobar con `git log --oneline -- practica-4`.

## Casos cubiertos (todos con Arrange-Act-Assert)

| Caso | Tipo | Resultado esperado |
|---|---|---|
| 1000, 10 días | Camino feliz | 50 |
| 1000, 0 días | Borde | 0 |
| 0, 30 días | Borde | 0 |
| -100, 5 días | Error | Lanza error |
| 500, "diez" | Error | Lanza error |
| 500, NaN | Error | Lanza error |
| 800, -3 días | Borde | 0 |
