# Una campaña compartida

La fuente común de Claude y Codex es `gavainas/rabbis-in-time`, rama `main`. Antes de trabajar, actualizar las referencias, revisar cambios y PR abiertos y elegir un pendiente libre. Antes de integrar, volver a comparar con main. Si se movió, incorporar los cambios y repetir las pruebas afectadas. Nunca forzar el push. Documentar la entrega y guardar las capturas en este repositorio.

## Pruebas de la v0.10

Desde la raíz ejecutar `npm ci`, `python3 build.py` y, con Playwright y Chromium disponibles, `node prueba-shushan.cjs`. La prueba coloca al jugador al final del mar, verifica el acceso directo con 5, derrota y reintento, y acelera el combate con movimientos y golpes simulados. Comprueba 39 oleadas entre Shushán y La Grieta en individual y cooperativo. Correr también `node prueba-judea.cjs` para verificar el escudo y `node prueba-epocas.cjs` para los cuatro últimos jefes. No simula una partida completa desde el Nilo. Para la campaña original ejecutar `python3 check.py`, `node sweep.cjs` y `node verify.cjs`. Esperar ocho victorias y todos los indicadores verdaderos.

## Dibujos livianos

Los originales son los PNG de `arte`. Al cambiar o sumar uno, ejecutar `python3 aligerar.py` (requiere Pillow) y subir también `arte/web`. `build.py` usa la copia liviana solo si corresponde al PNG actual; si no, usa el original y muestra un aviso.

## Enlace y actualización

1. **Hay un solo sitio:** [rabbis-nilo-leon.batistutu.chatgpt.site](https://rabbis-nilo-leon.batistutu.chatgpt.site/). No se usa GitHub Pages ni otra copia (pedido de Gabriel del 23/12).
2. Con cada push a main, el flujo [publicar.yml](.github/workflows/publicar.yml) compila y deja el paquete listo como artefacto **«sitio»** de la ejecución, en [Actions](https://github.com/gavainas/rabbis-in-time/actions/workflows/publicar.yml), con el mismo contenido que produce `preparar-web.py`. Ese paquete es el que se despliega. Para armarlo a mano: desde la revisión limpia de main y tras compilar, ejecutar `python3 preparar-web.py /ruta/al/checkout-del-sitio/dist`. El exportador separa las imágenes del HTML por tamaño y registra el SHA en version.txt. Conservar los videos y la configuración del sitio. Comprobar el selector y #shushan, guardar y desplegar por Sites. Confirmar el estado final antes de anunciarlo.
3. El sitio solo aloja la compilación. No desarrollar en su repositorio de distribución. Si no hay permisos, dejar registrado el SHA pendiente. Evitar nuevas copias, ZIP diarios y publicaciones de ramas divergentes.

## Sincronización de main f379b6f · 26/12/2026

Sites confirmó la publicación en el enlace compartido, con la audiencia existente. JF-01 Prefecto, JF-02 Antíoco y JF-04 Relojero. Prueba del paquete con prueba-interfaz.cjs desde #shushan correcta. Distribución 85af06f. [Captura del Relojero](evidencia/2026-12-26/JF-04-relojero.jpg).

## Sincronización de main 8c95741

Sites confirmó la distribución 210b781 en el sitio habitual. Incluye GUARDA-01 ([Continuar](evidencia/2026-12-27/continuar.jpg)), ART-02 de Shushán y recursos WebP. Pasó prueba-interfaz.cjs con entrada #shushan en el paquete web. TR-01 sigue aparte.
