# Los jefes · Diseño de gameplay y arte

**Estado: aprobado por Gabriel el 25/12.** Se implementa de a un jefe (JF-01 a JF-06). La base común, el Prefecto, Antíoco, el Relojero, la Inspectora y el Coleccionista ya están en el juego (`jefes.js`). JF-03 incorpora las peleas de Hamán y el faraón en `main.js` y `palacio.js`. Vale para la edición ilustrada (`Leon.html`). Los números son puntos de partida para ajustar jugando.

![Los siete jefes](evidencia/jefes/alineacion.jpg)

Las figuras son bocetos de silueta, no arte final. El faraón ya tiene su dibujo definitivo.

## Una fiesta por nivel

**Lista e historia aprobadas por Gabriel el 28/12. Programadas todas (28/12).** Se suma a las peleas que ya están en `jefes.js` y `palacio.js`: no reemplaza sus actos, ventanas ni vida.

| Nivel | Fiesta | Jefe | Su momento en la pelea | Qué falta sobre lo que ya está |
|---|---|---|---|---|
| Egipto | Pésaj | Faraón | Se robó el afikomán. Mano a mano en el palacio y batalla final en el Mar Rojo | FI-01 y FI-07, ya programadas |
| Shushán | Purim | Hamán | Lo nombran, se hace ruido y queda mareado | Nada, ya está |
| Judea | Janucá | Antíoco | Apaga las luces del patio. Cada caída suya prende una, hasta ocho | FI-02, ya programada |
| Roma | Lag BaOmer | Turno Rufo | Se prende una fogata y los alumnos de Rabí Akiva le tiran flechas desde el monte | FI-03, ya programada |
| Jerusalén | Shabat | Relojero | Adelanta el sol para que no se llegue a las velas | FI-04, ya programada |
| Montevideo | Sucot | Inspectora | No deja subir con el lulav y el etrog. Sellazos y valijas | FI-05, ya programada |
| La Grieta | Simjat Torá | Coleccionista | Los que recibieron ayuda hacen una ronda y se lo devuelven al jugador | FI-06, ya programada |

Los detalles que siguen son propuesta de diseño, a ajustar jugando.

- **FI-01 · Faraón en el palacio.** Programado (28/12) en `faraon.js`. Los tres impactos con guardias siguen igual. Al tercero baja del trono con el afikomán y pelea mano a mano, sin escolta: 340 de vida (560 de a dos), golpe de cerca y embestida por una fila marcada. Si se lo esquiva, queda mareado 2,4 s. Con media vida avisa menos y descansa menos. Vencido, se escapa con el afikomán hacia el mar. [Capturas](evidencia/2026-12-28/FI-01-palacio.jpg).
- **FI-07 · Batalla final en el Mar Rojo.** Idea de Gabriel (28/12), con el faraón adelante y de espaldas, como Shredder en Tortugas Ninja 4. Programado en `mar.js`. [Capturas](evidencia/2026-12-28/FI-07-mar.jpg).
  - **Escena de entrada**, sin control y salteable con Enter o un toque: llegan caminando, la cámara se acerca, Moshé extiende la mano, el mar se abre, las familias cruzan. La cámara retrocede y aparece el carro. Dura unos 7 s.
  - **Pelea:** hay que agarrar guardias y lanzarlos a cámara contra el carro, estando enfrente. Son 9 golpes (12 de a dos). Cada tercio rompe algo: una rueda, la otra y las riendas. Acá se puede caminar con el guardia agarrado.
  - **Ataques:** látigo por una fila y lanzas donde está el jugador. Con más daño encadena dos o tres. También voltean a los guardias.
  - **Final:** el carro queda clavado, el afikomán vuelve y se corre a la orilla. El mar se cierra al cambiar de zona, sin mostrar a nadie en el agua.
- **FI-02 · Antíoco.** Programado (28/12) en `luces.js`. Ocho lámparas de aceite en el atrio. Al llegar las apaga y el patio oscurece; los personajes siguen a pleno color. Por cada octavo de vida que pierde, cerca de un combo entero, cae y se prende una, de derecha a izquierda y cada una con una nota más aguda. La octava se prende al vencerlo y recién ahí se puede avanzar. Las luces no dan ventaja, no reciben golpes ni sirven de arma: solo se miran. [Capturas](evidencia/2026-12-28/FI-02-luces.jpg).
- **FI-03 · Turno Rufo.** Programado (28/12) en `fiestas.js`. Es el Prefecto con nombre propio: el gobernador romano que la tradición recuerda como perseguidor de Rabí Akiva. En el código sigue la clave `PREFECTO`. En los actos 2 y 3 hay una fogata sin encender al fondo. Con C se prende, los alumnos de Rabí Akiva aparecen sobre el muro y a los 0,8 s llueven flechas en la zona celeste. Si él está ahí, queda mareado 2,4 s; la escolta también las recibe. Una vez por acto. No lastima a los jugadores. Es ayuda opcional. [Capturas](evidencia/2026-12-28/FI-03-a-06.jpg).
- **FI-04 · Relojero.** Programado (28/12) en `fiestas.js`. El fondo va de la tarde al anochecer. Cada vez que rebobina adelanta el sol; cada acto ganado se lo hace retroceder. Al vencerlo se prenden las dos velas en la ventana, con el sol todavía visible, y recién después anochece: «¡SHABAT SHALOM!». **No hay derrota por tiempo:** el sol nunca termina de bajar durante la pelea.
- **FI-05 · Inspectora.** Programado (28/12) en `fiestas.js`. Al empezar sella «NO SUBE» en el cartel del lulav y el etrog. La pelea no cambia. Al vencerla el sello cambia a «¡PASE!» y los personajes suben solos al ómnibus. El lulav y el etrog no se golpean ni se usan para golpear.
- **FI-06 · Coleccionista.** Programado (28/12) en `fiestas.js`. En el acto 3, un personaje de cada época baila en ronda alrededor de la arena. Si un golpe lo empuja hacia el borde, la ronda lo devuelve mareado 2,4 s para seguir el combo. Descansa 5 s entre vez y vez. La ronda no recibe daño. Los rollos de la Torá no aparecen dentro del combate.

**A cuidar.** Menorá, velas, lulav, etrog y Torá nunca son armas ni blancos. La persecución romana se cuenta con respeto, sin escenas de castigo.

### La historia de Egipto

Usa las cuatro zonas que ya existen, sin agregar ninguna.

1. **La mesa.** Séder en lo de la bobe Raquel. Llega el momento del afikomán y no está. Desde el casete se oye una risa: se lo llevaron a Egipto.
2. **El muelle.** Bórem y Shlomi caen junto al Nilo y ven a los guardias llevándoselo.
3. **El mercado.** Ayudan a una familia que sale apurada, con la masa sin leudar (PE-01, ya está). Ahí se ve de dónde viene la matzá.
4. **El palacio.** El faraón tiene el afikomán en la mano: «De acá no sale nadie, y esto tampoco». Lo vencen, pero se escapa.
5. **El mar.** El mar se abre, el faraón los persigue en su carro y ahí recuperan el afikomán. Cruzan con la familia. El Coleccionista se queda con la cinta y hay que seguirlo a Shushán.

El afikomán es una costumbre del Séder, no parte del relato de la salida de Egipto. Por eso sale de la mesa de hoy y viaja en el tiempo, como pide [DESAFIOS-TEMATICOS.md](DESAFIOS-TEMATICOS.md).

**Sin resolver:** en el capítulo 1 del [guion](Guion.md) la mesa es una noche de lluvia cualquiera y lo robado es la cinta. Habría que hacer que esa noche sea el Séder y que falten las dos cosas. El guion no se cambió.

## Qué hay que resolver

Hoy se les gana sin entenderlos. Un jugador automático que solo se acerca y mantiene golpe, sin esquivar, tarda esto en vaciar cada barra:

| Jefe | Segundos | Golpes recibidos (se cae con 8) |
|---|---|---|
| Hamán, las 3 máscaras | 6,4 a 11,5 | 0 a 2 |
| Antíoco | 9,0 a 9,5 | 1 a 3 |
| Prefecto | 4,4 a 6,9 | 1 a 2 |
| Relojero | 6,2 a 9,4 | 1 a 3 |
| Inspectora | 4,8 a 7,0 | 0 a 1 |
| Coleccionista, las 3 fases | 6,1 a 9,5 | 2 a 3 |

Medido con [medir.cjs](evidencia/jefes/medir.cjs), en individual, con Bórem y Shlomi, con y sin poder. La escolta estaba presente. Contra Hamán, el jugador automático ya sabe cuál es el verdadero, así que una persona tarda más. El faraón no se midió. Además:

- La Inspectora bloquea el golpe repetido, pero no tiene ningún ataque propio.
- Antíoco repite la misma embestida hasta el final.
- Todos usan el dibujo del guardia recoloreado.

## Primero, beat 'em up

Pedido de Gabriel: tienen que seguir siendo jefes de beat 'em up. Se ganan a piñas, patadas, saltos, agarres de la escolta y poder. Nada de acertijos ni de quedarse esperando. La idea de cada jefe es su **ataque especial**, no una condición para poder pegarle.

Así se juega cualquiera de ellos: entra con su escolta, camina hacia el jugador y pega de cerca. Se le puede pegar siempre que se lo alcance. Cada tanto avisa su ataque especial. Si se lo esquiva, queda mareado y entra el combo completo. Con menos vida, ataca más rápido y suma una variante.

| Jefe | Golpe de cerca | Ataque especial |
|---|---|---|
| Faraón | Pelea su guardia | Plagas |
| Hamán | Revés con la capa | Dobles y suertes. Se lo frena con ruido |
| Antíoco | Espadazo | Embestida con escudo |
| Prefecto | Lanzazo corto | Tres caídas seguidas |
| Relojero | Manotazo | Salto y aguja |
| Inspectora | Carpetazo | Sellazo |
| Coleccionista | Garra | Los de los demás |

## Reglas comunes

1. **Una idea por jefe.** Se aprende en el acto 1, se complica en el 2 y se da vuelta en el 3.
2. **Tres actos con tope.** Cada acto tiene unos 220 de vida (300 de a dos), a ajustar jugando. El daño que sobra no pasa al siguiente, así un poder no saltea una mecánica. El faraón conserva sus tres impactos.
3. **Aviso, ataque, ventana.** El aviso dura al menos 0,78 s. Después el jefe queda mareado entre 2 y 2,4 s y se le puede hacer el combo entero. El resto del tiempo recibe daño normal, pero los puños no le cortan el ataque.
4. **El aviso se lee sin color.** Zona con contorno en el piso, pose propia y, si hace falta, un número o un ícono. En los últimos 0,3 s el borde se pone continuo, como en las plagas.
5. **Un peligro por vez.** Mientras el jefe marca el piso, la escolta no ataca.
6. **Entre actos, 1,5 s de pausa.** El jefe cambia de pose, pierde una pieza y no lastima.
7. **De a dos ayuda, solo alcanza.** Todo se puede resolver con un jugador.
8. **Duración buscada:** 45 a 75 segundos. Es una estimación, falta medirla.

El daño por golpe sigue en 15.

## 1 · Faraón · El que no afloja

![Faraón](evidencia/jefes/1-faraon.jpg)

**Idea.** Aguantar la plaga y después lanzarle un guardia. Ya funciona. Se ajusta poco.

- **Granizo:** columna. **Langostas:** fila. **Oscuridad:** fila, y enseguida la de al lado.
- **Nuevo:** la plaga también voltea a los guardias que agarra. Atraerlos a la franja los deja listos para agarrar.
- **Sentido de la escena:** hoy el faraón levanta la mano cuando cae una plaga y parece que la lanza él. En el relato las plagas caen sobre Egipto. Propongo que ese gesto sea su negativa («¡No los dejo ir!») y aparezca antes. Durante la plaga se cubre.
- **Ventana:** el escudo caído, como hoy.
- **Arte:** falta solo la pose de cubrirse.

## 2 · Hamán · Tres máscaras

![Hamán](evidencia/jefes/2-haman.jpg)

**Ruido (idea de Gabriel).** En la lectura de la Meguilá se hace ruido cada vez que se nombra a Hamán. Propuesta: cada tanto sus guardias gritan «¡HAMÁN!» y el nombre aparece enorme en pantalla. Mientras está el cartel, C hace sonar la matraca (H para J2, «Agarrar» en táctil). El ruido deshace a los dobles y él se tapa los oídos, mareado: ahí entra el combo. Si no se llega a tiempo no pasa nada malo, la pelea sigue y el nombre vuelve. De a dos, si suenan las dos matracas, queda mareado más tiempo. Pose de arte que se suma: tapándose los oídos, en la celda de «Agotado».

**Idea.** Pegarle al que tiene sombra. Repite lo aprendido con el mensajero en las Calles de Shushán.

1. **Noche.** Tres iguales. La luz barre la pared y solo él proyecta sombra. Ya existe.
2. **Suertes.** Tira los *purim*. Titilan seis casillas y caen tres. Las otras tres son seguras.
3. **Amanecer.** Se cruzan de lugar una vez, a la vista. La sombra pasa al piso, larga y con la corona.

- **Error:** romper un doble suelta papel picado y adelanta el próximo ataque.
- **Ventana:** al pegarle al verdadero se le cae la máscara y queda descubierto 2,4 s.
- **De a dos:** uno sigue la sombra y el otro limpia dobles.
- **Cambio sobre [SHUSHAN.md](SHUSHAN.md):** se lo vence a golpes, no lanzándole guardias. El lanzamiento queda como sello del faraón.
- **Arte:** túnica púrpura, corona de tres puntas, antifaz marfil y dados. Villano vanidoso, sin rasgos étnicos exagerados. Ester no participa del combate.

## 3 · Antíoco · El escudo

![Antíoco](evidencia/jefes/3-antioco.jpg)

**Idea.** Mientras embiste, de frente rebota. Se lo esquiva y choca. El resto del tiempo se pelea normal.

1. **Embestida.** Marca una fila y la corre entera. Choca contra la columna y suelta el escudo.
2. **Ida y vuelta.** Rebota y vuelve por la fila donde está el jugador. Recién choca en la segunda.
3. **Falange.** Dos soldados y él cubren filas y dejan un solo hueco. El hueco cambia cada vez.

- **Atajo:** lanzarle un guardia por delante también le baja el escudo.
- **Ventana:** 2,4 s sin escudo.
- **De a dos:** uno lo atrae y el otro espera junto a la columna.
- **Arte:** escudo redondo enorme con un sol, bronce y verde, casco con cresta. La menorá y la lámpara no se usan como arma ni como blanco.
- **A cuidar:** la tropa de Roma enseña que la patada rompe el escudo. El de Antíoco no se rompe así, por eso tiene que verse mucho más grande y de bronce macizo.

## 4 · Prefecto · Uno, dos, tres

![Prefecto](evidencia/jefes/4-prefecto.jpg)

**Idea.** Esquivar tres caídas y castigarlo. Cae sobre las columnas marcadas y después queda expuesto.

1. **Uno por vez.** I, II y III, cada una donde estaba el jugador. Ya existe.
2. **La orden.** Muestra las tres juntas y cae en ese orden. El lugar seguro es donde ya cayó.
3. **El que vuelve.** Caen de a dos y el corredor libre cambia.

- **Ventana:** tras la III, la lanza queda clavada y tarda 2,4 s en sacarla.
- **De a dos, acto 3:** una marca sigue a un jugador. Si el compañero lo toca, la toma en su lugar. Es el capítulo 7: «Yo me quedo en su lugar». Solo, la marca se agota al tercer golpe.
- **Arte:** lanza y estandarte altísimos, cresta transversal roja, armadura de placas. Sin cruces ni escenas de castigo.

## 5 · Relojero · La cuerda

![Relojero](evidencia/jefes/5-relojero.jpg)

**Idea.** Es un autómata y se le acaba la cuerda. Cuatro muescas en el pecho muestran cuánto le queda. Cada ataque gasta una.

1. **El salto.** Cae donde estaba el jugador. Ya existe. Se suma una onda que se salta.
2. **La aguja.** Se planta y barre en redondo. Se salta o se sigue el giro.
3. **Rebobinar.** Deja una silueta donde estaba hace 3 s y vuelve ahí. Conviene esperarlo.

- **Ventana:** sin cuerda se frena 2,4 s. Pegarle a la llave de la espalda la alarga a 3 s.
- **De a dos:** uno lo distrae y el otro va a la llave.
- **Historia:** quiere borrar el error de la cinta. Rebobinar es justo lo que hace en el capítulo 8.
- **Arte:** cuerpo de reloj, patas finas, aguja gigante por brazo y llave atrás. Bronce y marfil, sin símbolos religiosos.

## 6 · Inspectora · El sello

![Inspectora](evidencia/jefes/6-inspectora.jpg)

**Idea.** Pelea pesada, a sellazos. Bloquea si se repite siempre el mismo golpe, así que conviene completar el combo y mezclar patadas.

1. **Sellazo.** Levanta el sello y golpea el piso delante de ella.
2. **Sello, sello, sello.** Tres sellazos seguidos avanzando, mientras entran inspectores.
3. **Andén.** Lo mismo, con valijas que cruzan por una fila anunciada. También voltean a su escolta.

- **Ventana:** el sello queda pegado al piso 2,4 s y ella tira para sacarlo.
- **De a dos:** uno la hace fallar y el otro pega por atrás.
- **Arte:** uniforme azul, gorra, anteojos y un sello del tamaño de un martillo. Humor de oficina, no crueldad.

## 7 · El Coleccionista · La armadura vacía

![Coleccionista](evidencia/jefes/7-coleccionista.jpg)

**Idea.** La pelea más larga. Usa los ataques de los demás jefes, uno por acto.

1. **Máscara y sombra.** Los dobles de Hamán, más rápidos.
2. **Vitrinas.** Tres caídas como el Prefecto. Al que toca lo encierra en vidrio. Sale pulsando golpe cinco veces, o con uno del compañero.
3. **Salto y aguja.** Los ataques del Relojero, encadenados.

- **Remate:** al vaciarse la barra queda tambaleando y aparece «¡DOS GOLPES!». Dos piñas lo abren, en cámara lenta. Son la señal de la bobe Raquel. No hay que esperar ni contar.
- **De a dos:** un golpe cada uno, o los dos del mismo.
- **Quién es:** Dani ya soltó el reloj en el capítulo 9 y la armadura sigue sola. No se le pega a Dani.
- **Cambio:** las tres fases actuales pasan de casi iguales a tres peleas distintas.
- **Arte:** cabeza de casete con dos carretes por ojos, pecho de vitrina con la máscara, la lanza y el reloj, capa de cinta. En cada acto se apaga uno de los tres objetos. Al abrirse no hay nadie adentro.

## Arte · Guía para ART-02

**No generar conceptos nuevos.** ChatGPT ya hizo seis láminas en Layer, una por pareja de enemigo y jefe (ART-02). Esas láminas mandan en rostro, vestuario y estilo. No están en el repositorio y no se compararon con estos bocetos. De acá se toman las poses, las alturas y los objetos que el gameplay necesita: dados, escudo que se suelta, lanza que se clava, llave en la espalda, sello y pecho de vitrina.

Propuesta para el paso siguiente, las hojas animadas de los jefes, en este orden: `arte/jefe-haman.png`, `jefe-antioco.png`, `jefe-prefecto.png`, `jefe-relojero.png`, `jefe-inspectora.png` y `jefe-coleccionista.png`. Parar después de la primera para que Gabriel apruebe el estilo.

**Formato**

- PNG con transparencia real, 1024 × 2048, 2 columnas × 4 filas, celdas de 512 × 512, sin líneas ni texto.
- Mirando a la izquierda, como `arte/guardia.png`. Suelas en y = 488 y cadera en x = 256 de cada celda. 12 px libres en los bordes.
- La figura con su accesorio entra completa en la celda y mantiene la misma escala en las ocho.
- Referencia de estilo: `arte/rey.png` y `arte/guardia.png`. Mismo trazo, sombreado y luz dorada de contorno.

| Celda | Pose | Tiene que decir |
|---|---|---|
| 1 | Espera | Quién es |
| 2 | Paso A | |
| 3 | Paso B | |
| 4 | Aviso | «Cuidado», distinta de la espera aun en negro |
| 5 | Ataque | Dirección clara |
| 6 | Agotado | «Ahora pegame» |
| 7 | Impacto | |
| 8 | Derrota | Rendido o desarmado, sin sangre |

| Jefe | Altura en juego (guardia = 210) | Aviso | Agotado | Pieza suelta |
|---|---|---|---|---|
| Hamán | 265 | Dados en alto | Sin máscara, tapándose los oídos | Dado y máscara |
| Antíoco | 250, casco 290 | Agachado tras el escudo | Escudo caído, mareado | Escudo |
| Prefecto | 280, lanza 312 | Lanza en alto | Tirando de la lanza clavada | Lanza |
| Relojero | 300 | Piernas comprimidas | Doblado, brazos colgando | Aguja y llave |
| Inspectora | 240, sello 326 | Sello sobre la cabeza | Papeles volando | Sello y valija |
| Coleccionista | 290 | Capa de cinta abierta | Carretes detenidos | Vitrina |

Las piezas sueltas van juntas en `arte/jefes-piezas.png`, 1536 × 1024, celdas de 512 × 512, dos por celda si hace falta. Entregar también los seis juntos en silueta negra. Tienen que reconocerse como en [este boceto](evidencia/jefes/siluetas.jpg).

**Texto base para cada hoja, junto con su concepto de Layer como referencia:** «Personaje original de beat 'em up arcade dibujado a mano, contorno negro grueso, sombreado de historieta, luz dorada de contorno, cuerpo entero, fondo transparente. [Descripción de la sección *Arte* del jefe]. Paleta de su lámina. Respetable, sin sangre ni caricatura étnica.»

Paletas: Hamán `#8b2f6b #4b1d5e #f2b134 #2aa8a0` · Antíoco `#1f6b52 #c98a35 #e9dfc7 #a4452f` · Prefecto `#a51d30 #b9c3cf #8a5630 #f2b134` · Relojero `#8a5a2c #f2b134 #fbeecb #2d8fa3` · Inspectora `#3c5a8c #26324f #d5423b #fbeecb` · Coleccionista `#59619a #2a1f57 #59f5ea #fbeecb`.

## Reparto y orden

- **Tropa común por época:** otra sesión de Claude (ENE-01, `tropas.js`). Este diseño no la toca. Las escoltas usan esos soldados.
- **Mecánicas que ya usa la tropa:** lanza recta, escudo que rompe la patada, barrido que se salta, proyectil y teletransporte por la espalda. Los jefes pueden ampliarlas, no copiarlas. La que más se acerca es la aguja del Relojero: tiene que girar en redondo alrededor de él, para que convenga seguir el giro y no solo saltar.
- **Fondos:** Codex (ART-01), ya integrados.
- **Jefes, código:** JF-01 a JF-06 en [PENDIENTES.md](PENDIENTES.md), después de integrar ENE-01 porque ambos cambian `main.js`. Conviene un módulo propio, `jefes.js`.
- **Jefes, arte:** ChatGPT con Layer, dentro de ART-02. No frena el código: se puede jugar con los dibujos provisorios.

**Listo cuando:** el jugador automático que no esquiva pierde contra cada jefe, uno que respeta los avisos gana en 45 a 75 s, y se completa con Bórem, con Shlomi y de a dos.

Las láminas se regeneran con `node evidencia/jefes/laminas.cjs`.

## JF-03 en juego

- **Faraón.** La negativa antecede a la plaga. El granizo marca una columna, las langostas una fila y la oscuridad dos filas consecutivas. Las dos filas cuentan como una sola plaga. Un guardia alcanzado queda aturdido 1,5 s. Agarralo y lanzalo al caer el escudo. [Granizo](evidencia/jf03/granizo.jpg).
- **Hamán.** Cada máscara tiene 180, 195 o 210 PV, más 70 en cooperativo. Al acertar un golpe queda visible 2,4 s. En [Noche](evidencia/jf03/noche.jpg) mirá la pared. En [Suertes](evidencia/jf03/suertes.jpg) hay tres casillas seguras y tres con cruz. El borde se vuelve continuo en los últimos 0,3 s. En [Amanecer](evidencia/jf03/amanecer.jpg) seguí el intercambio y buscá la corona en el piso.
- **Matraca.** Con las manos libres, al aparecer el cartel de Hamán, C, H o Agarrar disuelven a los dobles libres. El ruido lo frena 2,4 s. Si ambos jugadores participan en el mismo aviso, el segundo activa 3,6 s de aturdimiento. [Dúo](evidencia/jf03/matraca.jpg). Ignorar el aviso permite seguir peleando.
- **Arte pendiente.** El faraón reutiliza la reacción del impacto. El mareo de Hamán se señala con estrellas. Faltan las poses específicas de cubrirse y taparse los oídos.

Después de `python3 build.py`, ejecutar `node prueba-palacio.cjs` para probar eventos y selección con un reloj controlado. Este ensayo fuerza el cierre de cada práctica para comprobar el regreso y el guardado. No simula siete victorias reales. `node prueba-shushan.cjs` simula los combates desde el mar en ambas modalidades.
