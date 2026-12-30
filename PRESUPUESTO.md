# Presupuesto de producción artística · Rabbis in Time

**Gabriel reanudó los cinco lotes de Layer el 28/12. Higgsfield sigue en pausa.** Para las tareas del juego podés elegir modelo y generar arte o video dentro de estos límites sin volver a pedir permiso por cada pieza. Se comparte un único presupuesto entre personas, agentes, conversaciones, tareas programadas y ramas. Rige hasta que Gabriel lo modifique o revoque. No se reinicia por sesión, mes, renovación del proveedor ni cambio de modelo.

La [versión de main](https://github.com/gavainas/rabbis-in-time/blob/main/PRESUPUESTO.md) es el registro que manda. Consultala antes de cada gasto. No fusiones una copia vieja del registro desde otra rama.

## Presupuesto operativo

| Proveedor | Unidad | Autorizado | Consumido | Reservado | Disponible | Máximo por generación |
|---|---|---:|---:|---:|---:|---:|
| Layer AI | CU | 130 | 118 | 0 | 12 | 8 |
| Higgsfield | créditos | 160 | 0 | 0 | 160 | 35 |

Disponible = autorizado − consumido − reservado. El registro empieza en cero al otorgarse esta autorización. Las cantidades son del proyecto. Mantené privados los saldos de cuenta, datos de facturación, credenciales y enlaces firmados.

## Distribución prevista

| Destino | Layer AI | Higgsfield |
|---|---:|---:|
| Protagonistas | 20 | 0 |
| Enemigos | 40 | 0 |
| Jefes | 40 | 60 |
| Herramientas y objetos | 20 | 0 |
| Transiciones | 0 | 60 |
| Introducción y final | 0 | 30 |
| Correcciones | 10 | 10 |
| **Total** | **130** | **160** |

Son prioridades de producción. Registrá cualquier redistribución entre destinos del mismo proveedor y su motivo. No transfieras entre proveedores ni aumentes los topes. Los créditos ajenos a esta partida quedan fuera de la autorización.

## Procedimiento para cada agente

1. **Consultar.** Leé [PRODUCCION.md](PRODUCCION.md), identificá la tarea en [PENDIENTES.md](PENDIENTES.md) y revisá entregas, intentos y reservas del mismo recurso en main. Reutilizá referencias. Verificá saldo utilizable en el proveedor y cotizá la configuración exacta, incluidos variantes y extras. Si no podés acotar el cargo, no ejecutes.
2. **Reservar.** Usá un ID único por intento. Anotá la fila y actualizá los totales en un mismo commit sobre el último SHA de main. Para un lote, reservá la suma de sus trabajos y verificá cada límite individual. No fracciones una generación para eludir su tope. El importe debe caber tanto en el disponible del proyecto como en el saldo utilizable del proveedor.
3. **Confirmar antes de enviar.** Actualizá main solo si sigue en el SHA leído, sin forzar. Si otro agente se adelantó, releé, recalculá y reintentá el registro. Verificá en main que la reserva propia figura una sola vez y los totales cuadran. Una rama local, una propuesta pendiente o una reserva de tarea por sí solas no apartan créditos. Solo el titular de la reserva puede enviar ese trabajo una vez.
4. **Conciliar.** Releé main y usá el mismo control de concurrencia al cerrar. Cambiá la fila a CERRADO con el cobro real, incluso si descartaste el resultado. Restá la reserva original del total reservado, sumá lo cobrado al consumido y recalculá el disponible. Conservá la fila como historial. Si se confirmó la cancelación sin cargo, anotá CANCELADO y liberá la reserva. Si el estado o cargo es incierto, marcá POR CONCILIAR y mantené la reserva. Consultá el trabajo original antes de cualquier reintento.
5. **Revisar.** Inspeccioná el resultado antes del siguiente lote. Tras tres intentos por pieza entre todos los agentes, detené esa pieza y documentá qué cambiarías antes de continuar. No reinicies el contador al cambiar de sesión. Dejá evidencia y próxima acción en el tablero.

Si el presupuesto está agotado, el registro no está accesible, hay diferencias sin resolver o el límite no alcanza, pausá ese gasto y seguí con programación, pruebas o integración. Para ampliar límites hace falta una nueva autorización de Gabriel. No compres créditos, recargues, contrates planes, entrenes modelos pagos ni publiques contenido con este permiso.

## Registro compartido de movimientos

Usá fecha UTC, identificador de tarea y pieza, intento, agente y referencia interna sin secretos. Sumá el importe cotizado de RESERVADO y POR CONCILIAR para el total reservado. Sumá los cargos reales de CERRADO para el consumido. Conservá la precisión del proveedor.

| ID | Fecha UTC | Tarea y pieza | Intento | Agente | Proveedor | Modelo | Cotizado | Cobrado | Estado | Referencia o motivo |
|---|---|---|---:|---|---|---|---:|---:|---|---|
| RIT28-01 | 2026-12-28 | ART-04 modelos | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-11 | 2026-12-28 | ART-09 faraón carro | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-16 | 2026-12-28 | PJ-01 Bórem guardia | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-17 | 2026-12-28 | PJ-01 Shlomi guardia | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-21 | 2026-12-28 | ART-03 carros | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-26 | 2026-12-28 | BOSS-ART-1 Antíoco | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-18 | 2026-12-28 | PJ-01 Bórem guardia corregida | 2 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-19 | 2026-12-28 | PJ-01 Shlomi guardia corregida | 2 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-02 | 2026-12-28 | ART-04 Grandote ataque | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-03 | 2026-12-28 | ART-04 Ligero ataque | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-04 | 2026-12-28 | ART-04 Escudero ataque | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-05 | 2026-12-28 | ART-04 Hondero ataque | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-12 | 2026-12-28 | ART-09 carro corrección | 2 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-13 | 2026-12-28 | ART-09 caballos y ruedas | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-14 | 2026-12-28 | ART-09 Moshé y afikomán | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-15 | 2026-12-28 | ART-09 palacio | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-20 | 2026-12-28 | PJ-01 victorias | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-06 | 2026-12-28 | ART-04 Grandote marcha | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-07 | 2026-12-28 | ART-04 Ligero marcha | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-08 | 2026-12-28 | ART-04 Escudero marcha | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-09 | 2026-12-28 | ART-04 Hondero marcha | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-10 | 2026-12-28 | ART-04 reacciones | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-22 | 2026-12-28 | ART-03 objetos | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-23 | 2026-12-28 | ART-06 herramientas | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-27 | 2026-12-28 | BOSS-ART-1 marcha | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-28 | 2026-12-28 | BOSS-ART-1 embestida | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-29 | 2026-12-28 | BOSS-ART-1 rotura | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-30 | 2026-12-28 | BOSS-ART-1 agotado | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-31 | 2026-12-28 | BOSS-ART-1 derrota | 1 | Codex | Layer AI | gemini-3-pro-image | 4 | 4 | CERRADO | Generada, en revisión |
| RIT28-33 | 2026-12-28 | PJ-01 Shlomi reposo | 3 | Codex | Layer AI | gemini-3.1-flash-image | 2 | 2 | CERRADO | Generada, en revisión |
