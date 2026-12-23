# Pendientes

Lista compartida entre la tarea nocturna de Claude y el trabajo diurno (a mano o con otros asistentes).

## Cómo se usa

- **Antes de tocar algo**, marcalo en `main` con `[en curso: nombre]`, por ejemplo `- [en curso: Astra] Apoyo de pies…`. La tarea nocturna nunca toma una tarea marcada así.
- La tarea nocturna toma la **primera** línea `- [ ]` sin marca, de arriba hacia abajo. Para cambiar prioridades, reordená la lista.
- Al terminar, la tarea pasa a `- [x]` con el enlace al PR y una nota breve. Si queda a medias, sigue en `- [ ]` con una nota `Avance:` al final.
- Podés agregar, borrar o reescribir tareas cuando quieras. Cuanto más concreta sea la tarea, mejor sale.

## Prioridad actual · Contenido y personajes

Pedido de Gabriel del 23/12: más contenido, próximos niveles y protagonistas que se distingan. El arte lo hace ChatGPT con Layer; Claude hace gameplay y programación. Esta sección va antes que los retoques de Egipto.

- [x] **SH-02 · Shushán jugable.** Tres zonas en [v0.8](SHUSHAN.md), con [pruebas](prueba-shushan.cjs) y [capturas](evidencia/shushan/).
- [ ] [en curso: ChatGPT con Layer] **PJ-01 · Silueta y espera.** Hoy los dos comparten casi el mismo torso, saco y piernas, y esperan con la misma guardia muy abierta. Dibujar una espera propia para cada uno, con los pies al ancho de los hombros, y separar las siluetas: Bórem ancho y macizo, Shlomi alto y delgado, apoyado en el bastón. Pedido con medidas en [este issue](https://github.com/gavainas/rabbis-in-time/issues/6). Claude conecta las hojas cuando estén. La tarea nocturna no la toma.

## Rabbids in Time · Egipto

Leé [el plan diario](PLAN-DIARIO.md) antes de elegir. La demo ilustrada se genera como `Leon.html` y tiene dos protagonistas, Bórem y Shlomi. La campaña de cuatro jugadores de `Rabbis.html` se conserva aparte. Respetá el dibujo, las proporciones y la paleta aprobados. Cada identificador corresponde a un cambio comprobable.

- [x] **EG-06 · Guardias.** Verificar aviso, ataque, retroceso y caída en tres profundidades. El guardia debe poder golpear a un jugador quieto y fallar ante una esquiva a tiempo. Conservar oportunidad de reacción cuando aparecen varios. Avance (23/12, [PR #5](https://github.com/gavainas/rabbis-in-time/pull/5)): en las tres profundidades, el guardia le pega a un jugador quieto 517 ms después de empezar el aviso, y la esquiva hacia atrás lo evita en todos los tiempos probados (67 a 483 ms). Con tres guardias, los avisos quedan separados entre 800 y 900 ms. El aviso pasó a ser un círculo con «!» que se completa hasta el golpe y se pone rojo en los últimos 150 ms. Falta revisar el retroceso y la caída del guardia en las tres profundidades. Hojas y scripts en `evidencia/2026-12-23/`. Cierre (23/12): retroceso y caída revisados en las tres profundidades, iguales en fondo, centro y frente: sale despedido, queda tendido y se desvanece en 0,8 s ([hoja](evidencia/2026-12-23/EG-06-caida.jpg)). Arreglo: el segundo golpe del combo de Bórem fallaba porque el primero empujaba al guardia fuera de alcance; ahora conecta el combo completo. Shlomi no cambia.
- [x] **EG-07 · Lanzamiento.** Revisar agarre, segundo toque y vuelo a cámara con C, H y táctil. Asegurar que el lanzamiento válido descuenta una sola vida al faraón y que el impacto se entiende incluso en cooperativo. Hecho (23/12): probado con C en tres profundidades, con el botón táctil (cambia a «Lanzar») y en cooperativo con los dos lanzando en el mismo cuadro y con 3 cuadros de diferencia. Cada lanzamiento válido descuenta una sola vida y el paso al mar ocurre una vez. Ahora un acierto muestra «¡LE DISTE AL FARAÓN! · n / 3» y, en cooperativo, el segundo guardia ya no lo tapa con «¡EL ESCUDO LO PROTEGE!» ([antes y ahora](evidencia/2026-12-23/EG-07-cooperativo.jpg), [prueba](evidencia/2026-12-23/lanzar.cjs)).
- [x] **EG-08 · Plagas.** Distinguir granizo, langostas y oscuridad por silueta y movimiento. La zona de peligro debe verse antes del daño incluso con dos jugadores superpuestos. Hecho (23/12): el granizo cae en vertical desde arriba y rebota en la franja, las langostas cruzan de costado en enjambre batiendo las alas y la oscuridad son nubes de sombra que crecen. La zona se pinta en el piso y su contorno punteado se dibuja encima de los personajes, así que se ve aunque los dos estén superpuestos. En los últimos 0,3 s el borde se pone rojo y continuo. No cambian daño, tiempos ni zonas ([antes y ahora](evidencia/2026-12-23/EG-08-plagas.jpg), [captura](evidencia/2026-12-23/plagas.cjs)). De paso: `prueba-egipto.cjs` sube el límite a 10 minutos porque desde la v0.10 la campaña completa supera los 4.
- [ ] **EG-09 · Cámara y paralaje.** Revisar muelle → mercado → palacio con uno y dos jugadores en extremos opuestos. Evitar cortes, personajes fuera del encuadre y saltos al cambiar de zona.
- [ ] **EG-10 · Río y sol.** Revisar la posición del reflejo respecto del sol mientras se mueve la cámara. Conservar profundidad en barcos, palmeras y orilla sin tapar el combate.
- [ ] **EG-11 · Cruce del mar.** Revisar apertura y llegada. Mantener visible el camino, suavizar los bordes del agua y asegurar que el cartel de victoria aparece una sola vez.
- [ ] **EG-13 · Rutas portables.** Admitir CHROMIUM como ruta configurable en las pruebas, conservando la ruta actual como alternativa. Probar ambas configuraciones.

## Adaptación de la campaña ilustrada

**Rabbids in Time** es el nombre del juego. León de Judá es el poder de Bórem. Todo el contenido nuevo va a la edición ilustrada con Bórem y Shlomi. La versión 3D queda como referencia de [guion](Guion.md) y mecánicas. Contar cada tramo como jugable solo después de probarlo en la edición ilustrada.

| Nivel | Estado | Próximo paso |
|---|---|---|
| Egipto | Jugable, en revisión | Cerrar el recorrido y definir la salida del Mar Rojo |
| Shushán | Tres zonas jugables | Arte provisorio. Avanzar hacia Judea tras vencer a Hamán |
| Judea | [Tres zonas jugables](JUDEA.md) | Arte provisorio. Avanzar hacia Roma tras vencer a Antíoco |
| Roma | [Tres zonas jugables](EPOCAS.md) | Arte propio del jefe pendiente · Prefecto |
| Jerusalén | [Tres zonas jugables](EPOCAS.md) | Arte propio del jefe pendiente · Relojero |
| Terminal | [Tres zonas jugables](EPOCAS.md) | Arte propio del jefe pendiente · Inspectora |
| La Grieta | [Tres zonas jugables](EPOCAS.md) | Arte propio del jefe pendiente · Coleccionista |

- [ ] **CAM-01 · Identidad.** Verificar en la versión compartida el título Rabbids in Time en selector, pestaña y descarga. Conservar el acceso anterior.
- [ ] **EG-14 · Alcance de Egipto.** Comparar el guion con muelle, mercado, palacio y Mar Rojo. Acordar si esas cuatro zonas completan el nivel, la duración objetivo, cómo se enseña el lanzamiento contra el faraón y qué escena conecta con Shushán.
- [ ] **EG-15 · Validar el paso de nivel.** Registrar una partida completa con Bórem, otra con Shlomi y otra en cooperativo local. Verificar controles, combate, cámara, faraón, plagas y llegada al otro lado del mar. Probar también el recorrido individual táctil, incluido el aviso de victoria (EG-02). Adjuntar evidencia y distinguir bloqueos de retoques visuales.

## Hecho

- [x] **SH-01 · Diseño de Shushán.** Escribir `SHUSHAN.md`, de una o dos páginas, a partir de «Detrás de la máscara» del [guion](Guion.md): escena de Ester, objetivo de Bórem y Shlomi, tres zonas, enemigos, jefe y una mecánica propia ligada a las máscaras. Terminar con la lista de dibujos nuevos que hacen falta. Trato respetuoso de la historia de Ester. Hecho en [PR #7](https://github.com/gavainas/rabbis-in-time/pull/7): [SHUSHAN.md](SHUSHAN.md) define calles, puerta del rey y patio del palacio; guardias de Hamán, dobles enmascarados y Hamán con tres vidas; solo el verdadero proyecta sombra y agarrarlo lo desenmascara. Ester no pelea y el nivel termina antes de que entre a ver al rey. Lista de diez dibujos nuevos, con los provisorios por código para SH-02.
- [x] **PJ-02 · Dos maneras de pelear.** Bórem: tres golpes para bajar a un guardia, patada que despeja, poder corto que derriba. Shlomi: cuatro golpes, más rápido, más lejos y con un poder amplio que aturde. Valores en `kits` (`main.js`) y tabla en [Egipto-v06.md](Egipto-v06.md).
- [x] **EG-16 · Egipto más largo.** Tres oleadas en muelle y mercado, con un capitán en la última, y un faraón con escudo que obliga a pasar por las plagas. El recorrido automático pasó de unos 17 a unos 60 segundos de juego. El capitán usa el dibujo del guardia agrandado hasta que llegue el propio.
- [x] **EG-12 · Recorrido automático.** `node prueba-egipto.cjs` juega de punta a punta con teclas, en los dos personajes y en cooperativo, sin tocar el estado.
- [x] **EG-01 · Selector táctil.** Corregir la selección accidental descrita en [QA inicial](equipo/qa/EG-01.md). Tocar ayuda o fondo debe dejar el selector abierto. Verificar ambos botones, teclado y las dos tarjetas. Hecho en [PR #2](https://github.com/gavainas/rabbis-in-time/pull/2): el toque se compara con los límites de tarjetas y botones; el resto se ignora. Prueba táctil en `evidencia/2026-12-16/`.
- [x] **EG-02 · Mensajes táctiles.** Al pausar o perder, ofrecer una instrucción válida para pantalla táctil. Confirmar que el toque reanuda o reintenta y que Enter sigue funcionando. Hecho en [PR #3](https://github.com/gavainas/rabbis-in-time/pull/3): los mensajes siguen el último control usado. `prueba-eg02.cjs` cubre pausa, derrota y reintento con toque y teclado. El aviso de victoria táctil en una partida completa queda para EG-15.
- [x] **EG-03 · Frenada y apoyo.** Revisar carrera → freno → guardia de los dos protagonistas. Grabar a velocidad normal y media. El pie plantado debe mantenerse en el piso y la capa asentarse después del torso. Hecho en [PR #2](https://github.com/gavainas/rabbis-in-time/pull/2): al frenar tras 0,18 s de carrera, 100 ms de flexión con los dos pies apoyados (el cuadro de aterrizaje) antes de la guardia; la capa sigue levantada y se asienta después. Video y tiras en `evidencia/2026-12-19/`.
- [x] **EG-04 · Carrera a combo.** Al atacar durante una zancada, conservar la dirección y el apoyo. Comprobar que la animación y el daño coinciden al primer contacto, sin alterar el daño ni perder el primer golpe. Hecho en [PR #2](https://github.com/gavainas/rabbis-in-time/pull/2): en el piso, el primer puñetazo solo arrastra el impulso de la carrera durante 0,1 s y después planta la bota. El patinaje bajó de 0,56 a 0,07 (Bórem) y de 0,70 a 0,09 (Shlomi). El contacto sigue en el cuadro 6 y el daño del primer golpe no cambia. Los golpes 2 y 3 del combo siguen avanzando para no errarle al guardia empujado. Tira y mediciones en `evidencia/2026-12-20/`.
- [x] **EG-05 · Recuperación.** Revisar la salida de la patada y el aterrizaje. Probar mantener golpe, soltarlo y cambiar de dirección con ambos protagonistas. Evitar patinaje, saltos de postura y golpes duplicados. Hecho en [PR #5](https://github.com/gavainas/rabbis-in-time/pull/5). 21/12: en el piso, después del contacto o con la flecha hacia atrás, el héroe queda plantado; la patada ya no patina al salir y no hay retroceso mirando hacia adelante. No hay golpes duplicados (los dos impactos de la patada son a guardias distintos). 22/12: si la patada en el aire ya conectó, al tocar el piso pasa a la flexión de aterrizaje (105 ms, quieto) en lugar de apoyarse con la rodilla levantada. Tiras y scripts en `evidencia/2026-12-21/` y `evidencia/2026-12-22/`.
