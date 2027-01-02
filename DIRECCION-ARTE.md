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
| Presentaciones de jefes | Siete carátulas en borrador en 3bf0bec. Falta conciliarlas con los jefes de main. | Siete entradas breves. Mostrar el gesto que anticipa el ataque. Respetar el secreto de Hamán, el salto directo, práctica y el modo Solo jefes. |
| PJ-01, ART-02 y ART-04 | Revisar reservas del proyecto antes de producir. Las poses genéricas y los dibujos de paso siguen abiertos | Controlar juntos silueta, puño, apoyo, armas, capas y reacciones en movimiento |
| ART-03 | Verificar primero la pieza exacta en las otras ramas | Carros, farol, mensajeros, vasijas y engranajes. Comparar sobre sus fondos en juego |
| Revisión transversal | Pendiente del lote completo | Capturas, pruebas en teléfono físico, variantes de movimiento y recorridos de campaña. Ningún visto bueno por separado. |

### Cómo revisar los viajes

La tecla 8 o Historia abre la galería desde el selector. Incluye el prólogo, que es opcional, y el desenlace. Las flechas retroceden y avanzan. Enter avanza y Escape sale. En pantalla táctil se toca el borde izquierdo para volver, el centro para avanzar y Salir para cerrar. La galería espera al lector. En campaña el cruce del mar usa PROG-03. El pandero sigue en Historia y los otros cinco cruces duran 6,4 segundos cada uno, con pausa y salto. La foto final precede al diálogo de los hermanos. Los dibujos son viñetas fijas con efectos ambientales, fundidos y carretes animados, sin voces grabadas.

Verificado el 28/12/2026 sobre la base 2d6132b. Tras npm ci, ejecutar python3 build.py y python3 preparar-web.py /tmp/lb-web. Probar node prueba-viajes.cjs con Leon.html y luego node prueba-viajes.cjs /tmp/lb-web con el paquete. PROOF=evidencia/tr01 guarda las capturas con movimiento reducido. Comprobar además node prueba-interfaz.cjs /tmp/lb-web y node prueba-shushan.cjs. Esta última prueba acelera la campaña con estados preparados desde el cruce del mar y desde Shushán. No equivale a jugar manualmente todo Egipto. Comprobaciones independientes de la campaña original con python3 check.py, node sweep.cjs y node verify.cjs.

## Relevo del 29/12 · PR 38 en borrador

Arte y código del 28 conservados en 3bf0bec sobre a8cceea. No publicar. La historia de Flash y Dani se conserva como ensayo de esta rama. [HISTORIA.md en main](https://github.com/gavainas/rabbis-in-time/blob/main/HISTORIA.md) indica que el relato está en definición. Quedan en pausa las nuevas escenas y voces.

- TR-01 · [Entradas](evidencia/tr01/duelos/entradas.jpg) y [regreso al combate](evidencia/tr01/duelos/combate.jpg). Primeros planos de la negativa, máscara, escudo, lanza, aguja, sello y garra. La entrada detiene el combate, permite pausa y salto, y dura 3,8 s. Se retiraron los pies y textos que asomaban detrás. Las carátulas no sustituyen poses de ataque.
- [Comparación individual y cooperativa](evidencia/tr01/duelos/modos.jpg). Egipto, luz en el mar. Shushán, reflejos. Judea, luces. Roma, papel de las gradas. Jerusalén, pulsos. Montevideo, lluvia y piso mojado. La Grieta, cinta. Los reflejos de protagonistas todavía requieren revisar giros y caídas.
- HERR-01 · [Soga, lentes, pañuelo, viga y humo](evidencia/tr01/duelos/inicio-herramientas1.jpg), [puerta](evidencia/tr01/duelos/uso-herramientas1.jpg) y [ajuste táctil](evidencia/tr01/duelos/tactil.jpg). Se comprobaron en #herramientas de esta rama. Quedan pendientes las poses de uso y probar el contenido posterior de main en cada escenario.
- Chromium sobre el paquete generado con python3 build.py y python3 preparar-web.py /tmp/lb28. Correr node prueba-duelos.cjs /tmp/lb28 y node prueba-ambiente.cjs /tmp/lb28 con PROOF apuntando a una carpeta existente. También pasaron viajes, interfaz, palacio y EG-02. La simulación desde el mar terminó en ambos modos. Egipto se probó con teclas y reloj acelerado sin render continuo, semilla 1, ambos protagonistas y dúo. La versión original dio ocho victorias en sweep y verify sin falsos. No se comprobó en teléfono físico. El 29 se recompiló y se repitió la galería web.
- Siguiente paso técnico en copia aislada. Contra ebdf7a8, git merge-tree detectó conflictos en AGENTS.md, PENDIENTES.md, main.js y prueba-shushan.cjs. Preservar las reglas y reservas actuales, comparar la secuencia de zonas, revisar herramientas y repetir QA-01 antes de considerar la integración. No llevar la historia experimental a producción. PJ-01, ART-02/03/04 y ART-09 siguen sujetos a reservas. Falta comprobar siluetas, anticipaciones y reacciones propias a velocidad normal y lenta.

## TR-01 · 30/12 · Sprint parcial

Base 960b3ad incorporada al sprint. Las ocho peleas se ubican por inicio de capítulo para mantener siete presentaciones. Se conserva PROG-03 al salir del mar. La prueba de campaña avanza también en el viaje de la zona 18.

Compilación y preparación web correctas. En Chromium pasaron prueba-duelos, prueba-viajes, prueba-interfaz y prueba-shushan hasta el final en ambos modos. [Entradas y combate en práctica](evidencia/tr01/duelos/relevo30.jpg). Falta revisar en teléfono, completar poses y objetos según reservas y resolver la narrativa en pausa.

## TR-01 · Índice de épocas · 31/12

La entrada de cada jefe muestra las siete viñetas del selector. Tamaño, flecha y color distinguen el capítulo sin atribuir victorias en práctica. El índice acompaña el fundido y queda fijo con movimiento reducido. Se subió la letra de 22 a 24 px tras la primera comparación. [Capturas de Chromium en 1J y 2J](evidencia/tr01/duelos/indice.jpg).

Compilación, entradas y galería verificadas. Sin arte generado ni cambios de guion. Pendientes teléfono físico, poses y objetos reservados. Antes de integrar, resolver con Claude los conflictos de herramientas.js y main.js contra b8a9074 y repetir pruebas de controles. MG-01 sigue reservado.
prueba-shushan.cjs completó la simulación desde el mar hasta el final en ambos modos.

## TR-01 · Selector del 2 de enero

Se incorporó 5f772c4 al sprint en copia aislada. Historia tiene un botón propio a la izquierda de Recuerdos. El panel de recuerdos consume el teclado antes de los atajos del selector. Se conservan los mandos y los desafíos de Claude.

[Selector, entrada y combate en 1J y 2J](evidencia/tr01/duelos/selector02.jpg). En Chromium pasaron prueba-viajes (centros, extremos laterales, M, 8, Escape y guardado), prueba-interfaz, prueba-duelos y prueba-shushan. La simulación desde el mar omite los desafíos opcionales y no valida su balance. Quedan teléfono físico, pruebas específicas de minijuegos, poses y objetos reservados. Guion experimental sin publicar.
