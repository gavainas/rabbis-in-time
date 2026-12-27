# Enemigos

Ficha de los rivales comunes de la edición ilustrada (`Leon.html`). Los jefes están en [JEFES.md](JEFES.md).

**Regla general.** Cada clase se vence de otra manera y avisa antes de pegar. La primera vez que aparece en la partida, un cartel explica cómo ganarle. Primero se presenta sola y después se mezcla con otras. Si hay dos jugadores, se suma uno más por oleada.

**Arte.** Hoy todos usan la figura provisoria del guardia, con otro color y otro tamaño, y un accesorio dibujado por código (arma o escudo). Por eso el juego muestra el cartel «ENEMIGOS PROVISORIOS». Cada ficha dice qué poses hacen falta para reemplazarla (tarea ART-04).

## Dónde aparece cada uno

| Zona | Oleada 1 | Oleada 2 | Oleada 3 |
|---|---|---|---|
| El muelle (Egipto) | Ligero | Ligero y hondero | Grandote |
| El mercado (Egipto) | Hondero | Escudero | Grandote y ligero |
| Calles de Shushán | Escudero | Dobles enmascarados | Grandote y ligero |
| La puerta del rey (Shushán) | Hondero y escudero | Dobles enmascarados | Grandote y hondero |
| Judea | Lancero | Lancero | — |
| Roma | Legionario | Legionario | — |
| Jerusalén | Alabardero | Alabardero | — |
| Presente | Inspector | Inspector | — |
| La Grieta | Eco | Mezcla de todos | — |

Además siguen el **guardia común** (viene y pega), el que **rodea** por la espalda, el que **esquiva** un golpe y el **capitán** de la última oleada.

## Egipto y Shushán (ENE-02, nuevos)

### Grandote

![Grandote](evidencia/2026-12-27/ENE-02-enemigos.jpg)

- **Tamaño:** 1,3 veces el guardia. **Vida:** 150.
- **Qué hace:** camina despacio. Cerca levanta el mazo durante casi un segundo y una elipse amarilla y roja marca dónde va a caer. El golpe hace 18 de daño y te tira al piso.
- **Cómo se le gana:** esquivarlo, saliendo de la elipse, y pegarle cuando queda **agotado** (1,3 s después de su golpe). Mientras está agotado recibe un 50 % más de daño y aparece «¡AHORA!».
- **Detalles:** los golpes comunes casi no lo frenan, no interrumpen su carga y no se lo puede agarrar («¡PESA MUCHO!»).
- **Poses para el arte:** guardia, caminar pesado, mazo arriba (carga), mazo en el piso (golpe), agotado (apoyado en el mazo, jadeando), reacción y caída.

### Ligero

- **Tamaño:** 0,78. **Vida:** 30, cae con un combo corto.
- **Qué hace:** corre rápido hasta quedar a unos tres pasos, se agacha medio segundo (una franja marca su línea) y se tira encima con la daga. Hace 7 de daño y corta tu combo. Después queda mareado casi un segundo.
- **Cómo se le gana:** salir de su línea (arriba o abajo) o pegarle antes de que salte; cualquier golpe lo frena en seco.
- **Poses para el arte:** guardia agachada, correr, agacharse (aviso), estocada en el aire, mareado, reacción y caída.

### Escudero

- **Tamaño:** 1,05. **Vida:** 90.
- **Qué hace:** avanza con un escudo redondo de madera. De cerca da un empujón con el escudo (10 de daño).
- **Cómo se le gana:** de frente el escudo para todos los golpes, también la patada, salvo el poder. Hay tres maneras: **rodearlo** (gira despacio, tres cuartos de segundo), **agarrarlo** con C y lanzarlo, o pegarle justo **después de su empujón**, cuando baja el escudo un momento.
- **Diferencia con el legionario de Roma:** al legionario la patada le rompe el escudo; al escudero no.
- **Poses para el arte:** guardia con escudo, caminar, empujón, escudo bajo (después del empujón), girar, reacción y caída.

### Hondero

- **Tamaño:** 0,92. **Vida:** 50.
- **Qué hace:** se queda lejos y tira piedras con la honda, en línea recta (8 de daño). Si te acercás, retrocede.
- **Cómo se le gana:** saltar las piedras o romperlas de un golpe, y alcanzarlo. Camina más lento que los protagonistas.
- **Poses para el arte:** guardia, retroceder, girar la honda (aviso), soltar, reacción y caída. Piedra suelta.

## Épocas siguientes (ENE-01, ya en el juego)

| Clase | Época | Qué hace | Cómo se le gana |
|---|---|---|---|
| Lancero | Judea | Estocada larga en línea recta (12) | Moverse arriba o abajo |
| Legionario | Roma | Escudo rectangular de frente | La patada lo rompe |
| Alabardero | Jerusalén | Barre a los dos lados (15) | Saltar el golpe |
| Inspector | Presente | Tira multas de lejos (8) | Saltarlas, romperlas y alcanzarlo |
| Eco | La Grieta | Desaparece y vuelve por tu espalda | Darse vuelta |

## Ideas para más adelante

- **Grandote en las épocas siguientes:** un legionario grandote en Roma, un alabardero grandote en Jerusalén.
- **Portaestandarte:** mientras está de pie, los guardias cercanos pegan más rápido; conviene ir por él primero.
- **Enemigo que cura:** levanta a uno caído si no se lo frena.

## Código y pruebas

- Comportamiento: [`tropas.js`](tropas.js), funciones `enlist` y `moveTroop`. Tamaño y armadura: `main.js` (`hit`, dibujo con `b.size`).
- Prueba: [`evidencia/2026-12-27/enemigos.cjs`](evidencia/2026-12-27/enemigos.cjs), que revisa el repertorio por oleada y cómo se vence a cada clase nueva.
- Los jugadores automáticos de `prueba-egipto.cjs` y `prueba-shushan.cjs` aprendieron a esquivar el mazo y la estocada, y a agarrar al escudero.
