# Rabbis in Time · Índice de niveles

<a id="indice"></a>

**León de Judá · v0.11** · [Roma al final](EPOCAS.md) · [Judea](JUDEA.md) · [Shushán](SHUSHAN.md) · [Descargar v0.7](https://github.com/gavainas/rabbis-in-time/raw/refs/heads/main/Jugar-Leon.zip) · [Controles](Egipto-v06.md) · [Pendientes](PENDIENTES.md) · [Campaña 3D](#original)

La campaña se juega **de punta a punta en 22 zonas y siete épocas**, del Muelle del Nilo al Lado B. Shushán mantiene el aviso de poses provisorias. De Judea a La Grieta hay diseños articulados en revisión. Ver [toda la campaña y estado del arte](#campana). La tabla de abajo detalla Egipto; elegí una fila para abrir su checklist.

- [ ] **TR-01 · 28/12/2026 · dc98228.** [Historia y seis viajes](DIRECCION-ARTE.md) en borrador. Cruces 04–05, 07–08, 10–11, 13–14, 16–17, 19–20 y epílogo de la zona 22. Historia se abre con 8 desde el selector.

| Zona | Qué hay que hacer | Ya está en la demo | Falta revisar |
|---|---|---|---|
| [Inicio y controles](#inicio) | Elegir personaje y modo | Bórem, Shlomi, individual y cooperativo local | Bordes inclinados de los botones y aviso de victoria táctil |
| [01 · Muelle del Nilo](#muelle) | Vencer a los guardias y avanzar a la derecha | Combate, río, reflejos y paralaje | Frenada, ataques y alineación del reflejo |
| [02 · Mercado](#mercado) | Despejar la plaza y llegar al palacio | Guardias que esquivan, vasijas y recompensas | Recogida en cooperativo y cámara |
| [03 · Palacio del faraón](#palacio) | Lanzar tres guardias a cámara | Jefe, contador de vidas y tres plagas | Impactos simultáneos y avisos de peligro |
| [04 · Mar Rojo](#mar) | Cruzar entre las aguas | Apertura, recorrido y victoria | Llegada en pareja y cierre en pantalla táctil |
| [Pruebas de toda la demo](#pruebas) | Repetir la partida de punta a punta | Compilación y pruebas de la campaña original | Recorrido automático de León y rutas portables |

**Cómo leer las casillas.** Una marca indica que el contenido existe en `main`. Una casilla vacía empieza con **En revisión**, **Por probar** o **Falta**. Un cambio en una rama sigue abierto hasta que esté integrado. Los códigos EG remiten a la [lista de trabajo](PENDIENTES.md).

Revisión del 16 de diciembre de 2026 sobre [8f93a4d](https://github.com/gavainas/rabbis-in-time/tree/8f93a4d). El inventario se basa en el código, los controles y los informes disponibles. Las comprobaciones de calidad se indican aparte.

<a id="inicio"></a>
## Inicio y controles

- [x] Elegir únicamente a Bórem o Shlomi. Cada uno conserva su silueta, color y poder.
- [x] Empezar solo con Enter o de a dos con 2. J1 tiene mando táctil y J2 usa teclado.
- [x] Pausar, reanudar, reintentar la zona y volver al selector.
- [x] **EG-01** · [PR #2](https://github.com/gavainas/rabbis-in-time/pull/2). Tocar la ayuda o el fondo mantiene el menú abierto.
- [ ] **Por probar · EG-01** · Las esquinas inclinadas de los botones.
- [x] **EG-02** · [PR #3](https://github.com/gavainas/rabbis-in-time/pull/3). Al pausar y perder se muestra la instrucción de toque o teclado que corresponde. El aviso de victoria se prueba en [Mar Rojo](#mar).

[Prueba inicial](equipo/qa/EG-01.md) · [Revisión de los controles y capturas](https://github.com/gavainas/rabbis-in-time/blob/a2fe2ae8529089eb32ef965a5c31075cf59264af/equipo/qa/2026-12-16-EG-02.md)

<a id="muelle"></a>
## 01 · Muelle del Nilo

**Salida** · Al derrotar al último guardia aparece «Avanzá». Caminar hacia la derecha lleva al mercado.

- [x] Escenario ilustrado con sol, destellos en el Nilo, aves y vegetación en primer plano. El piso y el fondo se desplazan a distinta velocidad.
- [x] Tres guardias en individual y cuatro en cooperativo. Avisan antes de golpear, hacen daño y reaccionan a los impactos.
- [x] Carrera, salto, esquiva, combo de dos golpes y patada, agarre, lanzamiento y poder especial.
- [x] Bonificación por golpear al mismo rival con los dos personajes en menos de 0,85 segundos.
- [ ] **Por probar · EG-03, EG-04 y EG-05** · Correr, frenar, atacar y volver a guardia con ambos personajes. Revisar apoyo de pies, movimiento de las capas y que cada contacto cuente una vez.
- [x] **Probado · EG-06** · En el fondo, el centro y el frente, el guardia golpea al jugador quieto, falla si esquiva a tiempo y cae igual en las tres profundidades ([caída](evidencia/2026-12-23/EG-06-caida.jpg)).
- [x] **Probado · EG-10** · De lado a lado, el reflejo sigue debajo del sol ([extremos](evidencia/2026-12-23/EG-10-rio-extremos.jpg)).

[Ver escenario](arte/nilo.png) · [Ver movimiento](Movimiento-v062.mp4) · [Ver combo](Combo-v061.mp4) · [Código del río](leon.js)

<a id="mercado"></a>
## 02 · Mercado

**Salida** · Despejar la zona y caminar hacia la derecha. Romper las vasijas es opcional.

- [x] Puestos de mercado, cuatro guardias en individual y cinco en cooperativo. Algunos esquivan el ataque.
- [x] Dos vasijas rompibles. Una deja comida que recupera vida y la otra recarga el poder.
- [x] Si un compañero cayó, recoger una recompensa permite que vuelva al combate.
- [ ] **Por probar** · Romper cada vasija dos veces. Debe entregar una sola recompensa. Repetir con un compañero caído y verificar que reaparezca.
- [x] **Probado · EG-09** · Muelle → mercado → palacio en ambos modos y con los jugadores en extremos opuestos: los dos quedan en pantalla y no hay saltos. El paralaje sigue el centro de los jugadores vivos ([paso](evidencia/2026-12-23/EG-09-paso-cooperativo.jpg)).

[Ver escenario](arte/mercado.png) · [Ver vasija y faraón](arte/rey.png) · [Reglas de recogida](main.js#L1149-L1158)

<a id="palacio"></a>
## 03 · Palacio del faraón

**Salida** · Agarrar a un guardia y volver a pulsar el mismo control para lanzarlo a cámara. Repetir hasta que el contador llegue a cero.

- [x] Faraón con tres vidas, reacción al impacto y guardias de reemplazo.
- [x] Lanzamiento con C para J1, H para J2 o «Agarrar» y «Lanzar» en pantalla.
- [x] Granizo, langostas y oscuridad doble. Las plagas derriban guardias. La franja avisa antes de hacer daño y permite saltar o salir de la zona.
- [x] **Probado · EG-07** · Cada lanzamiento válido descuenta una vida, también con los dos jugadores lanzando casi al mismo tiempo, y el paso al mar ocurre una sola vez. El acierto se anuncia en pantalla ([prueba](evidencia/2026-12-23/lanzar.cjs)).
- [x] **Probado · EG-08** · Granizo, langostas y oscuridad se distinguen por forma y movimiento, y el área de peligro se ve aunque los dos personajes estén superpuestos ([antes y ahora](evidencia/2026-12-23/EG-08-plagas.jpg)).

[Ver escenario](arte/palacio.png) · [Ver lanzamiento](Lanzamiento-v06.gif) · [Reglas del jefe](main.js#L2214-L2239)

<a id="mar"></a>
## 04 · Mar Rojo

**Jefe** · Batalla final contra el faraón, que persigue en su carro, de espaldas y pegado a la cámara. Entra con una escena salteable en la que Moshé abre el mar. Se le gana lanzándole guardias a cámara. [Reglas](JEFES.md#una-fiesta-por-nivel) · [Capturas](evidencia/2026-12-28/FI-07-mar.jpg).

**Salida** · Con el carro clavado, alcanza con que un personaje en pie llegue a la derecha.

- [x] Apertura animada del agua y reflejos.
- [x] **FI-07** · Escena de entrada y batalla final, probadas con jugador automático (`prueba-mar.cjs`).
- [ ] **Por probar · FI-07** · Dificultad con personas, solo y de a dos.
- [ ] **ART-09** · Arte definitivo del faraón en el carro y de Moshé.
- [x] Victoria, bonificación de 2.000 puntos y regreso al selector.
- [x] **Probado · EG-11** · Solo y en pareja: el camino queda visible, «¡CRUZASTE/CRUZARON EL MAR!» aparece una vez, el puntaje se suma una vez y la escena se desliza hacia Shushán ([llegada](evidencia/2026-12-23/EG-11-llegada.jpg)).
- [ ] **Por probar · EG-02** · Llegar al final con mando táctil y volver a elegir sin teclado. Repetir con Enter.

[Ver escenario](arte/mar.png) · [Apertura y reflejos](main.js#L2262-L2301)

<a id="campana"></a>
## Toda la campaña y estado del arte

Recorrido completo de la v0.11. Las 22 zonas tienen fondos ilustrados. Los enemigos posteriores a Egipto siguen usando hojas provisorias. [Ver las 18 escenas nuevas en cooperativo](evidencia/epocas/fondos.jpg).

| # | Época | Zona | Encuentro | Fondo | Enemigos |
|---|---|---|---|---|---|
| 01 | Egipto | Muelle del Nilo | 3 oleadas, capitán | Definitivo | Definitivo |
| 02 | Egipto | El mercado | 3 oleadas, vasijas y desafío de los carros (Pésaj; carros provisorios) | Definitivo | Definitivo |
| 03 | Egipto | El faraón | 3 lanzamientos, plagas y mano a mano | Definitivo | Definitivo, faltan poses de pelea |
| 04 | Egipto | Mar Rojo | Batalla final y cruce | Definitivo | Provisorio por código |
| 05 | Shushán | Calles de Shushán | 3 oleadas y desafío del mensaje (farol y sombra) | Definitivo | Vestuario persa · poses de Egipto |
| 06 | Shushán | La puerta del rey | Canastas, dobles | Definitivo | Vestuario persa · poses de Egipto |
| 07 | Shushán | Patio del palacio | Hamán, tres máscaras, matraca, suertes y sombra con corona | Definitivo | [Tres máscaras y manto](evidencia/art-02/poses.jpg) · poses de Egipto |
| 08 | Judea | Los olivos | 2 oleadas con lanceros | Definitivo | [Lancero](evidencia/art-02/judea.jpg) · en revisión |
| 09 | Judea | La ventana | 2 oleadas con lanceros y desafío del sello (aceite) | Definitivo | [Lancero](evidencia/art-02/reparto.jpg) · en revisión |
| 10 | Judea | Atrio de Judea | Antíoco en tres actos (JF-02) | Definitivo | [Antíoco](evidencia/art-02/practica-judea.jpg) · en revisión |
| 11 | Roma | Vía Apia | 2 oleadas con legionarios | Definitivo | [Legionario](evidencia/art-02/roma.jpg) · en revisión |
| 12 | Roma | Los arcos | 2 oleadas con legionarios | Definitivo | [Legionario](evidencia/art-02/reparto.jpg) · en revisión |
| 13 | Roma | La arena | Prefecto en tres actos (JF-01) | Definitivo | [Prefecto](evidencia/art-02/practica-roma.jpg) · en revisión |
| 14 | Jerusalén | La muralla | 2 oleadas con alabarderos | Definitivo | [Alabardero](evidencia/art-02/jerusalen.jpg) · en revisión |
| 15 | Jerusalén | El taller | 2 oleadas con alabarderos y desafío del reloj (ruedas encadenadas) | Definitivo | [Alabardero](evidencia/art-02/reparto.jpg) · en revisión |
| 16 | Jerusalén | Torre del reloj | Relojero en tres actos (JF-04) | Definitivo | [Relojero](evidencia/art-02/practica-jerusalen.jpg) · en revisión |
| 17 | Presente | Montevideo | 2 oleadas con inspectores | Definitivo | [Inspector](evidencia/art-02/presente.jpg) · en revisión |
| 18 | Presente | La terminal | 2 oleadas con inspectores | Definitivo | [Inspector](evidencia/art-02/reparto.jpg) · en revisión |
| 19 | Presente | Andén 04 | Inspectora en tres actos (JF-05) | Definitivo | [Inspectora](evidencia/art-02/practica-presente.jpg) · en revisión |
| 20 | La Grieta | Los recuerdos | 2 oleadas con ecos | Definitivo | [Eco](evidencia/art-02/grieta.jpg) · en revisión |
| 21 | La Grieta | La vitrina | 2 oleadas con rivales de varias épocas | Definitivo | [Tropas mixtas](evidencia/art-02/reparto.jpg) · en revisión |
| 22 | La Grieta | El lado B | Coleccionista en tres actos, remate de dos golpes (JF-06) y epílogo | Definitivo | [Coleccionista](evidencia/art-02/practica-grieta.jpg) · en revisión |

- [x] Las 22 zonas se encadenan sin cortes: el recorrido automático (`node prueba-egipto.cjs`) llega al final con Bórem, Shlomi y en cooperativo, sin derrotas.
- [x] Aviso de enemigos provisorios en las zonas 05 a 07.
- [x] **ART-01** · Fondos ilustrados para Shushán, Judea, Roma, Jerusalén, el presente y La Grieta (18 zonas), en el estilo de Egipto v0.6.2.
- [ ] **Falta · arte** · Enemigos propios por época: guardias de Hamán, soldados seléucidas, legionarios, guardias medievales, inspectores y escolta del Coleccionista, y los seis jefes.

- [ ] **ART-02 en revisión · 27/12/2026** · [Diez diseños](evidencia/art-02/reparto.jpg) y [muestra de poses](evidencia/art-02/acciones.webp) en la revisión b0e50a5. La muestra sincroniza los estados para comparar dibujos. Las capturas de cada época corresponden al juego. Faltan las hojas ilustradas definitivas.

<a id="pruebas"></a>
## Pruebas de toda la demo

- [x] Generar `Leon.html` y `Rabbis.html` con [build.py](build.py).
- [x] Ejecutar las pruebas de la campaña original. [Ocho recorridos y 14 comprobaciones](https://github.com/gavainas/rabbis-in-time/blob/a2fe2ae8529089eb32ef965a5c31075cf59264af/equipo/qa/2026-12-16-EG-02.md).
- [ ] **Falta · EG-12** · Guardar en el repositorio una prueba de León que recorra las cuatro zonas con controles reales y capture cada llegada, en individual y cooperativo.
- [ ] **Falta · EG-13** · Poder indicar la ruta de Chromium con una variable de entorno y conservar la ruta actual como alternativa.

<a id="original"></a>
## Campaña 3D · El lado B

Estos diez tramos pertenecen a `Rabbis.html`. La columna de la derecha permite comparar qué contenido llegó a la demo ilustrada. La edición ilustrada llega hasta el epílogo.

| Tramo | Objetivo o mecánica en la campaña 3D | En León de Judá |
|---|---|---|
| 01 · Bienvenidos al Nilo | Aprender el combo y despejar las oleadas | Adaptado al [muelle](#muelle) |
| 02 · Envío especial | Agarrar y lanzar guardias | Mecánica disponible desde el muelle |
| 03 · La guardia del Jacal | Esquivar la carga del capitán y contraatacar | El capitán solo está en 3D |
| 04 · El faraón | Lanzar guardias en las ventanas del escudo | [Palacio](#palacio) con plagas y tres impactos, sin ese escudo |
| 05 · Shushán | Reconocer al verdadero Hamán por la sombra | Tres zonas y combate final. [Sombras y matraca](JEFES.md#jf-03-en-juego) |
| 06 · Judea | Superar la guardia de Antíoco | Tres zonas y jefe con escudo |
| 07 · Roma | Esquivar las caídas del Prefecto en sus tres actos y castigarlo con la lanza clavada | [Tres zonas y jefe](EPOCAS.md) |
| 08 · Jerusalén medieval | Evitar el salto del Relojero | [Tres zonas y jefe](EPOCAS.md) |
| 09 · Presente alterado | Variar los golpes contra la Inspectora | [Tres zonas y jefe](EPOCAS.md) |
| 10 · La grieta | Vencer las tres fases del Coleccionista | [Tres zonas y jefe](EPOCAS.md) |

[Manual de la campaña](Manual.md) · [Guion](Guion.md) · [Volver al índice](#indice)

## Sprint aislado del 28/12

[Comparación por época y estado pendiente](DIRECCION-ARTE.md#relevo-del-2912--pr-38-en-borrador). El orden y el guion de esta rama son experimentales.

[TR-01 · Siete entradas y combate en práctica, 30/12](evidencia/tr01/duelos/relevo30.jpg)
