# Contrato de animación (ART-05)

Medido por Claude el 29/12 sobre `main` a partir de las hojas de `arte/`, de `borem2d.js`, `egipto.js`, `movimiento.js`, `combo.js` y `tropas.js`, y del dibujo de `main.js`. Sirve para que el arte nuevo de ART-04, ART-06, PJ-01 y los jefes entre en el juego sin retoques. El diseño de cada personaje ya está en [ENEMIGOS.md](../ENEMIGOS.md) y [JEFES.md](../JEFES.md); acá solo van medidas.

![Escala en el muelle](../evidencia/2026-12-29/ART-05/escala-muelle.jpg)

## Cómo se dibuja un personaje

1. `main.js` ubica el **pie** en pantalla: `X = 640 + 74·x` y `Y = 539 + 31·z`, menos `75·y` si salta. No hay escala por profundidad: un personaje mide lo mismo al fondo que adelante.
2. Encima dibuja la sombra (ancho 99 px para los héroes y 85 px para los rivales, por `size`).
3. Aplica `size` del enemigo (grandote 1,3; ligero 0,78; escudero 1,05; hondero 0,92) y 1,18 si es capitán.
4. El módulo del personaje recorta una **celda** de la hoja y la dibuja con su escala, de modo que el **ancla** de la celda quede en el pie.

Cada celda se describe así: `[x, y, ancho, alto, ancla x, ancla y]`, en píxeles de la hoja. El ancla es el punto entre los dos pies, apoyado en el piso.

## Medidas en pantalla (muelle, 1280 × 720)

| Personaje | Hoja | Escala del dibujo | Alto en pantalla | Ancho en guardia |
|---|---|---|---|---|
| Bórem | `golpe.png` (1254 × 1254, 3 × 2 celdas) | 0,55 | 210 a 212 px | 256 px (con el saco) |
| Shlomi | `shlomi.png` (1254 × 1254, 3 × 2) | 0,525 | 191 a 215 px | 256 px |
| Guardia | `guardia.png` (1024 × 1536, 3 × 2) | 0,44 | 185 a 210 px | 172 px |
| Grandote | guardia × 1,3 | 0,572 | 244 px | 224 px |
| Ligero | guardia × 0,78 | 0,343 | 147 px | 134 px |
| Escudero | guardia × 1,05 | 0,462 | 197 px | 181 px |
| Hondero | guardia × 0,92 | 0,405 | 173 px | 158 px |

**Regla de escala para arte nuevo:** dibujar al tamaño de la hoja del guardia, es decir, con la figura de unos **430 px de alto** en la celda, y dejar que el motor aplique `size`. Así el grandote queda 1,3 veces más grande sin una hoja aparte. Un jefe de pie mide entre 1,1 y 1,3 veces al guardia.

## Ancla y pies

Medido con alfa > 16 en cada celda ([script](../evidencia/2026-12-29/ART-05/medir-hojas.py)):

| Hoja | Ancla menos última fila con dibujo (negativo: el pie baja más que el ancla) | Ancla dentro del ancho del dibujo |
|---|---|---|
| `golpe.png` | 0 a 1 px | 50 % a 58 % |
| `shlomi.png` | 0 a 1 px | 40 % a 57 % |
| `guardia.png` | −1 a −3 px (la sandalia baja apenas por debajo del ancla) | 47 % a 55 % |

- **Tolerancia:** el ancla tiene que quedar a **4 px o menos** de la última fila con dibujo (la suela), en la hoja. Más que eso se ve como que flota o se hunde.
- **Deriva entre cuadros de una misma acción:** el pie de apoyo no puede moverse más de **6 px de hoja** entre cuadros. Por eso Bórem conserva la bota trasera durante el golpe (comentario en `borem2d.js`).
- Ninguna celda actual toca el borde de su recorte. El arte nuevo tiene que dejar **al menos 12 px de margen** en los cuatro lados y más del lado del arma (mazo, lanza, honda).

## Orientación

| Personaje | Hacia dónde mira el dibujo | Cómo lo da vuelta el motor |
|---|---|---|
| Bórem y Shlomi | **derecha** | `scale(a.dir, 1)` |
| Guardias, tropas y rivales ilustrados | **izquierda** | `scale(-a.dir·escala, escala)` |
| Vuelo hacia la cámara (`vuelo.png`) | de frente | centrado, sin ancla de pie |

El arte nuevo de enemigos va mirando a la izquierda, como `guardia.png`.

## Cuadros por acción

Lo que el motor usa hoy. Una hoja nueva tiene que traer estos cuadros, en este orden:

| Personaje | Celda | Acción | Cuándo la muestra el motor |
|---|---|---|---|
| Guardia | 0 | espera | quieto |
| Guardia | 1 | espera alterna | reservada (no se usa hoy) |
| Guardia | 2 | anticipación | `wind > 0`, el aviso antes del golpe |
| Guardia | 3 | ataque | `atk > 0,1` |
| Guardia | 4 y 5 | caminar | `walk`, alternando a 9 cuadros por segundo |
| Guardia | `reaccion.png` 0 a 5 | golpeado, caída y en el piso | `movimiento.js`, con su propia escala (0,44 a 0,56) |
| Bórem | 0 | guardia | quieto |
| Bórem | 2 | agarre o golpe sin combo | `grip` o `atk` |
| Bórem | 5 | aturdido | `stun` |
| Bórem | `golpe`, `cruzado`, `remate` | combo de tres golpes | `combo.js` |
| Bórem | `paso`, `carrera`, `agil` | caminar, correr y esquivar | `movimiento.js` (escala 0,515) |
| Shlomi | 0, 1 | guardia y aturdido o agarre | `egipto.js` |
| Shlomi | `pulso`, `rodilla` | combo | `combo.js` |
| Shlomi | `shlomi.png` (zancadas) | caminar | `movimiento.js` (escala 0,52) |

### Mínimo para cada enemigo de ART-04

La referencia de 60 cuadros de PRODUCCION.md es un techo. Para que el motor de hoy cambie el dibujo provisorio alcanza con **seis celdas en el mismo orden que `guardia.png`**: espera, espera alterna, anticipación, ataque y dos de caminar. Lo propio de cada uno va en la anticipación y el ataque:

| Enemigo | Celda 2 (anticipación) | Celda 3 (ataque) | Extra opcional |
|---|---|---|---|
| Grandote | mazo arriba, peso atrás | mazo en el piso | agotado (el motor lo muestra con `tired`) |
| Ligero | agachado con la daga | estocada estirada | — |
| Escudero | escudo adelante | empujón con el escudo | escudo bajo (ventana para pegarle) |
| Hondero | honda girando | suelta de la piedra | — |

El mazo, el escudo, la daga y la honda hoy los dibuja el motor encima (`drawGear` en `tropas.js`). Si vienen pintados en la hoja, hay que avisar para apagar ese dibujo.

## Control de hojas (PROG-02)

`python3 build.py` corre primero `python3 control_hojas.py`, que revisa cada celda declarada en [`arte/hojas.json`](hojas.json). Si algo falla, el juego no se arma y el mensaje dice qué celda y por qué.

| Control | Falla si | Tolerancia |
|---|---|---|
| Celda vacía | no hay ningún píxel con alfa mayor a 16 | — |
| Recorte | el dibujo toca el borde de su celda (un arma o un pie cortado) | 1 px libre como mínimo |
| Transparencia | la hoja no es RGBA o alguna esquina de la celda no es transparente | alfa 16 |
| Pie | el ancla queda lejos de la última fila con dibujo | 4 px |
| Deriva | entre cuadros con la misma `accion`, esa distancia cambia | 6 px |

Para sumar una hoja nueva: agregala a `arte/hojas.json` con sus celdas y su `accion`, y corré:

```bash
python3 control_hojas.py
```

La prueba del control, con una hoja válida y una defectuosa que tiene que fallar:

```bash
python3 evidencia/2026-12-29/PROG-02/prueba-control-hojas.py
```

## Entrega

- PNG con **transparencia real**, sin fondo, sin texto y sin sombra en el piso (la sombra la dibuja el motor).
- Una hoja por personaje, con la grilla de la tabla y la lista de celdas `[x, y, ancho, alto, ancla x, ancla y]`.
- Pasar el control de hojas de PROG-02 antes de integrarla.
- Comparar con la captura de escala: `node evidencia/2026-12-29/ART-05/escala-muelle.cjs <página> <salida.png>`.
