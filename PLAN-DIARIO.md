# Rabbis in Time · Plan diario de Egipto

El objetivo es que cada cambio se pueda jugar, comparar y reproducir. La referencia es la demo ilustrada de Egipto v0.6.2. Se mantienen exactamente dos protagonistas jugables, Bórem y Shlomi, cooperativo local, perspectiva lateral con profundidad, estilo arcade dibujado, paleta y español rioplatense. Conservar la campaña anterior por separado.

## Estado por nivel

Consultá el [índice de niveles](NIVELES.md) junto con [la cola de tareas](PENDIENTES.md). Si tu entrega cambia una zona, incluí en el mismo PR la actualización de sus casillas y enlazá la evidencia. Marcá una función cuando se incorpore a la versión de referencia y una prueba cuando pase en esa versión. Si sigue en revisión, dejá la casilla abierta con su enlace. Anotá la fecha y la revisión comprobada.

## Relevo en hora de Montevideo

| Turno | Trabajo | Entrega |
|---|---|---|
| Claude · noche, alrededor de 01:39 según el PR inicial | Tomar el primer pendiente libre de PENDIENTES.md. Hacer una mejora acotada y probarla. | Rama y PR con identificador EG, pasos para probar y evidencia. |
| Codex · mañana, alrededor de 10:00 | Revisar la entrega nocturna y el último informe de pruebas. Reproducir errores, revisar el cambio y resolver una regresión o mejorar una prueba. | Revisión con resultado, corrección o prueba en una rama separada y versión exacta evaluada. |
| Agente de pruebas · tarde, alrededor de 17:00 | Jugar como usuario con controles reales y contrastar el cambio con la base. | Informe independiente con evidencia y hasta tres mejoras por prioridad. |

## Reglas de coordinación

- Actualizar la base antes de trabajar. Revisar PR abiertos y reservas antes de elegir un identificador. La lista de `main` define el orden. Si un PR sigue abierto, tratar su identificador como ocupado. Respetar la tarea en curso de otro agente.
- En ausencia de entrega nocturna, Codex avanza una prueba de regresión o una corrección distinta del primer pendiente libre. Si hay un bloqueo de acceso, documentar qué faltó y qué se verificó localmente.
- Trabajar en ramas separadas. Indicar en el título de cada PR el identificador EG, el área y el resultado. Los cambios de jugabilidad y arte quedan propuestos para revisión. Mantener el enlace privado estable hasta que se autorice actualizarlo.
- Priorizar bloqueos, regresiones y errores reproducibles antes de sumar contenido. Cuando se vacíe la lista, usar los hallazgos de pruebas para proponer el próximo cambio. Si no hay un problema reproducible, ampliar la cobertura y registrar el resultado.
- **Un solo trabajo y un solo sitio.** Claude, ChatGPT (Astra), Codex y cualquier otro asistente trabajan sobre este repositorio, y todo lo que se integra pasa por `main`. La demo online (https://gavainas.github.io/rabbis-in-time/) se publica sola desde `main` con `.github/workflows/publicar.yml`. No abrir otros sitios ni publicar copias en otro lado: para que un cambio se vea online, tiene que entrar a `main`.
- Al terminar, indicar rama, revisión probada, modificaciones, evidencia y próximo paso. Distinguir entre propuesto, probado, integrado y publicado. Evitar subir credenciales, datos de sesión, capturas del escritorio o archivos ajenos al juego.

## Prueba de cada entrega

1. Leer AGENTS.md, README.md, Manual.md y Guion.md. Confirmar que el checkout incluye el código ilustrado y los recursos de `arte/`. Si faltan, identificar qué versión está disponible y evitar aplicar cambios de la demo sobre la campaña antigua.
2. Con Node y Python disponibles, ejecutar `npm ci` y `python3 build.py`. Abrir `Leon.html` en navegador. Verificar el cambio con entradas reales. Para animaciones comparar a velocidad normal y lenta, con los pies y el rival visibles.
3. Probar un personaje por separado y luego cooperativo. Alternar Bórem y Shlomi, teclado y emulación táctil. Rotar el foco entre controles, combate, escenario y jefe. Probar el recorrido completo cuando se cambien progresión, cámaras o condiciones de victoria.
4. Para regresión de la campaña ejecutar `python3 check.py`, `node sweep.cjs` y `node verify.cjs` según LEEME.txt. Registrar las ocho victorias y las 14 comprobaciones por separado de la prueba de Egipto.

## Informe del agente de pruebas

Guardar un informe por revisión en `equipo/qa/` con fecha, versión o SHA, entorno, controles usados, cambio probado, resultado esperado, resultado observado, pasos, captura o video del juego, prioridad y criterio para cerrar. Si un fallo ya figura en la lista, actualizar su resultado en vez de duplicarlo. Las pruebas parciales se identifican como tales. Un error que impide avanzar es bloqueante. Un problema que altera la partida es de prioridad alta. Un detalle de presentación es de prioridad baja.
