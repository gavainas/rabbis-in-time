# Rabbis in Time · León de Judá

**[Jugar online](https://rabbis-nilo-leon.batistutu.chatgpt.site/) · [Empezar en Shushán](https://rabbis-nilo-leon.batistutu.chatgpt.site/#shushan)** · v0.8 · [Publicación compartida](PUBLICACION.md)

**[Índice de niveles y checklist](NIVELES.md)** · [Descargar la demo ilustrada v0.7](https://github.com/gavainas/rabbis-in-time/raw/refs/heads/main/Jugar-Leon.zip) · [Controles](Egipto-v06.md) · [Video de movimiento](Movimiento-v062.mp4)

Extraé el ZIP y abrí Leon.html en un navegador. Elegí a Bórem o Shlomi con las flechas. Enter inicia una partida individual y 2 activa el cooperativo local.

Para compilar la revisión actual, ejecutá `npm ci` y `python3 build.py`. El paquete descargable corresponde a la versión indicada y puede diferir de las ramas de trabajo.

<a id="demo-online"></a>
## Demo online

Cuando GitHub Pages esté habilitado, en https://gavainas.github.io/rabbis-in-time/ estarán la demo ilustrada (`Leon.html`) y la campaña 3D (`Rabbis.html`), sin descargar nada.

- **Cómo se actualiza:** el workflow [`.github/workflows/publicar.yml`](.github/workflows/publicar.yml) corre con cada push a `main`. Ejecuta `npm ci` y `python3 build.py` y publica en GitHub Pages la portada [`web/index.html`](web/index.html) junto con los dos HTML. La portada muestra el commit publicado.
- **Primera vez:** en GitHub, entrá a Settings → Pages y, en «Build and deployment», elegí **Source: GitHub Actions**. Después volvé a correr el workflow desde la pestaña Actions o esperá al próximo cambio en `main`.
- **Si algo no se ve:** revisá la pestaña Actions. Un error de compilación deja publicada la versión anterior.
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

Tras compilar, abrí Leon.html. Pulsá 5 en la selección para alternar entre Egipto y las calles de Shushán. Elegí con las flechas y arrancá con Enter o 2. También se llega al terminar el cruce del Mar Rojo. Superá las calles y la puerta avanzando a la derecha. En el patio vencé a Hamán y sus dobles en tres rondas.

El ZIP de la versión 0.7 no incluye este cambio. Ver [diseño y arte pendiente](SHUSHAN.md). Con Playwright y Chromium disponibles, ejecutá `node prueba-shushan.cjs` después de compilar.
