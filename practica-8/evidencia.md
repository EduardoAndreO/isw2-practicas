# Práctica 8 — Pipeline verde + URL viva

## Pipeline

- Workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- Ejecución en verde: _pegar aquí el enlace a la ejecución de la pestaña Actions_
- Captura:

  ![Ejecución en verde](captura-actions.png)
  <!-- Guardar la captura como practica-8/captura-actions.png -->

## URL pública

- https://eduardoandreo.github.io/isw2-practicas/ _(confirmar que responde después de activar Pages)_

## Qué corre el pipeline y qué sigue

1. En cada `push` y cada pull request, GitHub Actions levanta una máquina `ubuntu-latest` con Node 20.
2. Ejecuta la suite de la Práctica 4 (`fiados.test.js`, 7 tests) y la de la Práctica 5 (`enfermo.test.js`, 18 tests contra `enfermo.js` y `sano.js`).
3. Si un test falla, el runner termina con código 1, el check queda en rojo y la protección de `main` bloquea el merge (principio 7: integrá seguido y en pasos pequeños).
4. Siguiente paso: agregar un linter (ESLint) como paso previo, para atrapar errores de estilo y variables sin usar antes de los tests.
5. Después: pruebas E2E (Playwright) contra la URL publicada, y un smoke test que verifique que la página responde 200 tras cada despliegue (principio 10: automatizá lo repetitivo).

## Protección de rama

`main` protegida en *Settings → Branches*: requiere pull request y que el check `test` esté en verde antes de hacer merge.
