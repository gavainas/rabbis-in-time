# Herramientas

Idea de Gabriel (27/12): objetos que resuelven partes de la pantalla, como en los beat 'em up con dispositivos (una cuerda, un visor que muestra paredes ocultas, una máscara contra el gas). El **sistema ya está en el juego** (`herramientas.js`, HERR-01). Falta cargar el **contenido**: dónde aparece cada herramienta y qué se resuelve con ella en cada zona.

**Probarlo:** abrí `Leon.html#herramientas` (o la web con `#herramientas` al final) y apretá Enter. Es una sala de prueba en el muelle, sin guardias, con un punto de cada tipo.

![Lentes](evidencia/2026-12-27/HERR-01-herramientas.jpg)

## Controles

| | Usar | Cambiar |
|---|---|---|
| J1 | **B** | **N** |
| J2 | **K** | **L** |
| Táctil | botón **Objeto** | (no hace falta, ver abajo) |

**B elige sola la herramienta cuando hay algo cerca:** si tenés un gancho al alcance, tira la soga; si los lentes están prendidos y estás junto a algo oculto, lo abre. Si no hay nada cerca, usa la herramienta elegida (la marcada en amarillo debajo del retrato). Por eso en táctil alcanza con un botón.

Las herramientas se consiguen en la partida y se guardan con «Continuar». La barra de ayuda de abajo muestra B y N solo cuando ya tenés alguna.

## Las tres herramientas

### Soga
- **Gancho:** tira de un gancho desde hasta 6 pasos (palanca alta, toldo, puerta, bote). Lo resuelve.
- **Contra guardias:** si no hay gancho, enlaza al guardia que tenés adelante (hasta 5,5 pasos) y lo trae, aturdido casi un segundo. No sirve con capitanes, jefes ni el grandote.

### Lentes
- Se prenden con B y duran **6 s**; después descansan 3 s. La pantalla toma un tinte rojo.
- Muestran lo **oculto** (una puerta escondida, una vasija sellada, una marca en la pared). Con los lentes prendidos, B junto a lo oculto lo abre.

### Pañuelo
- Se pone y se saca con B. Con el pañuelo puesto, el **humo** no resta vida.
- Sin pañuelo, el humo resta vida de a poco (sin empujar ni frenar) y aparece «¡COF!».

## Puntos de una zona

El contenido va en `LAYOUT` dentro de `herramientas.js`, por número de zona (0 muelle, 1 mercado, 4 calles de Shushán, etc.). Ejemplo:

```js
LAYOUT[1]=[
 {kind:'regalo',x:-5,z:1.5,tool:'soga'},
 {kind:'gancho',x:3,z:-2,premio:'poder',texto:'¡CAYÓ EL TOLDO!'},
 {kind:'oculto',x:5.5,z:1,premio:'comida',bloquea:true,texto:'¡UNA PUERTA ESCONDIDA!'},
 {kind:'humo',x:2,z:0,w:2,d:5,dano:4}
]
```

| Tipo | Qué es | Campos |
|---|---|---|
| `regalo` | La herramienta, flotando; se junta al pasar | `tool`: `soga`, `lentes` o `panuelo` |
| `gancho` | Aro colgando de una viga | `premio`, `bloquea`, `texto` |
| `oculto` | Solo se ve con los lentes | `premio`, `bloquea`, `texto` |
| `humo` | Zona que resta vida sin pañuelo | `w` y `d` (ancho y profundidad), `dano` por segundo |

- `premio`: `comida` (vida), `poder` o `puntos` (500).
- `bloquea: true`: no se puede salir de la zona hasta resolverlo. Si el jugador intenta irse, un cartel le dice qué falta.
- Coordenadas: `x` de −7 a 7 (izquierda a derecha), `z` de −2,5 a 2,5 (fondo a frente).

## Ideas de contenido por época (para elegir)

Respetan el relato y el trato de la historia judía: las herramientas ayudan a encontrar y a cruzar, no a lastimar.

| Época | Herramienta | Idea |
|---|---|---|
| Egipto · muelle | Soga (se consigue acá) | Tirar de la amarra de un bote para cruzar a la otra mitad del muelle |
| Egipto · mercado | Soga | Bajar un toldo que tapa una vasija con premio |
| Egipto · palacio del faraón | Pañuelo | La plaga de oscuridad o de langostas deja una nube; con el pañuelo se cruza a buscar al guardia para lanzarle |
| Shushán · calles | Lentes (se consiguen acá) | Ver la marca del mensajero verdadero en la pared |
| Shushán · patio | Lentes | Ver la sombra con corona de Hamán sin esperar la luz |
| Judea · la ventana | Lentes | Encontrar la vasija de aceite con el sello intacto |
| Roma | Soga | Subir a un muro o bajar un estandarte |
| Jerusalén · taller | Soga | Tirar de la cadena de un engranaje alto |
| Presente · andén | Pañuelo | Atravesar el vapor de un tren |
| La Grieta | Las tres | Una sala que pide cada herramienta, en orden |

## Ganchos para los jefes (para quien trabaje en ellos)

El sistema no cambia a ningún jefe. Quedan como ideas:

- **Hamán:** con los lentes se ve cuál es el verdadero.
- **Antíoco:** la soga le saca el escudo cuando termina la embestida.
- **Relojero:** la soga traba la aguja unos segundos.
- **Inspectora:** el pañuelo protege del vapor del sello.
- **Coleccionista:** pide las tres herramientas en sus tres actos.

## Arte que falta

Íconos y efectos están dibujados por código (provisorio): soga con gancho, lentes rojos, pañuelo celeste, viga con aro, puerta en arco roja, nubes de humo. Para el arte definitivo hacen falta: los tres íconos, la pose de tirar la soga, la pose con el pañuelo puesto, el gancho y el humo.

## Código y pruebas

- [`herramientas.js`](herramientas.js): herramientas, puntos, `LAYOUT`, sala de prueba (`DEMO`) y dibujo.
- `main.js`: teclas (`toolKeys`), salida bloqueada, guardado y barra de ayuda. `mandos.js`: botón táctil.
- Prueba: [`evidencia/2026-12-27/herramientas.cjs`](evidencia/2026-12-27/herramientas.cjs), con 19 comprobaciones.
