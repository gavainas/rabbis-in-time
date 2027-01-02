# Recuerdos: colección persistente

Ficha de la colección (P0 · Jugabilidad para Claude, PENDIENTES.md). Módulo `recuerdos.js`.

## REC-01 · Piloto

**Dónde:** el mercado de Egipto (zona 1), en la campaña. Hay una vasija más, en el fondo a la izquierda,
que esconde el recuerdo. La pista «ROMPÉ LAS VASIJAS» no la cuenta, así sigue escondida, y no hace falta
romperla para avanzar.

**Cómo funciona**

- Romperla suelta una tarjeta dorada que brilla. Al juntarla (cualquiera de los dos jugadores) aparece
  «RECUERDO · LA VASIJA DEL MERCADO», suma 500 puntos y queda guardada.
- **Guardado:** en el navegador, con la clave `rabbisLeonRecuerdos`, por identificador y época
  (`{v:1, ids:{'egipto-mercado':{era:'egipto', cuando}}}`). Va aparte de la partida (`rabbisLeonPartida`):
  ni una partida nueva, ni borrar la partida, ni perder, ni la práctica lo tocan.
- **Sin duplicados:** ya encontrado, la vasija sigue en su lugar pero da comida común.
- **Menú:** en la franja de abajo, entre «ÉPOCA INICIAL» y «5 / ÉPOCA», un contador «RECUERDOS 0 / 1».
  Con **M** o tocándolo se abre un panel con una tarjeta por recuerdo: los encontrados con época, nombre y
  texto, y los que faltan con «?». M, Enter o un toque lo cierran sin arrancar la partida.

**Reglas que se prueban** (`evidencia/2026-12-31/REC-01/recuerdos.cjs`, 18 comprobaciones, dentro de `node pruebas.cjs`)

- Contador en 0 / 1; el panel se abre con M y se cierra con Enter sin arrancar.
- Romper la vasija con el golpe suelta el recuerdo; juntarlo lo guarda por id y época, muestra el cartel
  y pasa el contador a 1 / 1. La partida guardada no lo lleva.
- Volver al mercado: la vasija da comida común y no hay duplicados.
- Recargar la página: sigue 1 / 1. Borrar la partida, perder y volver al menú: sigue 1 / 1.
- 2J: J2 rompe la vasija, junta el recuerdo y cuenta para la colección.
- Táctil: tocar el contador abre el panel y otro toque lo cierra.

**Para sumar recuerdos:** agregar una entrada a `RECUERDOS` en `recuerdos.js` con `id`, `era`, `zona`,
posición `x`/`z` de la vasija, `nombre` y `texto`. El contador, el panel y el guardado se ajustan solos.
Hoy hay una vasija por zona como máximo; REC-02 suma escondites con lentes y soga.

**Provisorio:**
- El nombre y el texto de la tarjeta esperan la historia nueva (HISTORIA.md). Se cambian en `recuerdos.js`.
- El dibujo de la tarjeta y el panel se hacen con código. Faltan el arte final con Layer (tarjeta e
  ilustración de cada recuerdo) y, si se decide, un sonido propio.

**Falta decidir:** si los recuerdos dan algo más que la colección (por ejemplo, desbloquear algo en el
menú) y cuántos habrá por época.

![Panel](evidencia/2026-12-31/REC-01/panel-tarjeta.jpg)
![Juntado](evidencia/2026-12-31/REC-01/juntado.jpg)

## REC-02 · Secretos con herramientas

Dos recuerdos más, escondidos en escenas que ya existen (Judea). Cada uno pide una herramienta, y la misma
zona la ofrece si no la tenés, así que **siempre se puede jugando solo**, con Bórem o con Shlomi, y también
empezando la época desde el selector.

| Recuerdo | Zona | Herramienta | Cómo |
|---|---|---|---|
| La rama más alta | Los Olivos (7) | Soga | La viga con el aro, a la izquierda del olivo: usá la soga (S solo, B o K de a dos) mirándola. Cae la tarjeta. |
| Detrás del revoque | La Ventana (8) | Lentes | Prendé los lentes cerca del muro de la izquierda, al lado del sello: aparece la grieta. Otra vez el botón la abre y cae la tarjeta. |

- La tarjeta se junta pasando por encima, igual que la de la vasija del mercado. El contador del menú
  ahora marca **0 / 3**.
- Si el recuerdo ya estaba guardado (partida nueva o reintento), el secreto da 500 puntos y no otra tarjeta.
- Reintentar la zona devuelve sus premios, igual que el puntaje (la regla de las herramientas).
- El secreto del muro queda lejos de las vasijas del desafío del sello. Abierto, el hueco brilla en lugar de
  mostrar un casete.

**Cómo agregar otro:** sumar el recuerdo en `RECUERDOS` (`recuerdos.js`) con `via:'soga'|'lentes'`, y el punto
en `LAYOUT` (`herramientas.js`) con `premio:'recuerdo',recuerdo:'<id>'`. La vasija del mercado no cambia:
`vasijaRecuerdo` ignora los recuerdos con `via`.

**Pruebas:** `evidencia/2026-12-31/REC-02/secretos.cjs` (17 comprobaciones, dentro de `node pruebas.cjs`).
- 1J empezando sin herramientas: cada zona ofrece la suya; soga y lentes abren su secreto; se guardan con su
  época; sin los lentes el secreto no se ve; el contador pasa a 2 / 3; reintentar da puntos y no duplica.
- 2J: J2 encuentra y junta los dos con su botón (K).

**Para después (sin comprometer las 21 ilustraciones):** tres por época saldrían de reutilizar ganchos y muros
que ya existen. Faltan textos definitivos (esperan HISTORIA.md) y el arte de cada tarjeta con Layer.

![Lentes](evidencia/2026-12-31/REC-02/ventana-lentes.jpg)
![Tarjeta](evidencia/2026-12-31/REC-02/tarjeta.jpg)
