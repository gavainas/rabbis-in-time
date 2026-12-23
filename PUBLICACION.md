# Una campaña compartida

La fuente común de Claude y Codex es `gavainas/rabbis-in-time`, rama `main`. Antes de trabajar, actualizar las referencias, revisar cambios y PR abiertos y elegir un pendiente libre. Antes de integrar, volver a comparar con main. Si se movió, incorporar los cambios y repetir las pruebas afectadas. Nunca forzar el push. Documentar la entrega y guardar las capturas en este repositorio.

## Pruebas de la v0.8

Desde la raíz ejecutar `npm ci`, `python3 build.py` y, con Playwright y Chromium disponibles, `node prueba-shushan.cjs`. La prueba coloca al jugador al final del mar, verifica el acceso directo con 5, derrota y reintento, y acelera el combate con movimientos y golpes simulados. Comprueba nueve oleadas en individual y cooperativo. No simula una partida completa desde el Nilo. Para la campaña original ejecutar `python3 check.py`, `node sweep.cjs` y `node verify.cjs`. Esperar ocho victorias y todos los indicadores verdaderos.

## Enlace y actualización

1. Con GitHub Pages habilitado, el flujo [publicar.yml](.github/workflows/publicar.yml) compila cada push a main. Verificar [Actions](https://github.com/gavainas/rabbis-in-time/actions/workflows/publicar.yml) y comparar el SHA de [version.txt](https://gavainas.github.io/rabbis-in-time/version.txt) con main. Para activar Pages elegir GitHub Actions en [Settings → Pages](https://github.com/gavainas/rabbis-in-time/settings/pages).
2. Si Pages está deshabilitado, mantener [el sitio existente](https://rabbis-nilo-leon.batistutu.chatgpt.site/) con su audiencia actual. Desde la revisión limpia de main y tras compilar, ejecutar `python3 preparar-web.py /ruta/al/checkout-del-sitio/dist`. El exportador separa las imágenes del HTML por tamaño y registra el SHA en version.txt. Conservar los videos y la configuración del sitio. Comprobar el selector y #shushan, guardar y desplegar por Sites. Confirmar el estado final antes de anunciarlo.
3. El sitio solo aloja la compilación. No desarrollar en su repositorio de distribución. Si no hay permisos, dejar registrado el SHA pendiente. Evitar nuevas copias, ZIP diarios y publicaciones de ramas divergentes.
