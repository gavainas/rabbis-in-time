# QA-JUEGO-01 · Balance y regresión

Claude · tarea nocturna del 31/12 · rama `claude/kind-galileo-xugsnt` sobre `main` 7e99213. Incluye todo lo de la noche: MG-01 a MG-04, RUTA-01 y 02, REC-01 y 02, y además TECLAS-01, JOY-01 y HERR-06.
Navegador: Chromium de Playwright en el contenedor, sin GPU. Reloj y azar fijos.

Se compara con la base del 29/12 ([QA-01](QA-01.md), sobre d6ca1ba).

## Cómo repetirlo

```bash
npm ci
```

```bash
python3 build.py
```

```bash
node pruebas.cjs completo
```

Para un solo minijuego con un héroe (por ejemplo, el arco con Shlomi):

```bash
node evidencia/2026-12-31/MG-01/jugar-arco.cjs "$PWD" 1 - arco shlomi
```

## Regresión: `node pruebas.cjs completo`

**TODO OK, 51 pruebas** (53 con las dos partidas con Shlomi que suma esta entrega).

| Área | Prueba | Resultado |
|---|---|---|
| Teclado: seis botones de J1 jugando solo, de a dos sin cambios | `2026-12-30/TECLAS/teclas-solo` | OK |
| Mando: uno y dos joysticks simulados, botones de PS4 y Xbox | `2026-12-30/JOY-01/joystick` | OK |
| Táctil: botones «Objeto» y «Cambiar» en muelle, mercado y Shushán | `2026-12-28/objeto-tactil`, `2026-12-30/HERR-06/tactil-zonas` | OK |
| Guardado: «Continuar», premio único de herramientas, recuerdos aparte de la partida | `2026-12-27/continuar`, `2026-12-28/herramientas-epocas`, `2026-12-31/REC-01/recuerdos` | OK |
| Victorias y jefes | `2026-12-23/victoria`, `2026-12-25/jefes`, `2026-12-27/solo-jefes` | OK |
| Prácticas nuevas (cada una en 1J y 2J) | MG-01 a MG-04, RUTA-01 y 02, REC-02 | OK |
| Campaña completa, de la zona 0 a la 21 | `prueba-egipto.cjs todos 1` | OK en los tres modos |

## Campaña completa: los dos héroes, solos y de a dos

`prueba-egipto.cjs`, semilla 1. Las mismas condiciones que QA-01.

| Modo | 29/12 (QA-01) | 31/12 | Derrotas | Daño recibido |
|---|---|---|---|---|
| Shlomi | 562,4 s | 566,4 s | 0 (antes 0) | 393 (antes 393) |
| Bórem | 719,4 s | 711,9 s | 4 (antes 4) | 1221 (antes 1245) |
| Cooperativo | 415,7 s | 433,5 s | 0 (antes 0) | 540 (antes 472) |

### Zonas que cambiaron más de 4 s

| Zona | Shlomi | Bórem | Cooperativo |
|---|---|---|---|
| 3 Mar Rojo | 36,1 → **40,7** | 36,4 → **41,0** | 36,9 → **41,5** |
| 9 Atrio · Antíoco | 54,3 → 53,5 | 67,6 → 62,8 | 42,3 → **30,1** |
| 12 La Arena · Prefecto | 32,7 → 32,7 | 33,9 → **26,9** | 23,7 → 22,7 |
| 18 Andén 04 · Inspectora | 55,2 → 55,2 | 57,2 → **41,2** | 33,1 → **52,6** |
| 21 El Lado B · Coleccionista | 36,1 → 36,1 | 31,3 → **46,0** | 17,9 → 24,1 |

En las demás zonas la diferencia es de menos de 4 s.

**Lectura**

- **Mar Rojo:** tarda unos 4,5 s más en los tres modos, igual en todos. **Explicado, no es un error:** PROG-03 (2a99640, 29/12, posterior a la base d6ca1ba) agregó la transición de imágenes al cruzar el mar, de 2,2 + 2,4 = 4,6 s. La prueba la cuenta dentro del tiempo de la zona 3.
- **Jefes con Bórem y en cooperativo:** suben y bajan sin tendencia. El jugador automático decide distinto según el azar acumulado, así que una sola semilla no alcanza para hablar de balance. Para eso hay que correr tres semillas (`node prueba-egipto.cjs todos 3`, unos 40 min).
- **Bórem contra el Relojero:** 185,8 s y 4 derrotas, igual que el 29/12. Ya se revisó el 30/12 y es el jugador automático, no el juego.
- **Diferencia entre los héroes:** jugando solos, Shlomi sigue terminando la campaña unos 145 s antes y recibe un tercio del daño. Gran parte es el Relojero. Sin esa zona, la diferencia baja a unos 2 s.

## Minijuegos nuevos: los dos héroes

`jugar-arco.cjs` con teclas reales y semilla fija.

| Práctica | Bórem 1J | Shlomi 1J | 2J |
|---|---|---|---|
| MG-01 · El arco (`#arco`) | 52,0 s | 44,1 s | 33,5 s |
| MG-02 · La cesta (`#cesta`) | 43,1 s | 24,1 s | 13,1 s |
| RUTA-01 · El camino gira (`#ruta`) | 11,3 s | — | 8,9 s |
| RUTA-02 · Persecución (`#persecucion`) | ≈ 20 s | — | ≈ 20 s |
| MG-03 · Carro trabado (`#empujar`), a 5 golpes por segundo | 9 s | — | 3 s |

Las dos prácticas de la ruta y los desafíos de MG-03 y MG-04 no dependen del héroe: el que no pega no gana tiempo.

### Fallo encontrado y arreglado (en el jugador automático, no en el juego)

- **Shlomi no metía goles en el arco.** Con el jugador automático marcaba 0 tantos en 240 s, y en la cesta tardaba 120 s.
- **La causa:** Shlomi pega desde más lejos con el cayado, así que después de marear al guardián vuelve caminando hacia atrás al punto de tiro. Llegaba mirando para el otro lado, y el jugador automático no lo daba vuelta. En la cesta, además, apretaba izquierda y derecha a la vez.
- **Arreglo en `jugar-arco.cjs`:** antes de tirar, el héroe se da vuelta. Ahora gana con los dos héroes, y Bórem también tarda menos en el arco (80 → 52 s).
- **`pruebas.cjs`** suma el arco y la cesta jugados con Shlomi, para que no vuelva a pasar.
- **Para quien juegue de verdad:** el gesto «mareo y vuelvo a tirar» pide darse vuelta, y eso no es obvio. Conviene mirarlo con personas.

## Lo que no cubren estas pruebas (dispositivos pendientes)

- **Joystick real:** solo está simulado. Falta probarlo con un mando de PS4, uno de Xbox y uno genérico (8BitDo), en Chrome y en Firefox.
- **Táctil real:** solo se emuló una pantalla de 844 × 390. Falta un iPhone con Safari y un Android con Chrome, en especial los desafíos de pulsaciones (el carro) y de precisión (el péndulo).
- **Personas:** ninguna prueba mide si se entiende qué hacer. Falta jugar con gente el tiro en salto de la cesta, el giro de la ruta, la persecución y la memoria.
- **Navegadores:** solo Chromium. Faltan Safari y Firefox.
- **Rendimiento:** no se mide fluidez ni peso de carga (QA-02).

## Próximas acciones

1. ~~Bisecar los 4,5 s de más del Mar Rojo~~: es la transición de PROG-03 (4,6 s), agregada a propósito.
2. ~~Correr la campaña con tres semillas~~: hecho, ver «Campaña con tres semillas» abajo.
3. Que Gabriel pruebe el joystick y el táctil en sus dispositivos, y avise si algo no responde.

## Campaña con tres semillas (31/12, tarea nocturna)

`node prueba-egipto.cjs todos 3`: las nueve partidas terminan las 22 zonas sin errores.

| Modo | Semilla 1 | Semilla 2 | Semilla 3 | Derrotas | Daño recibido |
|---|---|---|---|---|---|
| Bórem | 711,9 s | 621,4 s | 725,8 s | 4 / 1 / 4 | 1221 / 918 / 1237 |
| Shlomi | 566,4 s | 567,0 s | 571,7 s | 0 / 0 / 0 | 393 / 457 / 488 |
| De a dos | 433,5 s | 433,6 s | 423,6 s | 0 / 0 / 0 | 540 / 611 / 570 |

**Lo único que se desvía es Bórem contra el Relojero (zona 16 de la lista, Jerusalén).** Tarda 186 s con 3 derrotas en
las semillas 1 y 3, y 75 s con 1 derrota en la 2. Shlomi lo gana en 43-46 s sin perder. El resto de las zonas da
tiempos parecidos entre semillas (diferencias de pocos segundos).

Qué se midió para entenderlo (copia de prueba de `main.js` que registra cada golpe del Relojero):

- **No es la vida con que llega.** Al reintentar, los héroes se crean de nuevo con la vida llena (`start()`), y
  arrancando desde Jerusalén (`DESDE=jerusalen`) Bórem le gana sin perder en las tres semillas (42 s, ~95 de daño).
- **La pelea le cuesta a Bórem entre 96 y 125 de daño sobre 120 de vida**, sobre todo por el aterrizaje del salto
  (15) y el contacto con el cuerpo (14), que a Shlomi no lo tocan: a Shlomi solo lo alcanza la onda (12), 24-36 en total.
- **Los cuatro intentos perdidos de la semilla 1 son idénticos** golpe por golpe (125 de daño cada uno): el bot repite
  la misma jugada. Una persona cambiaría de estrategia, así que el número de derrotas exagera; el margen chico de
  Bórem (≈ 0-24 de vida de sobra cuando gana) sí es real.
- La velocidad para caminar es la misma; la diferencia está en el golpe de Bórem (más lento) y su tamaño (1,12),
  que lo dejan más tiempo cerca del Relojero.

**Para que decida Gabriel** (cambia daño o tiempos, por eso no lo toqué): probar a mano a Bórem contra el Relojero.
Si cuesta de verdad, opciones de menor a mayor: alargar el aviso del salto (hoy 1,05 s de vuelo), bajar el daño
del contacto en esa pelea, o recargar algo de vida antes de cada jefe.

`DETALLE=1 node prueba-egipto.cjs …` ahora suma una línea con el daño de cada zona y la vida con que se entra, para
repetir esta comparación sin copias de prueba.

### Bot más humano al reintentar (01/01, tarea nocturna)

Después de perder, el bot de `prueba-egipto.cjs` ahora espera medio segundo más por cada derrota antes de volver a
entrar, como alguien que toma aire, en vez de repetir golpe por golpe el intento perdido. Con Bórem y tres semillas
(`DETALLE=1 node prueba-egipto.cjs borem 3`):

| Semilla | Antes | Ahora | Relojero antes → ahora |
|---|---|---|---|
| 1 | 711,9 s, 4 derrotas | 635,5 s, 3 derrotas | 185,8 s → 78,9 s |
| 2 | 621,4 s, 1 derrota | 611,5 s, 1 derrota | 74,9 s → 78,1 s |
| 3 | 725,8 s, 4 derrotas | 616,6 s, 1 derrota | 186,3 s → 78,1 s |

El Relojero le cuesta a Bórem **una derrota** en las tres semillas (antes, tres en dos de ellas). Sigue siendo la
pelea más ajustada para él, así que la recomendación de probarla a mano no cambia.

También se suma `evidencia/2027-01-01/ENLACES/enlaces.cjs` a `node pruebas.cjs completo` (tarda unos 2,5 min): carga los 27 enlaces de práctica
(los del README más `#practica-mar`, `#herramientas` y `#egipto`) en 1J y 2J, juega 10 s con teclas reales y revisa
que no haya errores y que arranquen en la zona correcta. Hoy los 54 casos pasan.

## Con los desafíos en la campaña (02/01, tarea nocturna)

Después de MG-05 (#82), el bot saltea cada desafío con SALTO. Shlomi tarda 571,9 s y termina sin derrotas; Bórem
tarda 665 s con la semilla 1 y pierde 3 veces, las tres contra el Coleccionista (zona 21, al que llega con 74 de 120
de vida). Con la misma semilla, antes de MG-05 las derrotas caían en el Relojero. Lo mismo da `main` sin el arreglo
MG-05-HUMO de esta noche, así que no viene de ese cambio: los cuadros de más que agregan los desafíos mueven el azar
de las peleas siguientes. El margen de Bórem contra los últimos jefes sigue siendo chico; conviene probarlo a mano.
