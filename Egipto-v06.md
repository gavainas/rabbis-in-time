# León de Judá · Egipto v0.6

Abrí Leon.html en el navegador o extraelo primero de Jugar-Leon.zip. Es una demo acumulativa. Rabbis.html conserva la campaña anterior.

Elegí a Bórem o Shlomi con las flechas. Enter inicia en solitario y 2 suma al otro rabino en el mismo teclado. En celulares, tocá un retrato y después Jugar solo. El segundo jugador necesita teclado.

| Acción | J1 | J2 |
|---|---|---|
| Mover | Flechas | WASD |
| Combo | Z | F |
| Salto | X | G |
| Agarrar y volver a pulsar para lanzar a cámara | C | H |
| Poder | V | J |

Esc pausa, R vuelve al selector y Enter tras perder reinicia la zona. Para esquivar, pulsá dos veces una dirección horizontal.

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

### Visor temporal en León de Judá

En el mercado, pulsá B o tocá VISOR. Buscá la grieta bajo la flecha y parate dentro del óvalo, al fondo. Volvé a pulsar B o tocá DETONAR. El casete suma 1000 puntos y llena el poder de los jugadores en pie. Es opcional y no afecta a los carros. En el patio de Hamán, el visor marca al verdadero con un círculo y una flecha. Ambos jugadores comparten el visor. Fuera del círculo, B lo apaga.
