# Dirección de producción · Rabbis in Time

Objetivo inmediato: que se entienda qué va a hacer cada rival antes de que golpee, que se vea el impacto y que el control vuelva a tiempo. Trabajamos sobre las 22 zonas de Leon.html, con Bórem y Shlomi en solitario y cooperativo. Conservá el estilo ilustrado de Egipto, la identidad judía del relato, el español rioplatense y los fondos aprobados.

## Inicio de sesión

1. Revisá la rama, el estado de Git, los últimos cambios, los PR abiertos si hay acceso y las reservas en [PENDIENTES.md](PENDIENTES.md). Esa es la única cola. Ubicá el primer trabajo de tu especialidad sin dependencias pendientes. Si Gabriel asignó uno, tiene prioridad.
2. Reservá la línea en el tablero compartido según sus reglas y verificá que nadie la tomó. Indicá agente, fecha, rama y archivos compartidos. Si solo tenés copia local, registralo como local y evitá duplicar encargos externos. Coordiná especialmente main.js, build.py y las hojas comunes.
3. Trabajá en una rama por entrega. Si algo ya existe, probalo y cerrá solo la diferencia. Un pedido general de avance admite varios trabajos sucesivos. Si falta acceso, dejá la causa y seguí con el próximo trabajo disponible.
4. Actualizá la línea con resultado, archivos, pruebas y enlace al cambio. Si queda parcial, anotá el paso exacto para retomarlo. Liberá las dependencias cumplidas. No marques algo integrado hasta que esté en la rama compartida y probado. Registrar una tarea no programa su ejecución.

## Decisiones de producto

- **Arte primero.** Cerrá la identidad y la pose maestra antes de generar acciones. Primer ciclo completo en el muelle con el Grandote. Primer jefe para el mismo proceso en Judea con Antíoco. Los dos pertenecen al juego actual. El trabajo de motor y pruebas puede avanzar mientras se produce el arte.
- **Una sola campaña.** El estado compartido de partida es main en bef230f. HERR-01 a HERR-03 incluyen soga, lentes y pañuelo, contenido inicial en Egipto y Shushán, controles B/N, K/L y Objeto táctil. Consultá siempre [HERRAMIENTAS.md](HERRAMIENTAS.md) vigente.
- **Diferencias de ramas.** La revisión local gameplay/visor-nilo (993f20e y a0b5e49) exploró siete herramientas, 15 casetes, placas, reflejo y máscara compartida. Esos commits pueden faltar en otro entorno. Revisá los parches disponibles, no reemplaces main.js ni herramientas.js en bloque. Mantené guardado, controles y reservas de HERR-04 y EG-14. No anuncies como disponible en main lo que solo probaste en una rama.
- **Jefes.** Mantené las soluciones actuales y hacé opcionales los contraataques con herramientas. Cada fase necesita aviso, oportunidad de respuesta, reacción y recuperación. Priorizá silueta y tiempo de reacción sobre efectos. Los secretos no deben bloquear la campaña.
- **Continuidad.** Una transición debe enlazar el escenario de salida con la primera posición jugable del siguiente. Siempre ofrecer salto, alternativa estática y retorno del control a ambos jugadores. Preservá el juego sin conexión.

## Proveedores predeterminados

El agente gestiona referencias, preparación, cotización, generación autorizada, selección, integración y pruebas. No le pidas al usuario que abra otra aplicación o repita la elección de proveedor. Si el conector no está disponible, registrá el bloqueo, prepará el encargo reproducible y avanzá en integración o pruebas.

### Layer AI · arte del juego

Consultá las instrucciones del conector y buscá los conjuntos existentes con prefijo «Rabbis in Time ·». Inventario inicial: Bórem (5), Shlomi (4), Guardias y faraón (4), ART-02 · Enemigos y jefes (6), Escenarios (5). Verificá el contenido actual. Reutilizá el concepto correspondiente de ART-02 y la referencia de escala de Egipto. No regeneres los 22 fondos ni reinventes personajes ya definidos.

- Entregá pose maestra de cuerpo entero, perfil de combate, paleta, proporciones, accesorios y arma separados cuando lo necesite el motor. Compará el tamaño al lado de un protagonista sobre el escenario real.
- Pedí una acción por lote. Usá el lector de sprites del personaje como contrato de dimensiones, orden, pivote de pies y mano. Prepará PNG con transparencia real, márgenes para armas y sin texto ni sombra pintada de suelo. Verificá alfa, contornos, orientación, pies, tamaño y continuidad antes de empaquetar. Conservá los originales y registrá los derivados.
- Referencia flexible para presupuestar 60 cuadros por personaje: espera 6, caminar 8, correr 6, anticipación 4, ataque 6, segundo ataque 6, impacto 4, caída 5, levantarse 5, aturdimiento 4, derrota 6. Adaptá al personaje y a la duración real. No encargues acciones que el juego no usa.
- Encargo inicial del Grandote: guardia egipcio pesado de 1,3 veces la escala del guardia común, mazo legible a tamaño de juego, postura baja y peso hacia adelante. Primero espera, luego levantar el mazo, caída del mazo y agotamiento. El suelo marcado lo dibuja el motor. Comprobá la coincidencia entre contacto y daño antes de replicar el proceso.

### Higgsfield · cinematografía

Prepará guion gráfico con Guion.md, encuadre 16:9, referencias aprobadas, primer y último cuadro, duración, punto de corte y alternativa fija. Probá un plano corto antes de encadenar tomas. Separá música, voces y efectos. No incrustes controles ni subtítulos en la imagen. Conservá diálogos localizables. Validá continuidad de rostro, traje, manos y dirección. Si una toma falla, corregí solo esa toma.

### Presupuesto y trazabilidad

Consultá [PRESUPUESTO.md en main](https://github.com/gavainas/rabbis-in-time/blob/main/PRESUPUESTO.md) al inicio. Gabriel autorizó la producción dentro de los límites allí registrados. No hace falta repetir la autorización para cada recurso. El procedimiento de reserva previa y conciliación es obligatorio para todos los agentes. Vinculá cada movimiento al ID del tablero. Los saldos y límites vigentes se mantienen exclusivamente en ese registro.

Consultá saldo disponible y cotización de la configuración real antes de generar. Separá las CU de Layer y los créditos de Higgsfield. Contá variantes, reintentos, recorte y exportación cuando tengan costo. Respetá cualquier presupuesto vigente y contabilizá consumos simultáneos. La preferencia de proveedor no autoriza compras, recargas, entrenamiento pago, gasto ilimitado ni publicación. Si falta autorización de gasto, agrupá el costo por lote y avanzá mientras tanto con lo que no consume créditos. No publiques saldos personales, tokens ni enlaces firmados.

## Cierre verificable

- **Arte:** original y exportación ubicables, referencia y procedencia, captura de escala y secuencia en juego. Para una pose o guion previo a la integración, alcanza su comparación con el escenario y especificar la tarea que lo integra.
- **Código:** instalar con npm ci, compilar con python3 build.py y ejecutar las pruebas de la ficha. Para cambios comunes seguir AGENTS.md. Comprobar teclado, táctil cuando corresponda, J1/J2, pausa, reintento y continuar. Práctica no debe modificar el progreso.
- **Escenas:** registrar duración, tamaño y comparación antes/después. Verificar salto, entrada sin conexión, audio sin duplicar y ausencia de golpes durante la escena.
- **Entrega:** dejar evidencia en evidencia/<fecha>/<ID>/ y notas en equipo/qa/<ID>.md cuando corresponda. Anotar qué se probó con estados preparados, qué se recorrió con controles y qué falta probar con personas.

Formato mínimo de traspaso: ID · responsable · rama/commit · estado · archivos · referencia/modelo y parámetros reproducibles · evidencia y pruebas · bloqueo · próxima acción. No hacen falta credenciales.
