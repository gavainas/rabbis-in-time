# León de Judá · Egipto v0.6

Abrí Leon.html en el navegador o extraelo primero de Jugar-Leon.zip. Es una demo acumulativa. Rabbis.html conserva la campaña anterior.

Elegí a Bórem o Shlomi con las flechas. Enter inicia en solitario y 2 suma al otro rabino en el mismo teclado. En celulares, tocá un retrato y después Jugar solo. El segundo jugador necesita teclado.

| Acción | J1 solo | J1 de a dos | J2 |
|---|---|---|---|
| Mover | Flechas | Flechas | WASD |
| Combo | Z | Z | F |
| Salto | X | X | G |
| Agarrar y volver a pulsar para lanzar a cámara | C | C | H |
| Poder | A | V | J |
| Usar objeto | S | B | K |
| Cambiar objeto | D | N | L |

Jugando solo, J1 usa flechas y seis botones (Gabriel, 30/12): A, S y D quedan cerca de Z, X y C. De a dos, A, S y D mueven a J2, así que J1 sigue con V, B y N. V, B y N también andan jugando solo.

### Joystick

Sirven los de PS4, PS5, Xbox y los genéricos por USB o Bluetooth, sin instalar nada (Chrome, Edge o Firefox). El primer joystick es J1 y el segundo J2; se puede mezclar con el teclado.

| Acción | PlayStation | Xbox |
|---|---|---|
| Mover | Palanca izquierda o cruz | Palanca izquierda o cruz |
| Golpe | □ | X |
| Salto | ✕ | A |
| Agarrar y lanzar | ○ | B |
| Poder | △ | Y |
| Usar objeto | R1 | RB |
| Cambiar objeto | L1 | LB |
| Pausa / seguir | Options | Start |
| Volver al menú (en la pausa o al perder) | Share | Back |

En el selector, ✕ arranca solo y ✕ del segundo joystick arranca de a dos. En la pausa, al perder y en las transiciones, ✕ confirma como Enter. Si te conectás con un joystick, la barra de ayuda muestra los botones.

### Desafíos de la campaña

Siete zonas terminan con un desafío corto, cuando ya no quedan guardias: las vasijas del muelle, el carro del mercado, el anillo en la Puerta del Rey, las luces de La Ventana, la estatua de la Vía Apia, el péndulo del Taller y el piso de Los Recuerdos. Son opcionales: en la pantalla de instrucciones, **golpe** (Z, F o □) lo empieza y **salto** (X, G o ✕) lo saltea sin premio. Abajo prende o apaga el reloj. Fallar nunca hace perder el nivel y el humo no lastima mientras dura. Si lo lográs, suma puntos y llena el poder. Cada desafío se puede practicar suelto desde su enlace (README).

Enter o Esc pausan, y Enter sigue; R vuelve al selector y Enter tras perder reinicia la zona. Para esquivar, pulsá dos veces una dirección horizontal.

- **v0.3** Los guardias se turnan para atacar. Prestá atención al signo de admiración.
- **v0.4** Tras despejar el muelle, avanzá a la derecha. Las vasijas del mercado esconden comida y energía.
- **v0.5** Bórem tiene más fuerza y Shlomi más alcance. Golpeá al mismo guardia con los dos personajes en menos de 0,85 segundos para sumar una bonificación.
- **v0.6** Lanzá tres guardias a cámara en el palacio, esquivá las franjas de peligro y cruzá el mar hacia la derecha.

## Arte y pruebas

Los dibujos nuevos de Shlomi, el faraón, la vasija, el mercado, el palacio y el mar se generaron para esta demo tomando como referencia los personajes y el muelle del proyecto. Los atlas están en arte/ y sus coordenadas en egipto.js. El lanzamiento de Shlomi se puede revisar en Lanzamiento-v06.gif.

Para reconstruir los dos HTML, ejecutá npm ci y python3 build.py. Para actualizar el paquete sin conexión, ejecutá zip Jugar-Leon.zip Leon.html.

## v0.6.1 · Animación del combo

El primer golpe de Bórem usa la secuencia de golpe.png y el segundo, cruzado.png. Shlomi prepara y recoge el bastón con pulso.png. Las patadas usan remate.png y rodilla.png. Las cuatro hojas nuevas se generaron a partir de los dibujos originales de esta demo. Los tiempos de contacto y las coordenadas del pie de apoyo están en combo.js. Para revisar el resultado, Combo-v061.mp4 muestra dos repeticiones a velocidad de juego y una ampliación a un tercio de velocidad.

## v0.6.2 · Carrera, salto y reacciones

Las hojas carrera.png, agil.png y reaccion.png se generaron a partir de los diseños de esta demo. movimiento.js combina las nuevas poses con las zancadas anteriores según el desplazamiento. La velocidad vertical controla el despegue, la postura en el aire y el descenso. Las capas siguen la animación dibujada durante la carrera y el salto. En guardia y en los ataques de pie, el forro sigue oscilando al frenar.

Movimiento-v062.mp4 muestra la partida cooperativa a velocidad normal y después ampliada a media velocidad. Para repetirla, seleccioná dos jugadores, avanzá con flecha derecha y D, saltá con X y G, soltá las direcciones antes de aterrizar, mantené Z y F y terminá con V y J.

## v0.7 · Dos maneras de pelear y oleadas

| | Bórem antes | Bórem ahora | Shlomi antes | Shlomi ahora |
|---|---|---|---|---|
| Velocidad | 4 | 3,9 | 5 | 5,4 |
| Daño del combo | 18 / 18 / 32 | 20 / 20 / 34 | 15 / 15 / 29 | 15 / 15 / 28 |
| Golpes para bajar a un guardia | 4 | 3 | 4 | 4 |
| Duración de cada golpe | 100 % | 108 % | 100 % | 86 % |
| Empuje de la patada | 1,55 | 2,1 | 1,55 | 1,25 |
| Alcance extra, puño / patada | 0 / 0 | 0 / 0 | 0,72 / 0 | 0,72 / 0,35 |
| Poder, daño y alcance | 60 / 3,9 | 90 / 3 | 72 / 3,72 | 45 / 4,7 y aturde 1,9 s |

- **Oleadas:** muelle y mercado tienen tres. En la última llega un capitán: no se puede agarrar y los puños no le cortan el golpe. Usá la patada, el poder o la esquiva.
- **Faraón:** un escudo lo protege. Cae después de una plaga, después de dos y después de tres. Recién ahí sirve lanzarle un guardia.
- **Prueba:** `node prueba-egipto.cjs [borem|shlomi|coop|todos] [semillas]`. `CHROMIUM` permite indicar el navegador.
