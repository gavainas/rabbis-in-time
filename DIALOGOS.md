# DIA-01 · Retratos en León

Codex mantiene el motor y las entradas de poder en el [borrador #52](https://github.com/gavainas/rabbis-in-time/pull/52). Para Claude, reutilizar retratos.js y coordinar antes de editar estas llamadas en main.js. El sprint #38 sigue separado. Sin escenas de la historia pendiente.

Con dependencias instaladas, ejecutar desde la raíz

    python3 build.py
    python3 preparar-web.py /tmp/leon-dia
    node prueba-dialogos.cjs /tmp/leon-dia
    node prueba-poderes.cjs /tmp/leon-dia

Abrir Leon.html?dialogos=1 para el intercambio de prueba. Enter o toque completa la frase y luego avanza. Flecha izquierda retrocede. Espacio o Escape sale al selector. Con movimiento reducido aparece el texto completo. La campaña normal conserva sus controles.

Cada turno recibe actor (0 Bórem, 1 Shlomi), texto breve de hasta dos renglones y gesto opcional. Hoy se usan los recortes del HUD. Próximo paso de arte, una cara con hombros por protagonista en PNG transparente, estilo Egipto, encuadre común 6:5. Registrar en elenco el id de imagen precargada y su recorte. Agregar alegre, enojado y sorprendido después. Si falta un gesto se usa normal.

Por definir con el guion, los encuentros con retrato grande, avisos breves sin pausa y conversaciones previas a jefes. Falta paginar textos largos y probar dispositivos físicos.

## Poder en combate

Barra individual al 100 %. A en solitario, V y J en cooperativo. Cada especial muestra la cara y el nombre durante la onda de 0,64 s. Conserva daño, gasto y alcance. J1 aparece a izquierda y J2 a derecha.

[Turno de Bórem](evidencia/dia01/borem.jpg) · [Turno de Shlomi](evidencia/dia01/shlomi.jpg) · [Dos poderes](evidencia/dia01/duo.jpg)
