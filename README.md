# Rabbis in Time · León de Judá

**Equipo** · [Reglas](AGENTS.md) · [Dirección de arte y programación](PRODUCCION.md) · [Tomar una tarea](PENDIENTES.md)

**[Jugar online](https://rabbis-nilo-leon.batistutu.chatgpt.site/) · [Empezar en Shushán](https://rabbis-nilo-leon.batistutu.chatgpt.site/#shushan) · [Empezar en Judea](https://rabbis-nilo-leon.batistutu.chatgpt.site/#judea)** · [v0.11 · 18 fondos nuevos](evidencia/epocas/fondos.jpg) · [Publicación compartida](PUBLICACION.md)
### Práctica de jefes

[Faraón](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-egipto) · [Hamán](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-shushan) · [Antíoco](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-judea) · [Prefecto](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-roma) · [Relojero](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-jerusalen) · [Inspectora](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-presente) · [Coleccionista](https://rabbis-nilo-leon.batistutu.chatgpt.site/#practica-grieta)

Tocá **Práctica** o pulsá **7**, elegí un jefe y arrancá con Enter o 2. Se juega una pelea completa sin modificar la partida guardada. Volvé a pulsar 7 para salir del modo. Con 6 se juega la serie de jefes y se guarda el progreso. [Ver selector](evidencia/jf03/practica.jpg).

### Minijuegos

[El arco del guardián](https://rabbis-nilo-leon.batistutu.chatgpt.site/#arco) (MG-01, práctica en La Arena): tres tantos con una pelota mientras siguen llegando guardias. Reglas, pruebas y lo que falta en [MINIJUEGOS.md](MINIJUEGOS.md).

[La cesta](https://rabbis-nilo-leon.batistutu.chatgpt.site/#cesta) (MG-02, práctica en Los Arcos): saltá y lanzá en el aire; solo cuenta la pelota que baja por el aro.

**En la campaña (MG-05):** los siete desafíos de abajo aparecen al final de su zona, con los guardias vencidos. Son opcionales: SALTO los saltea. Los enlaces sirven para practicarlos sueltos.

Desafíos breves (MG-03): [el péndulo](https://rabbis-nilo-leon.batistutu.chatgpt.site/#pendulo) en El Taller y [el carro trabado](https://rabbis-nilo-leon.batistutu.chatgpt.site/#empujar) en el mercado. Fallar no hace perder el nivel.

Variantes por época (MG-04): [las luces de la ventana](https://rabbis-nilo-leon.batistutu.chatgpt.site/#memoria), una memoria con las lámparas de Janucá, y [¿dónde está el anillo?](https://rabbis-nilo-leon.batistutu.chatgpt.site/#mascaras), seguir la máscara de Purim que lo tapa, y [la estatua del camino](https://rabbis-nilo-leon.batistutu.chatgpt.site/#estatuas), avanzar solo cuando no mira, y [el piso que se rompe](https://rabbis-nilo-leon.batistutu.chatgpt.site/#piso), juntar chispas sin caer en los huecos, y [las vasijas del muelle](https://rabbis-nilo-leon.batistutu.chatgpt.site/#vasijas), romper vasijas sin tocar la del escorpión.

[El camino gira](https://rabbis-nilo-leon.batistutu.chatgpt.site/#ruta) (RUTA-01, práctica en la Vía Apia): el avance lateral gira hacia el fondo con la cámara subiendo y vuelve al costado. Detalles en [RUTAS.md](RUTAS.md).

[La persecución](https://rabbis-nilo-leon.batistutu.chatgpt.site/#persecucion) (RUTA-02, práctica en La Terminal): el tramo avanza solo; saltá las valijas y cambiá de fila con los carros.

### Recuerdos

En el menú, **M** (o tocar el contador) muestra los recuerdos encontrados. Se guardan en el navegador, aparte de la partida. El primero está escondido en el mercado de Egipto. Detalles en [RECUERDOS.md](RECUERDOS.md).

**v0.12** · [Portada](evidencia/interfaz/menu.jpg) · [Cooperativo](evidencia/interfaz/duo.jpg) · [Pausa](evidencia/interfaz/pausa.jpg)

Tocá una tarjeta o usá las flechas para elegir a J1. Elegí una de las siete épocas abajo o cambiá con 5. Enter inicia la partida individual y 2 inicia el cooperativo local con teclado. Esc pausa y R vuelve al menú. Con 6, o tocando «Solo jefes», se encadenan solo las siete peleas de jefe desde la época elegida, del faraón al Coleccionista, sin las zonas de paso ni la primera oleada. Si dejaste una partida a medias, C (o tocar «Continuar») la retoma en la última zona alcanzada.


[Roma](https://rabbis-nilo-leon.batistutu.chatgpt.site/#roma) · [Jerusalén](https://rabbis-nilo-leon.batistutu.chatgpt.site/#jerusalen) · [Presente](https://rabbis-nilo-leon.batistutu.chatgpt.site/#presente) · [La Grieta](https://rabbis-nilo-leon.batistutu.chatgpt.site/#grieta) · [Guía de jefes y capturas](EPOCAS.md)

**[Índice de niveles y checklist](NIVELES.md)** · [Descargar la demo ilustrada v0.7](https://github.com/gavainas/rabbis-in-time/raw/refs/heads/main/Jugar-Leon.zip) · [Controles](Egipto-v06.md) · [Video de movimiento](Movimiento-v062.mp4)

Extraé el ZIP y abrí Leon.html en un navegador. Elegí a Bórem o Shlomi con las flechas. Enter inicia una partida individual y 2 activa el cooperativo local.

Para compilar la revisión actual, ejecutá `npm ci` y `python3 build.py`. El paquete descargable corresponde a la versión indicada y puede diferir de las ramas de trabajo.

<a id="demo-online"></a>
## Demo online

La demo se juega en **un solo sitio**: https://rabbis-nilo-leon.batistutu.chatgpt.site/. No hay una copia en GitHub Pages.

- **Cómo se prepara:** el workflow [`.github/workflows/publicar.yml`](.github/workflows/publicar.yml) corre con cada push a `main`. Ejecuta `npm ci`, `python3 build.py` y `python3 preparar-web.py`, y deja el paquete listo para el sitio como artefacto «sitio» en la pestaña Actions.
- **Cómo se despliega:** se sube ese paquete al sitio por Sites, como explica [Publicación compartida](PUBLICACION.md). El archivo `version.txt` del sitio muestra el commit publicado, para compararlo con `main`.
- **Si algo no se ve:** revisá la pestaña Actions. Un error de compilación no cambia el sitio.
- **Un solo sitio:** usar el procedimiento de [publicación compartida](PUBLICACION.md). Claude, ChatGPT y Codex actualizan el mismo trabajo en este repo, y lo que entra a `main` aparece online. Ver las reglas en el [plan diario](PLAN-DIARIO.md).
- **El ZIP:** `Jugar-Leon.zip` sigue sirviendo para jugar sin conexión, pero ya no hace falta para ver los cambios.

## Trabajo en equipo

[Plan diario](PLAN-DIARIO.md) · [Pendientes de Claude y Codex](PENDIENTES.md) · [Informes de prueba](equipo/qa/)

## Campaña original · El lado B

Beat ’em up 3D cooperativo para uno a cuatro jugadores con teclado. Abrí Rabbis-Jabad.html en Chrome o Edge y presioná Enter. C muestra controles y B inicia el contrarreloj.

![Equipo](Equipo-Jabad.png)

[Manual](Manual.md) · [Guion](Guion.md) · [Combate](Rabbis-Jabad.mp4) · [Desarrollo y pruebas](LEEME.txt)

La versión jugable usa Three.js. El próximo objetivo propuesto es una demo de Egipto de cinco minutos para evaluar mejoras de animación, cámara y dirección artística. La migración a Godot sigue en evaluación.

## Shushán · v0.8

Tras compilar, abrí Leon.html. Pulsá 5 en la selección para recorrer las siete épocas. Elegí con las flechas y arrancá con Enter o 2. También se llega al terminar el cruce del Mar Rojo. Superá las calles y la puerta avanzando a la derecha. En el patio vencé a Hamán y sus dobles en tres rondas.

El ZIP de la versión 0.7 no incluye este cambio. Ver [diseño y arte pendiente](SHUSHAN.md). Con Playwright y Chromium disponibles, ejecutá `node prueba-shushan.cjs` después de compilar.

## Judea · v0.9

[Seis oleadas, tres escenarios y Antíoco](JUDEA.md). Tras vencer a Hamán, avanzá hacia la derecha.
