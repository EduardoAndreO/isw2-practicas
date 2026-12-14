# Práctica 8 — Pipeline verde + URL viva

## Pipeline

- Workflow: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- Ejecución en verde sobre `main` (commit `3c40d7c`, merge del PR #8, 10 s): https://github.com/EduardoAndreO/isw2-practicas/actions/runs/49249370626
- Captura:

  ![Ejecución en verde](captura-actions.png)

## URL pública

- https://eduardoandreo.github.io/isw2-practicas/: responde HTTP 200. Publicada con GitHub Pages desde `main` (carpeta raíz).

## Qué corre el pipeline y qué sigue

1. En cada `push` y cada pull request, GitHub Actions levanta una máquina `ubuntu-latest` con Node 20.
2. Ejecuta la suite de la Práctica 4 (`fiados.test.js`, 7 tests), la de la Práctica 5 (`enfermo.test.js`, 18 tests contra `enfermo.js` y `sano.js`) y, desde la Práctica 9, la de abonos (`abonos.test.js`, 5 tests).
3. Si un test falla, el runner termina con código 1, el check queda en rojo y la protección de `main` bloquea el merge (principio 7: integrá seguido y en pasos pequeños).
4. Siguiente paso: agregar un linter (ESLint) como paso previo, para atrapar errores de estilo y variables sin usar antes de los tests.
5. También: actualizar las acciones del workflow, porque la ejecución avisa que `actions/checkout@v4` y `actions/setup-node@v4` usan Node.js 20, que GitHub marca como obsoleto.
6. Después: pruebas E2E (Playwright) contra la URL publicada, y un smoke test que verifique que la página responde 200 tras cada despliegue (principio 10: automatizá lo repetitivo).

## Protección de rama

`main` está protegida (*Settings → Branches*):

- Todo cambio entra por pull request.
- El check `test` debe estar en verde, y la rama al día con `main`, antes de fusionar.
- No se permite force push ni borrar `main`.

Este mismo cambio entró por esa vía: un pull request con el check `test` en verde.
