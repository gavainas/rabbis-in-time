# Minijuegos dentro del combate

Ficha de los desafíos breves que se juegan sin cortar la pelea (P0 · Jugabilidad para Claude, PENDIENTES.md).
Cada minijuego vive en su propio módulo y entra a `main.js` con ganchos chicos.

## MG-01 · El arco del guardián

**Dónde:** La Arena de Roma (zona 12), escena existente. Por ahora es una práctica: se abre con `Leon.html#arco`.
Todavía no forma parte de la campaña, que sigue igual. Cuando se decida en qué zona va, alcanza con
crear el arco al entrar a esa zona (ver «Partes reutilizables»).

**Cómo se juega**

- Una pelota en el centro y un arco a la derecha, con un guardián que lo cuida.
- **Patear:** el golpe (Z, F, □) patea la pelota si está delante del héroe. En el aire o con patada sale más fuerte.
- **Agarrar y lanzar:** el agarre (C, H, ○) agarra la pelota; otra vez la lanza. Con arriba o abajo se apunta;
  sin dirección, el tiro hacia el arco se corrige solo hacia el medio de la boca.
- **El guardián:** sigue la pelota, ataja los tiros y despeja una pelota quieta en su área.
  Un golpe lo deja mareado (4 s jugando solo, 2,4 s de a dos) y mientras tanto no ataja. No se lo puede vencer.
- **La pelea sigue:** hay un guardia común por jugador, y vuelve otro unos segundos después de cada caída.
  Si golpean al héroe que lleva la pelota, la suelta.
- **Tres tantos** abren el paso: los guardias se retiran y aparece «¡PASO ABIERTO!».

**Jugando solo** la jugada es agarrar la pelota, ir hasta el guardián, pegarle sin soltarla y lanzar con el
guardián mareado. **De a dos**, uno marea y el otro patea; cualquiera de los dos puede hacer el tanto.

**Reglas que se prueban**

| Regla | Prueba |
|---|---|
| La pelota rebota en el piso y en las paredes, y queda quieta | `evidencia/2026-12-31/MG-01/arco.cjs` |
| Un tanto cuenta una sola vez por entrada; la pelota vuelve al centro | ídem |
| Pelota trabada en un rincón del arco (2 s) o quieta y lejos de todos (6 s): pelota nueva | ídem |
| El guardián ataja si no está mareado; un golpe lo marea | ídem |
| Pausa con Enter congela la pelota; perder y reintentar vuelve a 0 tantos | ídem |
| Llegan guardias nuevos; es práctica y no toca la partida guardada | ídem |
| 1J y 2J ganan con teclas reales (1J ≈ 80 s, 2J ≈ 34 s, sin derrotas) | `evidencia/2026-12-31/MG-01/jugar-arco.cjs` |

Las dos pruebas corren dentro de `node pruebas.cjs`.

**Partes reutilizables** (`arco.js`), para MG-02 · La cesta y MG-03:

- Inicio: `crearArco(n)`.
- Objetivo: `moverArco(A,d,env)` (física, pateo, tantos, pelota trabada), `tomarPelota(A,h,env)` (agarre)
  y `moverArquero(A,e,d,env)` (IA del guardián).
- Marcador: `dibujarMarcador(c,A,txt)`.
- Cierre: `arcoGanado(A)` y `A.fin`, que cuenta el tiempo desde el tercer tanto.

`env` es lo único que conoce al juego: héroes, guardias, dirección que se sostiene, carteles y sonido.

**Arte provisorio:** la pelota, el arco con red, la marca de tiza y el marcador se dibujan con código.
Faltan el arte final con Layer (pelota, arco, red y la animación de patada del guardián) y que el guardián
tenga poses propias de atajar y de mareo: hoy usa las del guardia romano.

**Falta decidir:** en qué zona de la campaña va el arco (y si reemplaza una oleada o se suma),
y si el premio es solo abrir el paso o también da puntos o vida.

![1J](evidencia/2026-12-31/MG-01/arco-1j.jpg)
![2J](evidencia/2026-12-31/MG-01/arco-2j.jpg)
