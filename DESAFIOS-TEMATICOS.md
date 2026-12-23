# León de Judá · Desafíos temáticos
Borrador para diseño de niveles. Las escenas de juego son invenciones inspiradas en los relatos y las costumbres.

Cada época propone una acción que cambia cómo se avanza. Primero se descubre una pista sin peligro, luego se usa y al final vuelve con una variación. Quien llega sin conocer la festividad puede deducir todo jugando. Reservar las preguntas para secretos opcionales con respuestas visibles en la escena.

## Purim · ¿A quién le entregás el mensaje?
En «Detrás de la máscara», Ester pide reunir a la comunidad. En la plaza, un mensajero cruza frente a un farol y su sombra recorre la pared. Un doble ilusorio pasa después y la pared queda vacía. El jugador recibe un mensaje para Mordejai y encuentra tres mensajeros enmascarados en la penumbra.

Al accionar el farol con el botón de agarre, la luz barre la pared. Solo el mensajero real proyecta sombra. Acercarse y pulsar de nuevo para entregar. Un doble se disuelve y deja caer la carta sin quitar vida. Tras dos errores, el mensajero dice «Mirá la pared cuando pasa la luz». El acierto reúne a las familias y abre el camino al palacio. En el combate final, Hamán cambia de máscara con sus dobles y vuelve a funcionar la misma pista de la campaña 3D.

**Jugable desde el 23/12 (PU-01)** en las Calles de Shushán, después de las tres oleadas. Farol a la izquierda: C lo prende y la luz barre la pared. Solo el mensajero real proyecta sombra, con la carta en la mano. C junto a un mensajero entrega la carta: el real abre el camino (+1500); un doble se disuelve sin quitar vida, y tras dos errores aparece la pista. Dibujo provisorio por código. [Prueba](evidencia/2026-12-23/mensaje.cjs) · [capturas](evidencia/2026-12-23/PU-01-mensaje.jpg). En el patio, Hamán se esconde entre dobles idénticos y solo su sombra lo delata (PU-02).

Primer prototipo con tres figuras, un farol y una carta. La luz queda encendida para jugar solo. En pareja uno puede iluminar y el otro entregar. Comprobar que dos pulsaciones simultáneas entregan una sola carta, que se distingue la sombra sin depender del color y que se puede reintentar sin reiniciar.

## Pésaj · La salida apurada
En el mercado de Egipto, una familia está por partir con la masa sin leudar. Hay tres carros trabados en un callejón. Tirar del carro angosto hacia un hueco lateral libera el giro del carro grande y permite sacar el de la familia. Marcas de ruedas muestran los recorridos. Un gesto permite deshacer el último movimiento. Al salir, la familia acompaña al grupo y señala un atajo hacia el mar.

**Jugable desde el 23/12 (PE-01)** en El mercado, después de las oleadas. Tres carros trabados: el de la familia (con la masa sin leudar), uno grande y uno angosto, más dos cajones fijos. C junto a un carro lo empuja una casilla, alejándolo de quien empuja (si no puede, tira hacia el otro lado). Las marcas de ruedas muestran el recorrido de cada uno. El poste con la flecha curva deshace el último movimiento. Solución: el angosto al hueco, el grande abajo y la familia hacia la derecha. Tras ocho movimientos aparece la pista. Al salir, la familia suma 1500 y señala un atajo hacia el palacio. Los carros son dibujo provisorio por código en `carros.js`; el fondo del mercado es el definitivo. [Prueba](evidencia/2026-12-23/carros.cjs) · [capturas](evidencia/2026-12-23/PE-01-carros.jpg).

Como secreto opcional en una escena contemporánea del Séder, buscar el afikomán siguiendo pistas de los chicos. Separar esta costumbre del relato de la salida de Egipto.

## Janucá · El sello
En un depósito de Judea se ve la impresión de un sello en arcilla. Girar las vasijas para examinar el cierre y encontrar la que conserva intacto el mismo sello. La forma y la continuidad de la marca permiten distinguirla aun sin color. Llevarla a destino abre una escena sobre el aceite. No usar objetos rituales como armas.

**Jugable desde el 23/12 (JA-01)** en La Ventana, después de las oleadas. En la pared está la impresión del sello. Hay cuatro vasijas en un orden al azar: una con el sello intacto, una con la misma marca cortada, una con otra forma y una con otro número de puntos. C junto a una vasija muestra el cierre de cerca; otro C la levanta. Llevarla a la lámpara junto a la ventana: la correcta la enciende (+1500) y abre el camino; una equivocada vuelve a su lugar sin quitar vida, y tras dos errores aparece la pista. Si cae quien la lleva, la vasija vuelve. Las vasijas no son armas. Dibujo provisorio por código en `sello.js`. [Prueba](evidencia/2026-12-23/sello.cjs) · [capturas](evidencia/2026-12-23/JA-01-sello.jpg).

## Jerusalén medieval · El reloj del barrio
Retomar el reloj de la campaña 3D. Cada rueda mueve también la siguiente. Observar los engranajes y sincronizar las agujas para abrir el paso antes del encuentro con el Relojero. Permitir reiniciar el mecanismo sin perder progreso.

**Jugable desde el 23/12 (JE-01)** en El Taller, después de las oleadas. Tres ruedas en la pared, en una posición inicial al azar. C junto a una rueda la gira un cuarto de vuelta y también gira la de su derecha (las flechas lo muestran). Hay que dejar las tres agujas arriba: la clave es empezar por la izquierda, que después ya no se mueve. La palanca de la izquierda devuelve el mecanismo al inicio sin penalidad, y tras nueve giros aparece la pista. Resolverlo suma 1500 y abre el paso a la torre del Relojero. Dibujo provisorio por código en `reloj.js`. [Prueba](evidencia/2026-12-23/reloj.cjs) · [capturas](evidencia/2026-12-23/JE-01-reloj.jpg).
