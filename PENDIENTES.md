# Pendientes

Lista compartida entre la tarea nocturna de Claude y el trabajo diurno (a mano o con otros asistentes).

## Cómo se usa

- **Antes de tocar algo**, marcalo en `main` con `[en curso: nombre]`, por ejemplo `- [en curso: Astra] Apoyo de pies…`. La tarea nocturna nunca toma una tarea marcada así.
- La tarea nocturna toma la **primera** línea `- [ ]` sin marca, de arriba hacia abajo. Para cambiar prioridades, reordená la lista.
- Al terminar, la tarea pasa a `- [x]` con el enlace al PR y una nota breve. Si queda a medias, sigue en `- [ ]` con una nota `Avance:` al final.
- Podés agregar, borrar o reescribir tareas cuando quieras. Cuanto más concreta sea la tarea, mejor sale.

## Demo de Egipto · León de Judá

Leé [el plan diario](PLAN-DIARIO.md) antes de elegir. La demo ilustrada se genera como `Leon.html` y tiene dos protagonistas, Bórem y Shlomi. La campaña de cuatro jugadores de `Rabbis.html` se conserva aparte. Respetá el dibujo, las proporciones y la paleta aprobados. Cada identificador corresponde a un cambio comprobable.

- [ ] **EG-02 · Mensajes táctiles.** Al pausar o perder, ofrecer una instrucción válida para pantalla táctil. Confirmar que el toque reanuda o reintenta y que Enter sigue funcionando.
- [ ] **EG-03 · Frenada y apoyo.** Revisar carrera → freno → guardia de los dos protagonistas. Grabar a velocidad normal y media. El pie plantado debe mantenerse en el piso y la capa asentarse después del torso.
- [ ] **EG-04 · Carrera a combo.** Al atacar durante una zancada, conservar la dirección y el apoyo. Comprobar que la animación y el daño coinciden al primer contacto, sin alterar el daño ni perder el primer golpe.
- [ ] **EG-05 · Recuperación.** Revisar la salida de la patada y el aterrizaje. Probar mantener golpe, soltarlo y cambiar de dirección con ambos protagonistas. Evitar patinaje, saltos de postura y golpes duplicados.
- [ ] **EG-06 · Guardias.** Verificar aviso, ataque, retroceso y caída en tres profundidades. El guardia debe poder golpear a un jugador quieto y fallar ante una esquiva a tiempo. Conservar oportunidad de reacción cuando aparecen varios.
- [ ] **EG-07 · Lanzamiento.** Revisar agarre, segundo toque y vuelo a cámara con C, H y táctil. Asegurar que el lanzamiento válido descuenta una sola vida al faraón y que el impacto se entiende incluso en cooperativo.
- [ ] **EG-08 · Plagas.** Distinguir granizo, langostas y oscuridad por silueta y movimiento. La zona de peligro debe verse antes del daño incluso con dos jugadores superpuestos.
- [ ] **EG-09 · Cámara y paralaje.** Revisar muelle → mercado → palacio con uno y dos jugadores en extremos opuestos. Evitar cortes, personajes fuera del encuadre y saltos al cambiar de zona.
- [ ] **EG-10 · Río y sol.** Revisar la posición del reflejo respecto del sol mientras se mueve la cámara. Conservar profundidad en barcos, palmeras y orilla sin tapar el combate.
- [ ] **EG-11 · Cruce del mar.** Revisar apertura y llegada. Mantener visible el camino, suavizar los bordes del agua y asegurar que el cartel de victoria aparece una sola vez.
- [ ] **EG-12 · Recorrido automático.** Automatizar una partida de la demo con entradas reales, guardar capturas de cada zona y detectar bloqueos. Cubrir ambos modos. No modificar la vida, las posiciones ni el progreso para declarar victoria.
- [ ] **EG-13 · Rutas portables.** Admitir CHROMIUM como ruta configurable en las pruebas, conservando la ruta actual como alternativa. Probar ambas configuraciones.

## Hecho

- [x] **EG-01 · Selector táctil.** Corregir la selección accidental descrita en [QA inicial](equipo/qa/EG-01.md). Tocar ayuda o fondo debe dejar el selector abierto. Verificar ambos botones, teclado y las dos tarjetas. Hecho en [PR #2](https://github.com/gavainas/rabbis-in-time/pull/2): el toque se compara con los límites de tarjetas y botones; el resto se ignora. Prueba táctil en `evidencia/2026-12-16/`.
