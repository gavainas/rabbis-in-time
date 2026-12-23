# Rabbis in Time · Índice de niveles

<a id="indice"></a>

**León de Judá · v0.7** · [Descargar la demo](https://github.com/gavainas/rabbis-in-time/raw/refs/heads/main/Jugar-Leon.zip) · [Controles](Egipto-v06.md) · [Pendientes](PENDIENTES.md) · [Campaña 3D](#original)

Las **cuatro zonas de Egipto y la primera de Shushán son jugables**. La tabla indica qué tiene cada una y qué falta revisar. Elegí una fila para abrir su checklist.

| Zona | Qué hay que hacer | Ya está en la demo | Falta revisar |
|---|---|---|---|
| [Inicio y controles](#inicio) | Elegir personaje y modo | Bórem, Shlomi, individual y cooperativo local | Bordes inclinados de los botones y aviso de victoria táctil |
| [01 · Muelle del Nilo](#muelle) | Vencer a los guardias y avanzar a la derecha | Combate, río, reflejos y paralaje | Frenada, ataques y alineación del reflejo |
| [02 · Mercado](#mercado) | Despejar la plaza y llegar al palacio | Guardias que esquivan, vasijas y recompensas | Recogida en cooperativo y cámara |
| [03 · Palacio del faraón](#palacio) | Lanzar tres guardias a cámara | Jefe, contador de vidas y tres plagas | Impactos simultáneos y avisos de peligro |
| [04 · Mar Rojo](#mar) | Cruzar entre las aguas | Apertura, recorrido y paso a Shushán | Llegada en pareja y cierre en pantalla táctil |
| [05 · Calles de Shushán](#shushan) | Pasar la primera noche | Tres oleadas con capitán y fondo provisorio por código | Dobles enmascarados, guardias de Hamán y fondo ilustrado |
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
- [ ] **Por probar · EG-06** · En el fondo, el centro y el frente, comprobar que un guardia golpee al jugador quieto y falle si esquiva a tiempo.
- [ ] **Por probar · EG-10** · Recorrer la pantalla de lado a lado y comprobar que el reflejo siga debajo del sol.

[Ver escenario](arte/nilo.png) · [Ver movimiento](Movimiento-v062.mp4) · [Ver combo](Combo-v061.mp4) · [Código del río](leon.js)

<a id="mercado"></a>
## 02 · Mercado

**Salida** · Despejar la zona y caminar hacia la derecha. Romper las vasijas es opcional.

- [x] Puestos de mercado, cuatro guardias en individual y cinco en cooperativo. Algunos esquivan el ataque.
- [x] Dos vasijas rompibles. Una deja comida que recupera vida y la otra recarga el poder.
- [x] Si un compañero cayó, recoger una recompensa permite que vuelva al combate.
- [ ] **Por probar** · Romper cada vasija dos veces. Debe entregar una sola recompensa. Repetir con un compañero caído y verificar que reaparezca.
- [ ] **Por probar · EG-09** · Completar muelle → mercado → palacio en ambos modos. Separar a los jugadores en extremos opuestos y comprobar que la cámara conserve a ambos en pantalla.

[Ver escenario](arte/mercado.png) · [Ver vasija y faraón](arte/rey.png) · [Reglas de recogida](main.js#L1149-L1158)

<a id="palacio"></a>
## 03 · Palacio del faraón

**Salida** · Agarrar a un guardia y volver a pulsar el mismo control para lanzarlo a cámara. Repetir hasta que el contador llegue a cero.

- [x] Faraón con tres vidas, reacción al impacto y guardias de reemplazo.
- [x] Lanzamiento con C para J1, H para J2 o «Agarrar» y «Lanzar» en pantalla.
- [x] Granizo, langostas y oscuridad. La franja avisa antes de hacer daño y permite saltar o salir de la zona.
- [ ] **Por probar · EG-07** · Cada lanzamiento válido descuenta una vida. Repetir con los dos jugadores lanzando casi al mismo tiempo y verificar el paso al mar una sola vez.
- [ ] **Por probar · EG-08** · Distinguir las tres plagas y el área de peligro aunque los personajes se superpongan.

[Ver escenario](arte/palacio.png) · [Ver lanzamiento](Lanzamiento-v06.gif) · [Reglas del jefe](main.js#L2214-L2239)

<a id="mar"></a>
## 04 · Mar Rojo

**Salida** · Una vez abiertas las aguas, alcanza con que un personaje en pie llegue a la derecha.

- [x] Apertura animada del agua, reflejos y camino despejado sin guardias.
- [x] Victoria, bonificación de 2.000 puntos y regreso al selector.
- [ ] **Por probar · EG-11** · Cruzar solo y en pareja. Dejar un personaje atrás y comprobar que el camino quede visible, el cartel aparezca una vez y el puntaje se sume una vez.
- [ ] **Por probar · EG-02** · Llegar al final con mando táctil y volver a elegir sin teclado. Repetir con Enter.

[Ver escenario](arte/mar.png) · [Apertura y reflejos](main.js#L2262-L2301)

<a id="shushan"></a>
## 05 · Calles de Shushán

**Llegada** · Al cruzar el Mar Rojo, la pantalla se desliza a Shushán y aparece «SHUSHÁN • PRIMERA NOCHE».
**Salida** · Por ahora es el final de la demo: al vencer la tercera oleada aparece «¡PASASTE LA PRIMERA NOCHE!».

- [x] Primera zona del [diseño de Shushán](SHUSHAN.md): tres oleadas con capitán en la última, en individual y en cooperativo (SH-02).
- [x] Fondo **provisorio** dibujado por código, con cielo de noche, luna, casas con arcos, faroles y toldos, en tres planos con paralaje. Lleva la marca «PROVISORIO».
- [ ] **Falta · SH-03** · Dobles enmascarados: solo el verdadero proyecta sombra y agarrarlo lo desenmascara.
- [ ] **Falta · dibujos** · Fondo ilustrado de las calles y guardias de Hamán (dibujos 1 y 4 de [SHUSHAN.md](SHUSHAN.md)). Hasta entonces se usan los guardias de Egipto.

[Ver captura](evidencia/2026-12-23/SH-02-shushan-coop.jpg) · [Fondo por código](main.js) (función `street`)

<a id="pruebas"></a>
## Pruebas de toda la demo

- [x] Generar `Leon.html` y `Rabbis.html` con [build.py](build.py).
- [x] Ejecutar las pruebas de la campaña original. [Ocho recorridos y 14 comprobaciones](https://github.com/gavainas/rabbis-in-time/blob/a2fe2ae8529089eb32ef965a5c31075cf59264af/equipo/qa/2026-12-16-EG-02.md).
- [ ] **Falta · EG-12** · Guardar en el repositorio una prueba de León que recorra las cuatro zonas con controles reales y capture cada llegada, en individual y cooperativo.
- [ ] **Falta · EG-13** · Poder indicar la ruta de Chromium con una variable de entorno y conservar la ruta actual como alternativa.

<a id="original"></a>
## Campaña 3D · El lado B

Estos diez tramos pertenecen a `Rabbis.html`. La columna de la derecha permite comparar qué contenido llegó a la demo ilustrada. Las épocas posteriores a Egipto quedan como referencia hasta decidir su alcance.

| Tramo | Objetivo o mecánica en la campaña 3D | En León de Judá |
|---|---|---|
| 01 · Bienvenidos al Nilo | Aprender el combo y despejar las oleadas | Adaptado al [muelle](#muelle) |
| 02 · Envío especial | Agarrar y lanzar guardias | Mecánica disponible desde el muelle |
| 03 · La guardia del Jacal | Esquivar la carga del capitán y contraatacar | El capitán solo está en 3D |
| 04 · El faraón | Lanzar guardias en las ventanas del escudo | [Palacio](#palacio) con plagas y tres impactos, sin ese escudo |
| 05 · Shushán | Reconocer al verdadero Hamán por la sombra | Solo en 3D |
| 06 · Judea | Superar la guardia de Antíoco | Solo en 3D |
| 07 · Roma | Esquivar las tres marcas del Prefecto | Solo en 3D |
| 08 · Jerusalén medieval | Evitar el salto del Relojero | Solo en 3D |
| 09 · Presente alterado | Variar los golpes contra la Inspectora | Solo en 3D |
| 10 · La grieta | Vencer las tres fases del Coleccionista | Solo en 3D |

[Manual de la campaña](Manual.md) · [Guion](Guion.md) · [Volver al índice](#indice)
