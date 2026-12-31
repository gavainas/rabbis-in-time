// RUTA-02 · Persecución. Tramo corto de avance automático en una zona que ya existe (La Terminal):
// el fondo corre solo, los héroes se van quedando atrás si no avanzan, y llegan obstáculos anunciados:
//   valija  baja, rueda por una fila: se salta.
//   carro   alto, ocupa una franja: se esquiva cambiando de fila (no se puede saltar).
// Cada obstáculo se anuncia en su fila un segundo antes de entrar. Un golpe saca vida y empuja hacia atrás.
// En 2J, el que queda contra el borde izquierdo se recupera al lado del compañero. Si caen todos, el tramo
// vuelve a empezar desde su principio (reinicio local). Sin vehículos ni plataformas: eso queda para después.
//
// Partes separadas:
//   crearPersecucion(n)          estado y plan de obstáculos
//   moverPersecucion(P,d,env)    avance, obstáculos, golpes, rezagados; devuelve 'fin' al llegar
//   fondoPersecucion(c,P,pintar) fondo que corre (copias alternadas y espejadas para que no haya corte)
//   dibujarPersecucion(c,P,X,Y,txt,t)  avisos, obstáculos y barra de avance
const {abs,min,max,sin,floor}=Math
export const PERSECUCION={largo:54,velocidad:3.2,deriva:1.25,aviso:1.1,borde:-6.9}
// Plan fijo (en metros recorridos): tipo y fila. Se alternan para que siempre haya una salida.
const PLAN=[
 [6,'valija',0],[11,'carro',-1.6],[15,'valija',1.4],[19,'carro',1.5],[23,'valija',-1.2],
 [27,'carro',0],[31,'valija',.4],[34,'valija',-1.8],[38,'carro',-1.6],[41,'carro',1.6],[45,'valija',0],[49,'carro',0]
]
const MEDIO={valija:.55,carro:1.05},VEL={valija:6.2,carro:4.6}

export function crearPersecucion(n){
 return {n,t:0,recorrido:0,obs:[],plan:PLAN.map(([m,tipo,z])=>({m,tipo,z,listo:false})),golpes:0,rescates:0,fin:null,saltos:0,esquives:0}
}

export function moverPersecucion(P,d,env){
 const {heroes}=env
 P.t+=d
 if(P.fin!=null){P.fin+=d;return P.fin>1.4?'fin':null}
 P.recorrido=min(PERSECUCION.largo,P.recorrido+PERSECUCION.velocidad*d)
 // Aviso y entrada: cada obstáculo se anuncia PERSECUCION.aviso segundos antes de entrar por la derecha.
 for(const o of P.plan)if(!o.listo&&P.recorrido>=o.m-PERSECUCION.velocidad*PERSECUCION.aviso){
  o.listo=true;P.obs.push({tipo:o.tipo,z:o.z,x:8.6,aviso:PERSECUCION.aviso,golpeo:new Set,paso:new Set})
 }
 for(const o of P.obs){
  if(o.aviso>0){o.aviso-=d;continue}
  o.x-=VEL[o.tipo]*d
  for(const h of heroes){
   if(h.hp<=0)continue
   const dentro=abs(h.x-o.x)<.55&&abs(h.z-o.z)<MEDIO[o.tipo]
   const salva=o.tipo==='valija'&&h.y>.55
   if(dentro&&!salva&&!o.golpeo.has(h.id)&&!(h.inv>0)){
    o.golpeo.add(h.id);P.golpes++;env.golpe(h,o.tipo==='carro'?14:10)
    h.vx=-7;env.pop(h,o.tipo==='carro'?'¡EL CARRO!':'¡LA VALIJA!')
   }
   // Lo pasó sin tocarlo: cuenta como salto o esquive.
   if(!o.golpeo.has(h.id)&&!o.paso.has(h.id)&&o.x<h.x-.6){o.paso.add(h.id);if(abs(h.z-o.z)<MEDIO[o.tipo]+.4){o.tipo==='valija'?P.saltos++:P.esquives++}}
  }
 }
 P.obs=P.obs.filter(o=>o.x>-9)
 // Avance automático: el que no avanza se va quedando atrás.
 const vivos=heroes.filter(h=>h.hp>0)
 for(const h of vivos){
  h.x-=PERSECUCION.deriva*d
  if(h.x<PERSECUCION.borde){
   const otro=vivos.find(o=>o!==h&&o.x>PERSECUCION.borde+3)
   // Rezagado en 2J: reaparece junto al compañero, con un instante de invulnerabilidad.
   if(otro){h.x=otro.x-.9;h.z=otro.z+(otro.z>0?-.9:.9);h.inv=1.2;h.vx=0;P.rescates++;env.pop(h,'¡ALCANZÓ!')}
   else h.x=PERSECUCION.borde
  }
 }
 if(P.recorrido>=PERSECUCION.largo&&!P.obs.length&&P.fin==null){P.fin=0;env.notice('¡LLEGARON AL ANDÉN!')}
 return null
}

// El fondo corre hacia la izquierda: copias alternadas normal/espejada, sin corte entre una y otra.
export function fondoPersecucion(c,P,pintar){
 const o=-((P.recorrido*74)%2560)
 for(const [x,espejo] of [[o,false],[o+2560,true],[o+2560,false]]){
  c.save()
  if(espejo){c.translate(x,0);c.scale(-1,1)}else c.translate(x,0)
  pintar()
  c.restore()
 }
}

export function dibujarPersecucion(c,P,X,Y,txt,t){
 // Líneas de velocidad en el piso.
 c.save();c.strokeStyle='#ffffff30';c.lineWidth=3
 for(let k=0;k<9;k++){const x=1280-((P.recorrido*74*1.4+k*170)%1450),y=520+k%4*44;c.beginPath();c.moveTo(x,y);c.lineTo(x+90,y);c.stroke()}
 c.restore()
 for(const o of P.obs){
  if(o.aviso>0){
   // Aviso en la fila, contra el borde derecho.
   const y0=Y({z:o.z-MEDIO[o.tipo]}),y1=Y({z:o.z+MEDIO[o.tipo]}),a=.45+.35*sin(t*18)
   c.save();c.globalAlpha=a;c.fillStyle=o.tipo==='carro'?'#ff4a3a':'#ffd24a';c.fillRect(1090,y0-10,190,y1-y0+20);c.restore()
   txt(o.tipo==='carro'?'¡CAMBIÁ DE FILA!':'¡SALTÁ!',1180,(y0+y1)/2+6,20,'#151129','center','B')
   continue
  }
  const x=X(o),y=Y(o)
  c.save()
  c.fillStyle='#2c102b70';c.beginPath();c.ellipse(x,y,o.tipo==='carro'?70:34,10,0,0,7);c.fill()
  if(o.tipo==='valija'){
   const giro=-P.t*9
   c.translate(x,y-30);c.rotate(giro*.15)
   c.fillStyle='#7b3f20';c.strokeStyle='#2a1408';c.lineWidth=4;c.fillRect(-30,-22,60,44);c.strokeRect(-30,-22,60,44)
   c.fillStyle='#c9a04a';c.fillRect(-30,-4,60,8);c.strokeRect(-10,-30,20,10)
  }else{
   // Carro de equipaje: plataforma con valijas apiladas y una baranda alta.
   c.translate(x,y)
   c.fillStyle='#3a3f52';c.strokeStyle='#151129';c.lineWidth=4;c.fillRect(-66,-34,132,14);c.strokeRect(-66,-34,132,14)
   c.fillStyle='#151129';for(const w of [-48,48]){c.beginPath();c.arc(w,-14,12,0,7);c.fill()}
   c.fillStyle='#8a5a2b';c.fillRect(-58,-96,52,62);c.strokeRect(-58,-96,52,62)
   c.fillStyle='#4f6f8a';c.fillRect(-2,-126,56,92);c.strokeRect(-2,-126,56,92)
   c.strokeStyle='#c9cbd6';c.lineWidth=6;c.beginPath();c.moveTo(60,-34);c.lineTo(60,-150);c.lineTo(40,-150);c.stroke()
  }
  c.restore()
 }
 // Barra de avance hasta el andén.
 const u=P.recorrido/PERSECUCION.largo
 c.save();c.fillStyle='#151129ee';c.fillRect(440,98,400,30);c.fillStyle='#54ffdb';c.fillRect(446,104,388*u,18);c.restore()
 txt('ANDÉN 04  ·  '+floor(u*100)+' %',640,119,17,'#f6efe0','center','B')
}
