// FI-07 · Batalla final de Egipto en el Mar Rojo.
// El faraón persigue en su carro, de espaldas y pegado a la cámara. Los guardias
// lanzados a cámara le pegan a él. Cada tercio de los golpes rompe algo del carro.
// Fases: camina, abre, persigue (escena, sin control), pelea, clavado y orilla.
import {afikoman} from './faraon.js'
const ESCENA={camina:2,abre:3.2,persigue:2}
export const ALTO=52,FONDO=.55,PUNTERIA=2.6
const mover=(a,b,u)=>a+(b-a)*u
const suave=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)}
export function nuevoMar(players){
 return {fase:'camina',t:0,x:0,reloj:0,golpes:0,max:players>1?12:9,libre:0,sacude:0,ataque:null,prox:2,turno:0,apertura:0,alto:0,caballos:0}
}
export const enEscena=m=>!!m&&m.fase in ESCENA
export const actoMar=m=>Math.min(3,Math.floor(m.golpes*3/m.max))
export function saltarEscena(m){if(enEscena(m)&&(m.fase!=='camina'||m.t>.4)){m.fase='persigue';m.t=ESCENA.persigue}}
// Los jugadores caminan solos hasta el medio de la orilla.
export function caminar(m,a,d){
 const meta=[-2.7,2.7][a.id],falta=meta-a.x,paso=Math.min(Math.abs(falta),4.2*d)
 a.atk=a.vx=a.roll=0;a.x+=Math.sign(falta)*paso;a.z+=((a.id?-.6:-1)-a.z)*Math.min(1,2*d)
 a.walk=paso>.001?Math.sin(m.reloj*14):0
 if(paso>.001)a.dir=Math.sign(falta)||1
 else if(m.fase==='persigue')a.dir=a.x>0?-1:1
}
function lista(m,h,r){
 const n=actoMar(m),fila=m.turno++%2===0
 const uno=(tipo,at)=>({tipo,at})
 if(fila)return n<2?[uno('latigo',1.15)]:[uno('latigo',1.05),uno('latigo',1.95)]
 return n<1?[uno('lanza',1.1)]:n<2?[uno('lanza',1.05),uno('lanza',1.9)]:[uno('lanza',1),uno('lanza',1.8),uno('lanza',2.6)]
}
const DENTRO={latigo:(o,g)=>o.y<.52&&Math.abs(o.z-g.z)<.75,lanza:(o,g)=>o.y<.65&&Math.abs(o.x-g.x)<1.15}
// Devuelve lo que pasó para que main.js ponga sonido y carteles.
export function avanzarMar(m,d,vivos,foes,hit,r,ahora){
 m.reloj+=d;m.t+=d
 m.libre=Math.max(0,m.libre-d);m.sacude=Math.max(0,m.sacude-d)
 if(m.fase==='abre')m.apertura=suave((m.t-.7)/1.9)
 if(enEscena(m)){
  if(m.fase==='persigue')m.alto=ALTO*suave(m.t/1.4)
  if(m.t<ESCENA[m.fase])return null
  m.t=0
  if(m.fase==='camina'){m.fase='abre';return 'abre'}
  if(m.fase==='abre'){m.fase='persigue';m.apertura=1;return 'persigue'}
  m.fase='pelea';m.alto=ALTO;m.apertura=1;return 'pelea'
 }
 if(m.fase==='clavado'){
  if(m.t<2.8)return null
  m.fase='orilla';m.t=0;return 'orilla'
 }
 if(m.fase==='orilla'){m.alto=ALTO*(1-suave(m.t));return null}
 if(!vivos.length)return null
 if(!m.ataque){
  // Se mueve de un lado al otro: hay que alinearse para acertarle.
  m.vaiven=(m.vaiven||0)+d*(.55+.12*actoMar(m));m.x=3.1*Math.sin(m.vaiven)
  if((m.prox-=d)>0)return null
  m.ataque={plan:lista(m),t:0,i:0}
  apuntar(m,vivos,r);return 'aviso'
 }
 const k=m.ataque;k.t+=d
 const g=k.plan[k.i]
 if(k.t<g.at)return null
 for(const h of vivos)if(DENTRO[g.tipo](h,g))hit(h,14,h.x<(g.x??m.x)?-1:1,.8)
 // También voltea a sus guardias: quedan listos para agarrar.
 for(const e of foes)if(e.hp>0&&!e.caught&&!e.fly&&DENTRO[g.tipo](e,g)){
  e.stun=1.5;e.wind=e.atk=e.vx=e.dash=0;e.pending=null;e.down=ahora+.64
 }
 m.eco={...g,t:m.reloj}
 if(++k.i<k.plan.length)apuntar(m,vivos,r)
 else{m.ataque=null;m.prox=[2.3,1.9,1.6][Math.min(2,actoMar(m))]}
 return g.tipo
}
function apuntar(m,vivos,r){
 const k=m.ataque,g=k.plan[k.i],h=vivos[Math.floor(r()*vivos.length)]
 g.desde=k.i?k.plan[k.i-1].at:0
 if(g.tipo==='latigo')g.z=Math.max(-3,Math.min(.2,h.z));else g.x=Math.max(-6,Math.min(6,h.x))
}
// Un guardia lanzado llega a la cámara. Solo cuenta si el carro está enfrente.
export function golpeMar(m,desde){
 if(m.fase!=='pelea')return null
 if(Math.abs(desde-m.x)>PUNTERIA)return 'lejos'
 if(m.libre>0)return 'cubierto'
 const antes=actoMar(m)
 m.golpes++;m.libre=.9;m.sacude=.6
 if(m.golpes>=m.max){m.fase='clavado';m.t=0;m.ataque=null;m.suelta=m.reloj;return 'final'}
 const n=actoMar(m)
 return n>antes?['','rueda','ruedas'][n]:'golpe'
}
// Acercamiento en la escena: de la orilla al horizonte y de vuelta.
export function camaraMar(c,m){
 let z=1,y=360
 if(m?.fase==='camina')z=1+.12*suave(m.t/2)
 else if(m?.fase==='abre')z=mover(1.12,1.75,suave(m.t/1.3)),y=mover(360,395,suave(m.t/1.3))
 else if(m?.fase==='persigue')z=mover(1.75,1,suave(m.t/1.2)),y=mover(395,360,suave(m.t/1.2))
 if(z===1)return
 c.translate(640,y);c.scale(z,z);c.translate(-640,-y)
}
export function marcasMar(c,m,Y){
 const k=m.ataque;if(!k)return
 const g=k.plan[k.i],falta=g.at-k.t,u=1-falta/(g.at-g.desde),tarde=falta<.3
 const r=g.tipo==='latigo'?[0,Y({z:g.z})-25,1280,50]:[640+g.x*74-85,Y({z:-3.3})-14,170,Y({z:FONDO})-Y({z:-3.3})+34]
 c.save();c.fillStyle=tarde?'#d0103acc':'#7a0c2eaa';c.fillRect(...r)
 c.strokeStyle='#ffe77b';c.lineWidth=tarde?6:4;c.setLineDash(tarde?[]:[14,10]);c.strokeRect(...r);c.setLineDash([])
 c.fillStyle='#ffe77b'
 if(g.tipo==='latigo')for(let i=0;i<5;i++){const x=(i+u)*256,y=r[1]+25;c.beginPath();c.moveTo(x,y-13);c.lineTo(x+22,y);c.lineTo(x,y+13);c.fill()}
 else{const x=640+g.x*74,y=r[1]+r[3]/2;c.lineWidth=5;c.beginPath();c.arc(x,y,28,-Math.PI/2,-Math.PI/2+Math.PI*2*u);c.stroke();c.fillRect(x-3,y-15,6,30);c.fillRect(x-15,y-3,30,6)}
 c.restore()
}
const F='#160e2d',O='#f0b32c',O2='#a8641b',A='#1f3f9d',R='#a5162f',R2='#6d0d25',P='#b96a35',P2='#8a4623'
const pinta=(c,d,f,l=5)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=F;c.lineWidth=l;c.stroke(p)}}
// Moshé, de espaldas y a la distancia, con la vara en alto. Figura simple y sobria.
export function moshe(c,m,t){
 if(!['camina','abre','persigue'].includes(m.fase))return
 const lejos=m.fase==='camina'?0:m.fase==='abre'?suave((m.t-2.3)/1.6):1
 const x=640,y=mover(438,372,lejos),s=mover(.62,.16,lejos),alza=m.fase==='abre'?suave(m.t/.7):+(m.fase==='persigue')
 c.save();c.lineJoin=c.lineCap='round'
 // Las familias cruzan detrás de él, ya sobre el lecho seco.
 if(m.apertura>.75){
  c.globalAlpha=Math.min(1,(m.apertura-.75)*5)
  for(let i=0;i<16;i++){
   const px=640+(i%8-3.5)*11+(i>7?6:0),py=366+(i>7?9:0)+Math.abs(Math.sin(t*6+i))*1.6,h=i%3===1?11:17
   c.fillStyle=['#4b2349','#31406b','#6d3140','#2b5561'][i%4]
   c.beginPath();c.ellipse(px,py-h*.4,3.8,h*.45,0,0,7);c.fill();c.beginPath();c.arc(px,py-h,3,0,7);c.fill()
  }
  c.globalAlpha=1
 }
 c.translate(x,y);c.scale(s,s)
 c.fillStyle='#3d1b3355';c.beginPath();c.ellipse(0,4,70,10,0,0,7);c.fill()
 const v=5*Math.sin(t*5)
 // Vara, en la mano derecha; sube con el brazo.
 c.save();c.translate(mover(50,92,alza),mover(-96,-196,alza));c.rotate(mover(.04,.2,alza))
 pinta(c,'M-5 104 L-4 -78 Q-2 -104 20 -98 Q34 -88 22 -76 L15 -82 Q18 -88 10 -88 Q6 -86 6 -74 L6 104Z','#8a5527',5);c.restore()
 // Manga y mano: izquierda extendida, derecha con la vara.
 for(const [k,mx,my] of [[-1,mover(54,112,alza),mover(-78,-168,alza)],[1,mover(50,92,alza),mover(-92,-190,alza)]]){
  const X=k*mx
  pinta(c,`M${k*22} -146 Q${k*(mx*.6)} ${mover(-140,-186,alza)} ${X} ${my-11} L${X+k*4} ${my+12} Q${k*(mx*.7)} ${mover(-84,-132,alza)} ${k*32} -108Z`,k<0?'#cdb283':'#e0cb9c')
  c.beginPath();c.arc(X+k*5,my,10,0,7);c.fillStyle=P;c.fill();c.strokeStyle=F;c.lineWidth=4;c.stroke()
 }
 // Túnica, manto con franjas y cinto.
 pinta(c,`M-37 -146 Q0 -160 37 -146 L${56+v} -4 Q0 12 ${-54+v} -4Z`,'#d9c193')
 pinta(c,`M4 -152 L37 -146 L${56+v} -4 Q34 6 12 7Z`,'#b99a68',0)
 pinta(c,`M-37 -146 Q0 -160 37 -146 L${47+v*.6} -48 Q0 -26 ${-47+v*.6} -48Z`,'#8c3b34')
 pinta(c,`M-43 -84 Q0 -64 43 -84M-45 -66 Q0 -46 45 -66`,null,5)
 c.strokeStyle='#e8c37a';c.lineWidth=5;c.beginPath();c.moveTo(-43,-75);c.quadraticCurveTo(0,-55,43,-75);c.stroke()
 pinta(c,`M-22 -40 L${-26+v} 0M2 -36 L${3+v} 4M25 -40 L${29+v} 0`,null,3)
 // Cabeza con turbante, canas a los costados.
 pinta(c,'M-25 -168 Q-34 -140 -22 -136 L22 -136 Q34 -140 25 -168Z','#e9e6df',4)
 pinta(c,'M-28 -166 Q-34 -204 0 -207 Q34 -204 28 -166 Q0 -152 -28 -166Z','#f4e8cd')
 pinta(c,'M-28 -178 Q0 -162 28 -178M-22 -194 Q4 -182 26 -190',null,4)
 c.restore()
}
// El carro y el faraón, vistos desde atrás. Provisorio por código.
export function carro(c,m,t){
 if(!['persigue','pelea','clavado'].includes(m.fase))return
 const sube=m.fase==='persigue'?suave((m.t-.5)/1.1):1
 const n=actoMar(m),fin=m.fase==='clavado',hunde=fin?suave((m.t-1.7)/1):0
 const trote=fin?0:5*Math.sin(t*17)*(1-.25*n),golpe=m.sacude>0?Math.sin(m.sacude*55)*13*m.sacude/.6:0
 const g=m.ataque?.plan[m.ataque.i],carga=g?1-(g.at-m.ataque.t)/(g.at-g.desde):0
 const eco=m.eco&&m.reloj-m.eco.t<.24?1-(m.reloj-m.eco.t)/.24:0
 const x=640+m.x*74
 c.save();c.lineJoin=c.lineCap='round'
 // Golpe del látigo a lo ancho de la fila, o lanza que cae en la columna.
 if(eco&&m.eco.tipo==='latigo'){
  const y=539-m.alto+m.eco.z*31-18
  c.globalAlpha=eco;for(const [w,f] of [[17,F],[9,'#ffcf5a'],[3,'#fffbe0']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x+95,560);c.bezierCurveTo(x+220,y+70,1150,y+30,1180,y);c.bezierCurveTo(850,y-34,400,y+34,40,y);c.stroke()};c.globalAlpha=1
 }
 if(eco&&m.eco.tipo==='lanza'){c.save();c.translate(640+m.eco.x*74,440-120*(eco-.4));c.rotate(.1);pinta(c,'M-5 -170 H5 V40 H-5Z','#7a4a22',4);pinta(c,'M-15 38 L0 86 15 38Z','#dfe6ee',4);c.restore()}
 c.translate(x+golpe,690+trote+260*(1-sube)+230*hunde);c.scale(1.12,1.12)
 c.rotate((n>1?.075:n?-.05:0)+(fin?.06:0)+.012*Math.sin(t*9))
 // Caballos adelante; en el último impacto se sueltan y escapan.
 const suelto=fin?suave(m.t/1.2):0
 if(suelto<1)for(const lado of [-1,1]){
  c.save();c.globalAlpha=1-suelto;c.translate(lado*(104+330*suelto),-118-34*suelto+4*Math.sin(t*17+lado));c.scale(lado*.94,.94)
  pinta(c,'M-37 74 Q-46 10 -25 -26 Q-3 -42 21 -26 Q43 8 37 74Z','#efe3d3')
  pinta(c,'M-17 -22 Q-24 -72 -3 -92 Q20 -84 17 -22Z','#f8efe2')
  pinta(c,'M-15 -82 L-19 -107 -4 -92ZM4 -92 L17 -108 17 -80Z','#efe3d3',4)
  pinta(c,'M-6 -98 Q-16 -56 -7 -10 L7 -10 Q14 -54 5 -98Z',A,4)
  pinta(c,'M-2 -102 Q-24 -142 4 -150 Q24 -140 2 -102Z',R,4)
  pinta(c,'M-39 26 Q0 42 39 26 L39 40 Q0 56 -39 40Z',O,4)
  c.restore()
 }
 if(!fin)pinta(c,'M-60 -88 Q-90 -104 -104 -92M60 -88 Q90 -104 104 -92',null,6)
 // Ruedas: la izquierda cae con el primer tercio, la derecha con el segundo.
 for(const [i,lado] of [-1,1].entries()){
  const rota=n>i
  c.save();c.translate(lado*172,-14+(rota?26:0));c.scale(.42,1)
  if(rota)c.rotate(lado*.5)
  c.strokeStyle=F;c.lineWidth=29;c.beginPath();c.arc(0,0,82,0,rota?4.1:7);c.stroke()
  c.strokeStyle=O;c.lineWidth=17;c.beginPath();c.arc(0,0,82,.03,rota?4.05:7);c.stroke()
  for(let j=0;j<(rota?3:6);j++){c.save();c.rotate(j*Math.PI/3-(rota||fin?0:t*7));c.fillStyle=F;c.fillRect(-9,0,18,80);c.fillStyle=O2;c.fillRect(-4,0,8,76);c.restore()}
  c.fillStyle=O;c.beginPath();c.arc(0,0,20,0,7);c.fill();c.lineWidth=6;c.strokeStyle=F;c.stroke()
  c.restore()
 }
 // Capa y espalda.
 pinta(c,`M-74 -128 Q-122 -60 -${128+6*Math.sin(t*8)} 40 L${128+6*Math.sin(t*8+1)} 40 Q122 -60 74 -128Z`,R)
 pinta(c,'M-40 -112 Q-62 -30 -58 38M0 -106 V38M40 -112 Q62 -30 58 38',null,4)
 c.strokeStyle=R2;c.lineWidth=9;c.beginPath();c.moveTo(-84,-60);c.lineTo(-96,30);c.moveTo(84,-60);c.lineTo(96,30);c.stroke()
 // Brazo izquierdo con las riendas; el derecho arma el látigo o la lanza.
 pinta(c,'M-66 -122 Q-104 -112 -96 -72 L-74 -58 -56 -80Z',P)
 pinta(c,'M-97 -84 L-70 -66 -62 -80 -90 -100Z',O,4)
 const arriba=fin?.2:g?Math.min(1,carga*2.2)-eco:eco?-.6:0
 c.save();c.translate(72,-116);c.rotate(mover(.55,-.35,arriba))
 if(g?.tipo==='lanza'){pinta(c,'M52 -190 H60 V70 H52Z','#7a4a22',4);pinta(c,'M41 -188 L56 -236 71 -188Z','#dfe6ee',4)}
 pinta(c,'M-16 4 Q20 -30 42 -38 L40 -74 Q56 -88 70 -72 L66 -20 Q34 18 2 32Z',P)
 pinta(c,'M37 -56 L69 -50 67 -32 36 -40Z',O,4)
 if(!g||g.tipo==='latigo'){
  const s=arriba*50;for(const [w,f] of [[13,F],[6,'#c17a36']]){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(55,-78);c.bezierCurveTo(88,-128-s,128+s,-80,112,-26+s*.4);c.bezierCurveTo(105,-4,136,8,142,-14);c.stroke()}
 }
 c.restore()
 // Collar ancho y tocado a rayas, desde atrás.
 pinta(c,'M-84 -112 Q0 -170 84 -112 Q70 -78 0 -72 Q-70 -78 -84 -112Z',O)
 pinta(c,'M-68 -108 Q0 -152 68 -108',null,4);c.strokeStyle=A;c.lineWidth=9;c.beginPath();c.moveTo(-64,-96);c.quadraticCurveTo(0,-128,64,-96);c.stroke()
 const cab=new Path2D('M-57 -104 Q-76 -170 -45 -208 Q0 -242 45 -208 Q76 -170 57 -104 Q34 -92 18 -98 L12 -52 H-12 L-18 -98 Q-34 -92 -57 -104Z')
 c.fillStyle=O;c.fill(cab);c.save();c.clip(cab);c.strokeStyle=A;c.lineWidth=10
 for(let i=0;i<9;i++){c.beginPath();c.moveTo(-80,-196+i*21);c.quadraticCurveTo(0,-226+i*21,80,-196+i*21);c.stroke()}
 c.fillStyle='#160e2d38';c.fillRect(22,-240,60,200);c.restore();c.strokeStyle=F;c.lineWidth=6;c.stroke(cab)
 pinta(c,'M-9 -220 Q-16 -250 0 -258 Q17 -249 9 -220Z',O,5)
 // Borde trasero del carro.
 pinta(c,'M-138 60 L-130 -34 Q-122 -54 -98 -48 Q0 -18 98 -48 Q122 -54 130 -34 L138 60Z',A)
 pinta(c,'M-130 -34 Q-122 -54 -98 -48 Q0 -18 98 -48 Q122 -54 130 -34 L127 -14 Q0 18 -127 -14Z',O)
 pinta(c,'M0 6 Q-54 0 -86 26 Q-42 26 0 42 Q42 26 86 26 Q54 0 0 6Z',O,4)
 if(n){pinta(c,'M-104 -22 L-88 0 -98 12 -80 34',null,6)}
 if(n>1){pinta(c,'M104 -24 L84 -2 96 14 76 36M20 -8 L8 10',null,6)}
 // El afikomán, colgado del cinto: es lo que hay que recuperar.
 if(!fin)afikoman(c,-104,-62,.86)
 c.restore()
}
export function regaloMar(c,m){
 if(m.fase!=='clavado')return
 const u=suave((m.t-.2)/1.3),x=640+m.x*74-110
 afikoman(c,mover(x,640,u),mover(600,330,u)-90*Math.sin(Math.PI*u),mover(.95,2,u),u)
}
// Bandas de cine y texto de cada momento.
export function tituloMar(c,m,txt,tactil){
 const u=m.fase==='persigue'?1-suave((m.t-1.5)/.5):suave(m.t/(m.fase==='camina'?.4:.01))
 c.fillStyle='#0b0718';c.fillRect(0,0,1280,78*u);c.fillRect(0,720-78*u,1280,78)
 if(u<.9)return
 const s=m.fase==='camina'?'LLEGAN A LA ORILLA. ATRÁS, LOS CARROS DEL FARAÓN.':m.fase==='abre'?'MOSHÉ EXTIENDE LA MANO SOBRE EL MAR':'¡EL FARAÓN LOS PERSIGUE!'
 txt(s,640,682,28,'#ffdc64','center','B')
 txt(tactil?'TOCÁ PARA SALTAR':'ENTER   ·   SALTAR',1262,40,18,'white','right','B')
}
