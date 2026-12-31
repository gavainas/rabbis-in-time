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
