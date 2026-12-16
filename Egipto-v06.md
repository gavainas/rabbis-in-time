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
