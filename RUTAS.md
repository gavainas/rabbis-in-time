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

## RUTA-02 · Persecución

**Dónde:** La Terminal (zona 17, Presente), escena existente. Práctica: `Leon.html#persecucion`. La campaña no cambia.

**Cómo se juega**

- El tramo avanza solo: el fondo corre y una barra arriba marca cuánto falta hasta el andén (54 m, unos 17 s).
  El que no avanza hacia la derecha se va quedando atrás.
- Llegan obstáculos con un plan fijo, siempre con una salida:
  - **Valija:** baja, rueda por una fila. Se salta.
  - **Carro de equipaje:** alto, ocupa una franja. No se salta: hay que cambiar de fila.
- **Aviso:** cada obstáculo se anuncia en su fila, contra el borde derecho, un segundo antes de entrar
  («¡SALTÁ!» en amarillo, «¡CAMBIÁ DE FILA!» en rojo).
- **Golpe:** la valija saca 10 y el carro 14, y empujan hacia atrás. No hay guardias en este tramo.
- **J2 rezagado:** en 2J, el que queda contra el borde izquierdo reaparece junto al compañero, con un instante de
  invulnerabilidad («¡ALCANZÓ!»). Si cae uno, el otro sigue solo.
- **Reinicio local:** si caen todos, «Enter» vuelve al principio del tramo (no al de la campaña).
- Sin vehículos ni plataformas: quedan para más adelante, como pide la tarea.

**Reglas que se prueban** (`evidencia/2026-12-31/RUTA-02/persecucion.cjs`, 16 comprobaciones, dentro de `node pruebas.cjs`)

- Arranca sin guardias; el tramo avanza solo y el héroe quieto se queda atrás.
- La valija se anuncia antes de entrar; quedarse en su fila sin saltar duele.
- Pausa; caer y reintentar vuelve al principio del tramo; es práctica y no toca la partida guardada.
- 1J con teclas reales: llega al andén (≈ 20 s), con saltos y esquives.
- 2J: J2 rezagado reaparece junto a J1; con J2 caído, J1 llega solo; los dos juntos llegan al andén.

**Partes reutilizables** (`persecucion.js`):

- `crearPersecucion(n)`: estado y plan de obstáculos.
- `moverPersecucion(P,d,env)`: avance, obstáculos, golpes y rezagados.
- `fondoPersecucion(c,P,pintar)`: fondo que corre, con copias normal y espejada para que no se vea el corte.
- `dibujarPersecucion(c,P,X,Y,txt,t)`: avisos, obstáculos y barra.

**Arte provisorio:** la valija, el carro, las líneas de velocidad y la barra se dibujan con código. El fondo es la
ilustración de La Terminal repetida en espejo: para la versión final hace falta un fondo largo y continuo con
Layer, y obstáculos dibujados.

**Falta decidir:** dónde entra en la campaña, el largo del tramo y si suma guardias.

![Aviso](evidencia/2026-12-31/RUTA-02/aviso.jpg)
![1J](evidencia/2026-12-31/RUTA-02/persecucion-1j.jpg)
