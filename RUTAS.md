# Rutas: cambios de dirección y persecuciones

Ficha de los tramos que cambian cómo se avanza (P0 · Jugabilidad para Claude, PENDIENTES.md).
Cada tramo vive en su propio módulo y entra a `main.js` con ganchos chicos.

## RUTA-01 · El camino gira

**Dónde:** la Vía Apia (zona 10, primera de Roma), con su escena existente. Por ahora es una práctica:
se abre con `Leon.html#ruta`. La campaña no cambia.

**Cómo se juega**

1. **Costado:** una oleada normal de guardias (uno más que jugadores).
2. **Giro hacia el fondo:** aparece «¡AL FONDO DE LA VÍA!» con una flecha. El camino se angosta (bordes con
   sombra y tiza) y se puede subir hasta el fondo. La cámara sube siguiendo a los héroes y la ilustración se
   acerca y baja, así el camino de atrás llega a sus pies. Al subir un poco aparece otra oleada arriba.
3. **Llegada:** con esa oleada vencida y alguien arriba, un fundido corto vuelve al avance lateral.
4. **Costado otra vez:** la última oleada (dos más que jugadores). Al vencerla, «¡CAMINO RECORRIDO!».

**Cámara compartida:** sigue la profundidad media de los héroes vivos. Nadie puede adelantarse más de 5,4
pasos al compañero de atrás, así los dos quedan siempre en pantalla. Si uno cae, el límite y la cámara
pasan a depender solo del que sigue vivo, que puede terminar el tramo solo.

**Límites:** en el costado, los de siempre. En el giro, el ancho del camino es ±2,7 y el fondo llega a −10.
Los guardias tampoco salen del camino y se quedan cerca de los héroes.

**Reglas que se prueban**

| Regla | Prueba |
|---|---|
| Costado con límites normales; sin guardias, empieza el giro | `evidencia/2026-12-31/RUTA-01/ruta.cjs` |
| En el giro el camino se angosta, se sube y la cámara sigue (héroe siempre en pantalla) | ídem |
| Oleada arriba; el fondo tiene límite y sin limpiar no se termina | ídem |
| Pausa congela cámara y héroes; perder y reintentar vuelve al principio | ídem |
| Vuelta al costado con la última oleada; héroes a la izquierda | ídem |
| 2J: J1 no deja atrás a J2; la cámara muestra a los dos; con J2 caído, J1 termina solo | ídem |
| Es práctica: no toca la partida guardada | ídem |
| Recorrido completo con teclas reales en 1J y 2J, sin derrotas | `evidencia/2026-12-31/RUTA-01/jugar-ruta.cjs` |

Las dos pruebas corren dentro de `node pruebas.cjs`.

**Partes reutilizables** (`ruta.js`), para RUTA-02 · Persecución:

- `crearRuta(n)`: estado nuevo.
- `moverRuta(R,d,env)`: fases, oleadas y cámara.
- `limitarRuta(R,a,heroes)`: límites para héroes y guardias.
- `zoomRuta(c,R)`: transformación del fondo.
- `dibujarRuta(c,R,X,Y,txt,t)`: bordes, flecha y fundido.

En `main.js` alcanza con sumar la cámara a `alto` (la misma que usa el Mar Rojo), envolver el fondo con
`zoomRuta` y reemplazar los límites comunes por `limitarRuta`.

**Arte provisorio:** el giro acerca la ilustración actual de la Vía Apia; no hay fondo nuevo. Para la versión
final hace falta un fondo vertical propio con Layer (el camino visto hacia el fondo, más alto que la pantalla)
y que la cámara lo recorra en lugar de acercar el cuadro. Los bordes y la flecha se dibujan con código.

**Falta decidir:** en qué zona de la campaña entra el giro y si reemplaza una oleada o se suma.

![Costado](evidencia/2026-12-31/RUTA-01/ruta-lateral.jpg)
![Giro](evidencia/2026-12-31/RUTA-01/ruta-giro.jpg)
![2J](evidencia/2026-12-31/RUTA-01/ruta-2j.jpg)
