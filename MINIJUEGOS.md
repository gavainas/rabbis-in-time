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

## MG-02 · La cesta

**Dónde:** Los Arcos (zona 11, Roma), escena existente. Práctica: `Leon.html#cesta`. La campaña no cambia.

**Cómo se juega**

- Misma pelota, mismo agarre y misma pelea que el arco (`arco.js` con el tipo `'cesta'`).
- A la derecha hay un aro elevado con tablero, y un defensor debajo.
- **Tiro en salto:** con la pelota en la mano, saltá (X, G, ✕) y apretá el agarre en el aire (C, H, ○).
  Mirando al aro, la pelota sale en globo hacia el aro. Muy lejos (más de 5 pasos) o muy cerca, se desvía.
  Desde el piso, el agarre hace un pase recto que pasa por debajo del aro y no encesta.
- **Solo cuenta la bajada:** la pelota tiene que pasar por el aro de arriba hacia abajo. Una pelota que sube
  por el aro no cuenta, y cada tiro cuenta una sola vez. El tablero la devuelve y el borde del aro la hace rebotar.
- **El defensor** sigue la pelota en profundidad y salta para tapar cualquier tiro que pase cerca. Un golpe lo
  marea (4 s jugando solo, 2,4 s de a dos) y mientras tanto no tapa.
- **De a dos,** cualquiera puede distraer al defensor o encestar: uno lo marea y el otro tira.
- Tres cestas abren el paso.

**Reglas que se prueban**

| Regla | Prueba |
|---|---|
| Agarrar; el pase desde el piso no encesta | `evidencia/2026-12-31/MG-02/cesta.cjs` |
| El defensor atento tapa; un golpe lo marea; con el defensor mareado, el tiro en salto entra | ídem |
| Subir por el aro no cuenta, bajar sí, una sola vez por tiro | ídem |
| El tablero devuelve la pelota; el borde del aro rebota y no cuenta | ídem |
| Pausa, reintento en 0, victoria; no toca la partida guardada | ídem |
| 2J: J1 marea y J2 encesta, y al revés | ídem |
| 1J y 2J ganan con teclas reales (1J ≈ 41 s, 2J ≈ 13 s, sin derrotas) | `evidencia/2026-12-31/MG-01/jugar-arco.cjs <repo> 1 - cesta` |

**Arte provisorio:** el aro, la red, el tablero y el poste se dibujan con código. Faltan el arte final con Layer
y poses del defensor para saltar a tapar y para el mareo.

**Falta decidir:** en qué zona de la campaña va y si conviene subirle la dificultad (más distancia o un segundo
defensor en 2J).

![1J](evidencia/2026-12-31/MG-02/cesta-1j.jpg)
![Cesta](evidencia/2026-12-31/MG-02/cesta-tanto.jpg)

## MG-03 · Desafíos breves

Un marco común para bonus cortos dentro de una zona que ya existe (`desafios.js`), con dos desafíos de prueba.

**El marco (igual para todos)**

1. **Instrucciones:** título y dos líneas de cómo se juega. ABAJO prende o apaga el reloj; GOLPE empieza
   (un golpe apurado en el primer segundo no saltea el cartel).
2. **Juego,** con **reloj opcional:** con reloj, al acabarse el tiempo termina sin premio; sin reloj, espera.
3. **Resultado:** «¡LOGRADO! +puntos» (500 más 50 por segundo que sobró si había reloj, y poder lleno) o
   «¡CASI! SEGUÍ PELEANDO». **Fallar nunca hace perder el nivel.**
4. **Vuelta al combate:** llega la última oleada de la zona; al limpiarla, la zona se supera.

En 2J los dos suman, con menos fuerza cada uno: solo siempre se puede, de a dos es más fácil.

**El péndulo** (precisión) · El Taller (zona 14) · `Leon.html#pendulo`

- Golpeá cuando la pesa pasa por la franja dorada. Tres aciertos en seis intentos; cada acierto acelera el
  péndulo. Apurarse gasta intentos (cada héroe espera 0,35 s entre golpes).
- 2J: comparten los seis intentos, cualquiera puede acertar. Reloj: 24 s.

**El carro trabado** (pulsaciones) · El Mercado (zona 1) · `Leon.html#empujar` · reutiliza el dibujo de los carros de Pésaj

- Parate detrás del carro y golpeá una y otra vez: cada golpe lo empuja y, si parás, vuelve para atrás.
  Hay que llevarlo hasta la marca. Reloj: 18 s.
- Solo: a 5 golpes por segundo llega en unos 9 s; a 3 por segundo no alcanza. 2J: empujan juntos, con menos
  fuerza cada uno, y llegan en unos 3 s.

**Reglas que se prueban** (`evidencia/2026-12-31/MG-03/desafios.cjs`, 28 comprobaciones, dentro de `node pruebas.cjs`)

- Arranca con instrucciones y sin guardias; el golpe apurado no las saltea; ABAJO cambia el reloj; GOLPE empieza; en pausa el reloj no corre.
- Péndulo 1J logrado con teclas reales: premio y poder lleno; vuelve el combate; la zona se supera; no toca la partida guardada.
- Péndulo fallado (seis a destiempo o tiempo agotado): «casi», sin premio, y la zona sigue. Sin reloj, el desafío espera.
- Péndulo 2J: J1 y J2 se turnan y lo logran.
- Carro: lejos no empuja; si nadie empuja, vuelve; 1J a 5 golpes por segundo llega, a 3 no; 2J empujan juntos.

**Arte provisorio:** el péndulo, la franja, el cartel y la marca se dibujan con código. El carro usa el dibujo
provisorio de los carros de Pésaj. Faltan arte con Layer y una pose de empujar.

**Falta decidir:** en qué zonas de la campaña van, si los dos o más, y si el premio es este o otro (vida, casete).

![Instrucciones](evidencia/2026-12-31/MG-03/instrucciones.jpg)
![Péndulo](evidencia/2026-12-31/MG-03/pendulo-logrado.jpg)
![Carro 2J](evidencia/2026-12-31/MG-03/carro-2j.jpg)

## MG-04 · Variantes por época (de a una)

La tarea pide probar las variantes de a una, sobre el marco de MG-03. Primera: **la memoria con luces**.

**Las luces de la ventana** · La Ventana (zona 8, Judea, con la menorá de fondo) · `Leon.html#memoria`

- Cuatro lámparas de barro al fondo. Se prenden en orden («MIRÁ…»); después hay que repetirlo parándose junto
  a cada lámpara y golpeando («TU TURNO · 0 / 2»).
- Tres rondas: 2, 3 y 4 luces. Cada ronda conserva las luces anteriores y suma una.
- Una lámpara equivocada cuenta un error y se vuelve a mostrar la misma secuencia. Con tres errores se apagan:
  «¡CASI!», sin premio, y la zona sigue con su oleada.
- El reloj (30 s, opcional con ABAJO) solo corre mientras repetís, no mientras mirás.
- De a dos, cualquiera puede tocar la lámpara que sigue. Cada lámpara suena con una nota propia.
- Dura unos 15 a 25 s jugando bien.

**Pruebas:** `evidencia/2026-12-31/MG-04/memoria.cjs` (16 comprobaciones, dentro de `node pruebas.cjs`).
- Instrucciones; se muestran dos luces durante más de un segundo; mientras tanto el reloj no corre.
- Lejos de las lámparas no cuenta; el error repite la misma secuencia; acertar suma una luz y conserva las anteriores.
- 1J logrado con teclas reales; llega la oleada y la zona se supera; no toca la partida guardada.
- Tres errores: sin premio, sin perder el nivel. 2J: se turnan y lo logran.

**Arte provisorio:** lámparas, llamas y carteles dibujados con código; faltan lámparas de aceite con Layer.

**¿Dónde está el anillo?** (segunda variante) · Puerta del Rey (zona 5, Shushán, Purim) · `Leon.html#mascaras`

- Tres máscaras de Purim sobre pedestales. Una se levanta y muestra el anillo del rey («¡MIRÁ DÓNDE ESTÁ!»);
  después se mezclan de a pares, con la que pasa adelante tapando a la otra («SEGUILA…»).
- Al terminar de mezclar, golpeá la máscara que tiene el anillo («¿CUÁL ES?»). Antes no cuenta.
- Tres rondas: 3, 5 y 7 cambios, cada vez más rápidos. Un error muestra dónde estaba y repite la ronda con
  otra mezcla; tres errores terminan sin premio y la zona sigue.
- El reloj (20 s, opcional) solo corre mientras elegís. De a dos, cualquiera elige.

**Pruebas:** `evidencia/2026-12-31/MG-04/mascaras.cjs` (16 comprobaciones): la mezcla mueve las máscaras y el
anillo sigue bajo la misma; no se puede elegir antes; el reloj no corre mientras se mira; error y repetición;
1J logrado, oleada y zona superada; tres errores sin perder el nivel; 2J turnándose.

**Arte provisorio:** máscaras, anillo y pedestales dibujados con código.

**La estatua del camino** (tercera variante) · Vía Apia (zona 10, Roma) · `Leon.html#estatuas`

- Al empezar, los héroes van a la salida. Una estatua de mármol al fondo del camino da la espalda («¡AVANZÁ!»),
  tiembla para avisar («¡QUIETOS!», 0,55 s) y se da vuelta a mirar con los ojos rojos («TE ESTÁ MIRANDO…»).
- Mientras mira, el que se mueve (pasado un instante de gracia) vuelve a la salida («¡TE VIO!»). Quedarse
  quieto no cuenta. Las duraciones cambian al azar, pero el aviso siempre llega antes de mirar.
- Gana el primero que llega a la corona de laurel. Tres veces visto o 25 s sin llegar: sin premio, y la zona sigue.
- De a dos avanzan los dos; el que llega primero gana para los dos.

**Pruebas:** `evidencia/2026-12-31/MG-04/estatuas.cjs` (15 comprobaciones): el ciclo siempre pasa por el aviso;
quieto no cuenta; moverse mientras mira devuelve a la salida; 1J jugado con teclas reales (avanzar de espaldas,
frenar con el aviso); oleada y zona superada; tres errores y reloj sin perder el nivel; 2J.

**Arte provisorio:** la estatua, la corona y la mirada se dibujan con código; falta una estatua romana con Layer
(de espaldas y de frente).

**El piso que se rompe** (cuarta variante) · Los Recuerdos (zona 19, La Grieta) · `Leon.html#piso`

- Doce baldosas (4 × 3). Juntá cinco chispas, que aparecen de a una.
- Cada 1,7 s algunas baldosas tiemblan en rojo con una grieta (0,9 s de aviso) y se abren un rato (1,1 s).
  Con más chispas juntadas se abren más a la vez (de 2 a 4). La baldosa de la chispa nunca se abre.
- Caer en un hueco cuenta una vez y deja un instante a salvo. Tres caídas o 25 s: sin premio, y la zona sigue.
- De a dos, las chispas de los dos suman al mismo contador.

**Pruebas:** `evidencia/2026-12-31/MG-04/piso.cjs` (15 comprobaciones): ninguna baldosa se abre sin avisar; la
de la chispa nunca se abre; la caída cuenta una vez por hueco; 1J jugado con teclas reales esquivando huecos;
oleada y zona superada; tres caídas sin perder el nivel; 2J.

**Arte provisorio:** baldosas, grietas y chispa dibujadas con código sobre el fondo de Los Recuerdos.

**Las vasijas del muelle** (quinta variante) · Muelle del Nilo (zona 0, Egipto) · `Leon.html#vasijas`

- Seis vasijas de barro (3 × 2). Rompelas con GOLPE hasta juntar doce puntos; la dorada vale dos.
- La de tapa negra que tiembla, con pinzas que asoman, tiene un escorpión: romperla pica. Nunca hay dos a la vez.
- Cada vasija rota vuelve a aparecer en 0,7 s y crece durante 0,4 s; mientras crece no se puede romper, así un
  golpe repetido no pica por sorpresa.
- Tres picaduras o 25 s: sin premio, y la zona sigue. De a dos, los dos suman al mismo contador.

**Pruebas:** `evidencia/2026-12-31/MG-04/vasijas.cjs` (17 comprobaciones): aparecen las seis; nunca dos escorpiones;
barro +1, dorada +2, escorpión pica; la recién aparecida no se rompe; 1J jugado con teclas reales; oleada y zona
superada; tres picaduras sin perder el nivel; 2J.

**Arte provisorio:** vasijas, tapa, pinzas y pedazos dibujados con código.

### Las cinco variantes, para elegir

| Variante | Zona de prueba | Qué pide | Arte que falta (Layer) |
|---|---|---|---|
| Memoria con luces | La Ventana (8) | Memoria y orden | 4 lámparas de Janucá, prendidas y apagadas |
| ¿Dónde está el anillo? | Puerta del Rey (5) | Seguir con la vista | 3 máscaras de Purim, anillo, pedestal |
| La estatua del camino | Vía Apia (10) | Paciencia y reflejos | Estatua romana de espaldas y de frente, corona |
| El piso que se rompe | Los Recuerdos (19) | Moverse y leer avisos | Baldosa sana, agrietada y abierta, chispa |
| Las vasijas del muelle | Muelle del Nilo (0) | Velocidad y atención | Vasija de barro, dorada, con escorpión y rota |

Todas se pueden jugar solo y de a dos, y fallar nunca hace perder el nivel. **Falta que Gabriel elija** cuáles
quedan en la campaña y en qué zonas. **Decidido el 01/01: van los siete (MG-05, abajo).**

![Vasijas](evidencia/2026-12-31/MG-04/vasijas-tipos.jpg)

![Piso](evidencia/2026-12-31/MG-04/piso-aviso.jpg)

![Estatua](evidencia/2026-12-31/MG-04/estatua-mira.jpg)

![Máscaras](evidencia/2026-12-31/MG-04/mascaras-muestra.jpg)
![Mezcla](evidencia/2026-12-31/MG-04/mascaras-mezcla.jpg)

![Mirá](evidencia/2026-12-31/MG-04/memoria-mira.jpg)
![Tu turno](evidencia/2026-12-31/MG-04/memoria-1j.jpg)

## MG-05 · Los siete desafíos en la campaña

**Decisión de Gabriel (01/01):** «Ponelos los 7». Los cinco de MG-04 y los dos de MG-03 ya son parte de la campaña.

| Zona | Desafío |
|---|---|
| Muelle del Nilo (0) | Las vasijas del muelle |
| El Mercado (1) | El carro trabado |
| La Puerta del Rey (5) | ¿Dónde está el anillo? |
| La Ventana (8) | Las luces de la ventana |
| La Vía Apia (10) | La estatua del camino |
| El Taller (14) | El péndulo del taller |
| Los Recuerdos (19) | El piso que se rompe |

- **Cuándo aparece:** al final de su zona, con los guardias ya vencidos y el acertijo propio resuelto (los carros
  del mercado, el sello de La Ventana, las ruedas del Taller), antes de salir. Así no cambia ninguna pelea ni oleada.
  Mientras dura, lo que quedó del acertijo ya resuelto no se dibuja, para que no se mezcle con el desafío.
  Tampoco se dibujan los puntos de herramienta, y el humo de la Vía Apia y Los Recuerdos no lastima (MG-05-HUMO).
- **Opcional:** en las instrucciones, **SALTO lo saltea** y se sigue hacia la salida sin premio. GOLPE lo empieza.
  Fallar nunca hace perder el nivel.
- **Una vez por visita:** si se saltea o se termina, no vuelve a aparecer en esa zona.
- **Dónde no aparece:** en Solo jefes, en las prácticas de época (`#practica-…`) y en la sala de herramientas.
  Las prácticas sueltas (`#vasijas`, `#memoria`, etc.) siguen igual: el desafío apenas empieza la zona.
- **Premio:** el de siempre, 500 puntos más 50 por segundo que sobre si el reloj está prendido, y el poder lleno.

**Pruebas:** `evidencia/2027-01-01/MG-05/campana.cjs`, en 1J y 2J:
- aparece el desafío correcto en cada una de las siete zonas y en ninguna otra;
- no aparece con guardias vivos ni antes de resolver el acertijo de la zona;
- SALTO lo saltea, no vuelve en la misma visita y después se sale;
- jugado da su premio;
- no aparece en Solo jefes ni en las prácticas de época.

El bot de la campaña (`prueba-egipto.cjs`) los saltea con SALTO; con `DESAFIOS=1` los juega, para medir el tiempo.

**Cuánto suman:** con Shlomi y la semilla 1, la campaña del bot pasa de 571,9 s (salteándolos) a 726,3 s (jugándolos):
unos 2,5 minutos más, casi todo por zonas donde el bot se queda sin tiempo (muelle +29 s, mercado +22 s, Puerta del Rey
+27 s, La Ventana +37 s, Los Recuerdos +27 s). Una persona que los juegue todos sumará entre 3 y 4 minutos; con eso la
primera partida queda en unos 23 a 29 minutos (estimación, falta medirla con alguien jugando).

![Mercado](evidencia/2027-01-01/MG-05/campana-zona1.jpg)
![Taller](evidencia/2027-01-01/MG-05/campana-zona14.jpg)
