# León de Judá · Las cuatro últimas épocas · v0.10

Cada enlace abre el selector en la época indicada. Usá las flechas para elegir a Bórem o Shlomi y Enter o 2 para empezar. En pantalla táctil tocá un retrato y el modo. La tecla 5 y la banda superior recorren las siete épocas. Al despejar cada zona avanzá hacia la derecha. Si caés, Enter reintenta la zona.

![Doce escenarios de las cuatro épocas](evidencia/epocas/recorrido.jpg)

## [Roma](https://rabbis-nilo-leon.batistutu.chatgpt.site/#roma)

Después de Antíoco, atravesá la Vía Apia y los arcos hasta llegar a la arena. El Prefecto señala tres columnas sucesivas y cae en la posición que marcó. Salí por los costados y aprovechá la pausa tras la tercera marca.

## [Jerusalén medieval](https://rabbis-nilo-leon.batistutu.chatgpt.site/#jerusalen)

De la muralla al taller y la torre del reloj. El Relojero salta al lugar en que estabas. Salí del rectángulo y volvé al aterrizar. Podés esquivarlo en profundidad.

## [Presente alterado](https://rabbis-nilo-leon.batistutu.chatgpt.site/#presente)

Montevideo, la terminal y el andén 04. La Inspectora recuerda el último tipo de ataque de ambos jugadores. Alterná puño, patada y poder. Dejar terminar el combo también permite cambiar de golpe.

## [La Grieta](https://rabbis-nilo-leon.batistutu.chatgpt.site/#grieta)

Los recuerdos, la vitrina y el lado B. El Coleccionista cambia al perder cada tercio de vida. Esquivá la sombra, después las columnas y por último el salto. Derrotá también a su escolta para ver el cierre de Dani y Flash adaptado de «Otra vuelta».

## Estado y pruebas

Las cuatro épocas suman 12 zonas con dos oleadas cada una. Los fondos ya tienen [ilustraciones propias](evidencia/epocas/fondos.jpg). Las figuras de los enemigos y jefes usan paletas derivadas de los guardias existentes. Quedan pendientes los dibujos propios, las escenas completas de los capítulos 7 a 11 y los desafíos temáticos de la segunda etapa.

Con la demo compilada, Playwright y Chromium disponibles, ejecutar:

- `CAPTURAS=1 node prueba-shushan.cjs` recorre desde el final del mar hasta el epílogo en ambos modos. Acelera el combate y coloca a los jugadores cerca de cada salida. Guarda capturas en /tmp.
- `node prueba-epocas.cjs` verifica los cuatro enlaces y fuerza estados controlados para comprobar las tres marcas, el salto hacia una posición fija, el bloqueo de la Inspectora y las fases del Coleccionista.

La batería de la campaña original se detalla en [PUBLICACION.md](PUBLICACION.md).
