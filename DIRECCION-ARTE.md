# Dirección de arte · El lado B

## Mínimo de entrega

Cada captura jugable debe poder usarse como imagen promocional del juego, incluso en cooperativo con avisos activos. Revisar a tamaño real y en miniatura. Si algo parece provisorio o desentona, volver a dibujarlo y probarlo en contexto. Una prueba técnica por sí sola no acredita calidad visual. El usuario revisa el conjunto en una sola entrega. Mantener el lote en borrador hasta entonces.

## Identidad

- Mantener la perspectiva lateral con profundidad, la tinta ciruela, los brillos cálidos sobre las aristas, los pliegues de tela y las sombras dibujadas de Egipto. Comparar siempre con Bórem y Shlomi en Leon.html.
- Bórem conserva la silueta ancha, la barba cobriza, el sombrero, el rojo y los puños. Shlomi, el pelo oscuro, la kipá, el turquesa y el bastón. Los dos son los únicos jugables.
- Usar el casete familiar, sus dos carretes y los dos golpes de Raquel como motivo de los viajes. Repetir el gesto de dejarle lugar al otro. Cuidar la historia judía y distinguir los recuerdos familiares ficticios del relato histórico.
- Cada época necesita una silueta reconocible incluso sin rótulo. En el cruce del mar manda la luz de la orilla. En Shushán, el reflejo en el piso. En Judea, una ventana. En Roma, la escala de las gradas. En Jerusalén, un segundo suspendido. En Montevideo, los reflejos del ómnibus en el asfalto mojado. En La Grieta, la cinta suelta.

## Control antes de la única revisión

1. Revisar identidad, manos, ojos, tocados, proporciones, armas y perspectiva. Descartar letras generadas, remiendos y recortes accidentales.
2. Comprobar pies, centro de peso, anticipación, impacto, recuperación y arrastre de la ropa a velocidad normal y lenta. Verificar sombras y reflejos en movimiento.
3. Comparar en juego individual y cooperativo. Deben leerse las amenazas y el suelo, incluso delante del fondo más cargado. Revisar también pantalla chica, controles táctiles, contraste y movimiento reducido.
4. Incluir evidencia del juego, estado por zona y limitaciones. Registrar y repetir las pruebas de cada corrección. Dejar abiertos los faltantes. Los bocetos, conceptos y recolores no cuentan como arte final.
5. Antes de editar, revisar ramas, reservas, PR y cambios en main. No duplicar producción. No publicar el lote ni darlo por aprobado sin la revisión conjunta.

## Relevo del sprint · 28 de diciembre de 2026

Trabajar sobre `arte/TR-01-lado-b`. Verificar antes si otro agente tomó una pieza. Conservar un solo PR en borrador para el conjunto. No fusionar ni desplegar hasta la aprobación global.

| Bloque | Estado del lote | Qué comprobar |
|---|---|---|
| TR-01 · El lado B | Ocho ilustraciones originales en cuatro láminas WebP para esta rama, 3 MiB en total. Integración dc98228 | [Apertura](evidencia/tr01/0.jpg), [pandero](evidencia/tr01/1.jpg), [máscara](evidencia/tr01/2.jpg), [silla](evidencia/tr01/3.jpg), [Roma](evidencia/tr01/4.jpg), [reloj](evidencia/tr01/5.jpg), [ómnibus](evidencia/tr01/6.jpg), [epílogo](evidencia/tr01/7.jpg) |
| Presentaciones de jefes | Pendiente de producción | Siete entradas breves. Mostrar el gesto que anticipa el ataque. Respetar el secreto de Hamán, el salto directo, práctica y el modo Solo jefes. |
| PJ-01, ART-02 y ART-04 | Revisar reservas del proyecto antes de producir. Las poses genéricas y los dibujos de paso siguen abiertos | Controlar juntos silueta, puño, apoyo, armas, capas y reacciones en movimiento |
| ART-03 | Verificar primero la pieza exacta en las otras ramas | Carros, farol, mensajeros, vasijas y engranajes. Comparar sobre sus fondos en juego |
| Revisión transversal | Pendiente del lote completo | Capturas, pruebas en teléfono físico, variantes de movimiento y recorridos de campaña. Ningún visto bueno por separado. |

### Cómo revisar los viajes

La tecla 8 o Historia abre la galería desde el selector. Incluye el prólogo, que es opcional, y el desenlace. Las flechas retroceden y avanzan. Enter avanza y Escape sale. En pantalla táctil se toca el borde izquierdo para volver, el centro para avanzar y Salir para cerrar. La galería espera al lector. En campaña los seis cruces duran 6,4 segundos cada uno, con pausa y salto. La foto final precede al diálogo de los hermanos. Los dibujos son viñetas fijas con efectos ambientales, fundidos y carretes animados, sin voces grabadas.

Verificado el 28/12/2026 sobre la base 2d6132b. Tras npm ci, ejecutar python3 build.py y python3 preparar-web.py /tmp/lb-web. Probar node prueba-viajes.cjs con Leon.html y luego node prueba-viajes.cjs /tmp/lb-web con el paquete. PROOF=evidencia/tr01 guarda las capturas con movimiento reducido. Comprobar además node prueba-interfaz.cjs /tmp/lb-web y node prueba-shushan.cjs. Esta última prueba acelera la campaña con estados preparados desde el cruce del mar y desde Shushán. No equivale a jugar manualmente todo Egipto. Comprobaciones independientes de la campaña original con python3 check.py, node sweep.cjs y node verify.cjs.
