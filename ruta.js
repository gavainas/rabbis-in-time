// RUTA-01 · Cambio de dirección. En una zona que ya existe (la Vía Apia), el avance lateral gira hacia
// el fondo: el camino se angosta, la cámara sube siguiendo a los héroes y el fondo se acerca. Arriba hay
// otra oleada; al llegar, la escena vuelve al avance lateral para la última oleada.
//
// Fases: 'lateral' → 'giro' (hacia el fondo) → 'llegada' (fundido corto) → 'lateral2' → 'fin'.
// Partes separadas para reutilizarlas en RUTA-02:
//   crearRuta(n)              estado nuevo
//   moverRuta(R,d,env)        avance de fases, oleadas y cámara; devuelve 'fin' al terminar
//   limitarRuta(R,a,heroes)   límites del camino para héroes y guardias (reemplaza los comunes)
//   zoomRuta(c,R)             transformación del fondo (acercamiento hacia el fondo)
//   dibujarRuta(c,R,X,Y,txt)  bordes del camino, flecha y fundido
const {abs,min,max,sin}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
const suave=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
export const RUTA={ancho:2.7,fondo:-10,llegada:-8.6,arriba:-4,separacion:5.4}

export function crearRuta(n){return {n,fase:'lateral',t:0,cam:0,zoom:1,angosto:0,oleada:0,fundido:0,medio:0}}

const vivos=hs=>hs.filter(h=>h.hp>0)
// Profundidad media de los héroes vivos: la cámara compartida la sigue.
function medio(hs){const v=vivos(hs);return v.length?v.reduce((s,h)=>s+h.z,0)/v.length:0}

export function moverRuta(R,d,env){
 R.t+=d
 const {heroes}=env,alive=env.foes().filter(e=>e.hp>0&&!e.dead)
 R.libre=!alive.length
 if(R.fase==='lateral'&&!alive.length){R.fase='giro';R.t=0;env.notice('¡AL FONDO DE LA VÍA!');env.say('El camino gira: subí hacia el fondo',2.4)}
 if(R.fase==='giro'){
  R.angosto=min(1,R.angosto+d/1.1)
  R.medio=medio(heroes)
  const k=suave((-R.medio-.6)/(-RUTA.llegada-.6))
  R.zoom=1+.5*k
  // Oleada de arriba: aparece cuando el primero sube un poco.
  if(!R.oleada&&vivos(heroes).some(h=>h.z<RUTA.arriba)){R.oleada=1;env.spawn(R.n+1,'arriba')}
  if(R.oleada&&!alive.length&&vivos(heroes).some(h=>h.z<RUTA.llegada)){R.fase='llegada';R.t=0}
 }
 if(R.fase==='llegada'){
  R.fundido=min(1,R.t/.35)
  if(R.t>=.35&&R.oleada===1){
   R.oleada=2;R.angosto=0;R.medio=0;R.cam=0;R.zoom=1.2
   for(const h of heroes){h.x=-4.3+h.id*1.5;h.z=R.n===1?1:h.id?1.7:-1.35;h.vx=h.vy=0;h.dir=1}
   env.spawn(R.n+2,'derecha')
   env.notice('¡OTRA VEZ AL COSTADO!')
  }
  if(R.t>=.7){R.fundido=0;R.fase='lateral2';R.t=0}
  else if(R.t>.35)R.fundido=1-(R.t-.35)/.35
 }
 if(R.fase==='lateral2'&&!alive.length){R.fase='fin';return 'fin'}
 // Cámara: en el giro sube con los héroes (en píxeles, negativa hacia arriba).
 const meta=R.fase==='giro'?min(0,(R.medio+.6)*31):0
 R.cam+=(meta-R.cam)*min(1,5*d)
 return null
}

// Límites: en el giro, un camino angosto que llega hasta el fondo. Nadie se adelanta más de
// RUTA.separacion al compañero de atrás, para que la cámara compartida los muestre a los dos.
export function limitarRuta(R,a,heroes){
 const e=R.fase==='giro'?suave(R.angosto):0,x0=-7.25+(7.25-RUTA.ancho)*e,x1=-x0
 a.x=clamp(a.x,x0,x1)
 if(R.fase!=='giro'){a.z=clamp(a.z,-3.3,3.26);return}
 const v=vivos(heroes),atras=v.length?max(...v.map(h=>h.z)):0,adelante=v.length?min(...v.map(h=>h.z)):0
 if(a.i<4)a.z=clamp(a.z,max(RUTA.fondo,atras-RUTA.separacion),3.26)
 else a.z=clamp(a.z,max(RUTA.fondo,adelante-4),min(3.26,atras+3.5))
}

// Al subir, el fondo crece desde abajo y baja con la cámara: el camino del fondo se acerca a los héroes.
// Se baja como mucho lo que creció, para que nunca quede un hueco arriba.
export function zoomRuta(c,R){
 if(R.zoom===1&&!R.cam)return
 const baja=min(720*(R.zoom-1),-R.cam*1.25)
 c.translate(0,max(0,baja));c.translate(640,720);c.scale(R.zoom,R.zoom);c.translate(-640,-720)
}

export function dibujarRuta(c,R,X,Y,txt,t){
 const e=R.fase==='giro'?suave(R.angosto):0
 if(e>0){
  // Bordes del camino: sombra a los costados fuera de los límites.
  const x0=X({x:-7.25+(7.25-RUTA.ancho)*e}),x1=X({x:7.25-(7.25-RUTA.ancho)*e})
  c.save();c.globalAlpha=1;c.fillStyle='rgba(26,15,42,'+(.45*e).toFixed(3)+')'
  c.fillRect(0,0,x0-20,720);c.fillRect(x1+20,0,1280-x1-20,720)
  c.globalAlpha=.75*e;c.strokeStyle='#f4e7c6';c.lineWidth=4;c.setLineDash([18,12])
  c.beginPath();c.moveTo(x0-20,0);c.lineTo(x0-20,720);c.moveTo(x1+20,0);c.lineTo(x1+20,720);c.stroke()
  c.restore()
  // Flecha hacia el fondo mientras no haya guardias.
  if(R.libre){
   const y=150+6*sin(t*6)
   c.save();c.fillStyle='#ffd24a';c.strokeStyle='#2a1408';c.lineWidth=4
   c.beginPath();c.moveTo(640,y-34);c.lineTo(672,y);c.lineTo(652,y);c.lineTo(652,y+30);c.lineTo(628,y+30);c.lineTo(628,y);c.lineTo(608,y);c.closePath();c.fill();c.stroke()
   c.restore()
  }
 }
 if(R.fundido>0){c.save();c.fillStyle='#000';c.globalAlpha=R.fundido;c.fillRect(0,0,1280,720);c.restore()}
}
