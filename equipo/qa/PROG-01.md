# PROG-01 · Compatibilidad de herramientas

Claude · 28/12 · rama `claude/kind-galileo-xugsnt` sobre `main` 6c7b9cf (después de #41).

## Qué se comparó

| Fuente | Estado |
|---|---|
| `main`: `herramientas.js`, `main.js`, `mandos.js`, `HERRAMIENTAS.md` (HERR-01 a HERR-03, #37, #39 y #40) | Integrado y probado |
| `origin/gameplay/visor-nilo` e2fd842 (visor, casete del mercado y marca de Hamán) | Ya integrado en `main` con HERR-02 (#40): no hace falta mergear la rama |
| Commits locales 993f20e y a0b5e49 citados en PRODUCCION.md (siete herramientas, 15 casetes, placas, reflejo y máscara compartida) | **No están en GitHub**: `git cat-file` no los encuentra en ninguna rama remota. Solo existen en el entorno de ChatGPT. No se pudieron comparar |

## Controles

| Acción | `main` | e2fd842 | Riesgo |
|---|---|---|---|
| Usar herramienta J1 | B | B (prendía el visor) | Resuelto: un solo uso de B |
| Cambiar herramienta J1 | N | — | — |
| J2 | K usa, L cambia | — (el visor era compartido y solo J1) | Si 993f20e agrega teclas para J2, deben ser K y L |
| Táctil | botón «Objeto» (aparece con una herramienta) | placa «VISOR / DETONAR» arriba a la derecha | Resuelto: el botón reemplaza la placa |
| B fuera de partida | no hace nada | — | En `Rabbis.html` B abre el duelo; no se cruza con Leon |

## Efectos

| Efecto | `main` | e2fd842 |
|---|---|---|
| Filtro rojo | velo `#c300163d` y viñeta (tomado de e2fd842) | mismo |
| Muro del mercado | punto oculto `look:'grieta'` en x −4,2; se abre con B sin carga | grieta en x 0 con carga de 0,7 s |
| Casete | 1000 puntos y poder lleno a los que están en pie | mismo |
| Hamán | óvalo y flecha con los lentes prendidos | mismo, con el visor |

## Claves de guardado

| Clave | Contenido | Notas |
|---|---|---|
| `rabbisLeonPartida` | `chapter`, `n`, `pick`, `score`, `bossRun`, `tools` (herramientas que tenés) y, desde PROG-06, `toolsGot` (premios ya juntados) | Práctica no guarda. Si 993f20e guarda casetes, conviene usar `toolsGot` en lugar de otra clave |
| `rabbis`, `ritRecord*`, `ritLevel` | `Rabbis.html` | No se tocan |

## Riesgos para cuando lleguen 993f20e y a0b5e49

1. **Reemplazo en bloque:** si esos commits traen su propio `herramientas.js` o `visor.js`, borrarían soga, pañuelo, `LAYOUT`, el botón táctil y el guardado. Hay que traer solo las piezas nuevas (herramientas extra, casetes, placas) como entradas de `TOOLS` y `LAYOUT`.
2. **Teclas:** B, N, K y L ya están tomadas por las herramientas. Una máscara o un reflejo deberían ser herramientas nuevas de la misma lista, no teclas nuevas.
3. **Casetes:** 15 casetes caben como puntos `oculto` con `premio:'casete'`. Los premios juntados ya se recuerdan con `toolsGot`.
4. **Bloqueos:** según PRODUCCION.md, los secretos no deben bloquear la campaña. Ningún punto de `LAYOUT` usa `bloquea`.

## Prueba por diferencia

Cuando los commits estén en GitHub:

```bash
git diff origin/main <rama> -- herramientas.js main.js mandos.js visor.js
```

```bash
node evidencia/2026-12-27/build-herramientas.cjs "$PWD" /tmp/h.html
```

```bash
node evidencia/2026-12-27/herramientas.cjs /tmp/h.html
```

```bash
node evidencia/2026-12-28/contenido-herramientas.cjs /tmp/h.html
```

```bash
node evidencia/2026-12-28/objeto-tactil.cjs /tmp/h.html
```

Las tres pruebas tienen que dar `TODO OK` antes y después de traer cualquier pieza.

**Próxima acción:** pedirle a ChatGPT que suba 993f20e y a0b5e49 a una rama de GitHub para compararlos. Mientras tanto, PROG-06 avanza sobre `main`.
