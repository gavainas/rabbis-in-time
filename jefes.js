// JF-01 · Base común de los jefes (JEFES.md, «Reglas comunes»).
// Tres actos con tope de daño, pausa entre actos, ventana de mareo tras el ataque
// especial y escolta quieta mientras el jefe marca el piso. Por ahora la usa el
// Prefecto; cada jefe se suma en su propia tarea (JF-02 a JF-06).
export const ACTED=new Set(['PREFECTO','ANTÍOCO'])
const nameOf=a=>a.leader||(a.antiochus?'ANTÍOCO':'')
export const ACT_PAUSE=1.5,WINDOW=2.4

// Prepara la vida en tres actos (~220 cada uno; 300 de a dos).
export function setupActs(a,players){
 if(!ACTED.has(nameOf(a)))return
 a.actHp=220+80*(players-1)
 a.total=a.hp=3*a.actHp
 a.act=0;a.pause=0;a.tired=0
}
// Recorta el daño al tope del acto: lo que sobra no pasa al siguiente.
export function capDamage(a,d){
 if(!a.actHp)return d
 if(a.pause>0)return 0
 const floor=a.act<2?a.total-a.actHp*(a.act+1):0
 return Math.max(0,Math.min(d,a.hp-floor))
}
// Después del daño: si se vació el acto, empieza la pausa. Devuelve el acto nuevo o 0.
export function afterDamage(a){
 if(!a.actHp||a.act>=2)return 0
 const floor=a.total-a.actHp*(a.act+1)
 if(a.hp>floor)return 0
 a.act++;a.pause=ACT_PAUSE;a.tired=0;a.mark=null;a.charge=null;a.chain=0;a.rest=.4
 a.wind=a.atk=a.vx=a.vy=a.dash=0;a.y=0
 return a.act
}
// Corre al comienzo del turno del jefe. Devuelve true si el jefe no hace nada más.
export function bossTimers(a,dt){
 if(!a.actHp)return false
 if(a.pause>0){a.pause-=dt;a.walk=0;a.stun=Math.max(a.stun,.05);return true}
 if(a.tired>0){a.tired-=dt;a.walk=0;a.wind=a.atk=0;return true}
 return false
}
// ¿Hay un jefe marcando el piso? Mientras tanto la escolta no ataca.
export const marking=foes=>foes.some(e=>(e.leader||e.antiochus)&&e.hp>0&&(e.mark||e.charge||e.pause>0))

// Prefecto, actos 2 y 3. Acto 1 es el de siempre (I, II y III, una por vez, en epocas.js).
// Acto 2 «La orden»: muestra las tres columnas juntas y cae en ese orden.
// Acto 3 «El que vuelve»: caen de a dos y el corredor libre cambia.
const clampX=x=>Math.max(-5.6,Math.min(5.6,x))
export function prefectPlan(a,target){
 const side=target.x>0?-1:1,t=clampX(target.x)
 if(a.act===1){
  const cols=[t,clampX(t+1.8*side),clampX(t+3.6*side)]
  return cols.map((x,i)=>({cols:[x],at:.78+.5*i}))
 }
 const L=clampX(t-1.8),M=t,R=clampX(t+1.8)
 return [{cols:[L,M],at:.9},{cols:[M,R],at:1.55},{cols:[L,R],at:2.2}]
}
export function movePrefect(a,target,dt,heroes,hit){
 if(a.leader!=='PREFECTO'||!a.act)return false
 if(!a.mark){
  if((a.rest-=dt)>0)return false
  a.wind=a.atk=a.vx=a.vy=a.stun=0;a.walk=0
  a.mark={plan:prefectPlan(a,target),t:0,done:0}
 }
 const m=a.mark
 m.t+=dt
 while(m.done<m.plan.length&&m.t>=m.plan[m.done].at){
  const drop=m.plan[m.done]
  a.x=drop.cols.at(-1);a.dir=target.x>a.x?1:-1
  for(const h of heroes)if(h.hp>0&&h.y<.65&&drop.cols.some(x=>Math.abs(h.x-x)<1.1))hit(h,15,h.x<a.x?-1:1,.75)
  m.done++
 }
 if(m.done<m.plan.length)return true
 // Tras la última caída, la lanza queda clavada: ventana para el combo.
 a.mark=null;a.tired=WINDOW;a.rest=Math.max(.9,2.4-.5*a.act);a.cd=1
 return true
}
// Dibuja las columnas del plan: la próxima, con el anillo que se llena; las ya
// caídas, apagadas (son el lugar seguro). En los últimos 0,3 s el borde es continuo.
export function prefectMarker(c,m){
 c.save()
 for(const [i,drop] of m.plan.entries()){
  if(i<m.done)continue
  const start=i?m.plan[i-1].at:0,left=drop.at-m.t,next=i===m.done
  for(const x0 of drop.cols){
   const x=640+x0*74
   c.globalAlpha=next?1:.8
   c.fillStyle=next?'#ee284c99':'#ee284c48'
   c.fillRect(x-82,411,164,248)
   c.strokeStyle='#ffe77b';c.lineWidth=4
   c.setLineDash(next&&left<.3?[]:[14,10])
   c.strokeRect(x-82,411,164,248)
   c.setLineDash([])
   if(next){c.beginPath();c.arc(x,380,26,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,(m.t-start)/(drop.at-start)));c.stroke()}
   c.fillStyle='#ffe77b';c.font='bold 44px sans-serif';c.textAlign='center';c.strokeStyle='#0b0e29';c.lineWidth=6;c.strokeText(['I','II','III'][i],x,455);c.fillText(['I','II','III'][i],x,455)
  }
 }
 c.restore()
}

// JF-02 · Antíoco · El escudo. Mientras embiste, de frente rebota; si se lo esquiva,
// choca contra la columna del borde, suelta el escudo y queda 2,4 s expuesto.
// Acto 1 «Embestida»: marca una fila y la corre entera.
// Acto 2 «Ida y vuelta»: rebota y vuelve por la fila del jugador; choca en la segunda.
// Acto 3 «Falange»: él y dos soldados cubren dos filas y dejan un hueco que cambia.
export const LANES=[-2.2,-.2,1.8],EDGE=6
const WARN=[.9,.8,1]
export function moveAntiochus(a,target,dt,heroes,hit,rand=Math.random){
 if(!a.antiochus||!a.actHp)return false
 if(!a.charge){
  if((a.rest-=dt)>0)return false
  a.wind=a.atk=a.vx=a.dash=0;a.walk=0
  const dir=target.x>a.x?1:-1
  let lanes=[target.z]
  if(a.act===2){
   const gap=Math.floor(rand()*3)
   lanes=LANES.filter((_,i)=>i!==gap)
   // Él va por la fila cubierta más cercana al jugador.
   lanes.sort((p,q)=>Math.abs(p-target.z)-Math.abs(q-target.z))
   a.charge={gap:LANES[gap]}
  }else a.charge={}
  Object.assign(a.charge,{phase:'warn',t:0,dir,lanes,passes:0,max:a.act===1?2:1,fromZ:a.z})
  a.dir=dir
 }
 const k=a.charge
 k.t+=dt
 if(k.phase==='warn'){
  a.z=k.fromZ+(k.lanes[0]-k.fromZ)*Math.min(1,k.t/.4);a.walk=0
  if(k.t>=WARN[a.act])k.phase='run',k.t=0
  return true
 }
 a.x+=k.dir*11*dt;a.walk=Math.sin(k.t*22)
 for(const h of heroes)if(h.hp>0&&h.y<.72&&Math.abs(h.x-a.x)<1.9&&k.lanes.some(z=>Math.abs(h.z-z)<.8)){
  hit(h,15,k.dir,1);a.charge=null;a.rest=1.6;return true
 }
 if(k.dir>0?a.x<EDGE:a.x>-EDGE)return true
 a.x=k.dir*EDGE;k.passes++
 if(k.passes<k.max){
  // Rebota y vuelve por la fila donde está el jugador.
  Object.assign(k,{phase:'warn',t:0,dir:-k.dir,lanes:[target.z],fromZ:a.z});a.dir=k.dir
  return true
 }
 a.charge=null;a.tired=WINDOW;a.rest=1.2;a.crash=.5
 return 'crash'
}
// Aviso: las filas que va a correr, con flechas en la dirección y el borde continuo
// en los últimos 0,3 s; en la falange, el hueco libre queda sin pintar y marcado.
export function antiochusMarker(c,a,X,Y){
 const k=a.charge;if(!k)return
 const warn=k.phase==='warn',late=warn&&WARN[a.act]-k.t<.3
 c.save()
 for(const [i,z] of k.lanes.entries()){
  const y=Y({x:0,z}),x0=X({x:a.x,z}),x1=X({x:k.dir*EDGE,z})
  c.fillStyle=warn?'#d72848aa':'#d7284860'
  c.fillRect(Math.min(x0,x1),y-30,Math.abs(x1-x0),60)
  c.strokeStyle='#ffcc49';c.lineWidth=4;c.setLineDash(late||!warn?[]:[14,10])
  c.strokeRect(Math.min(x0,x1),y-30,Math.abs(x1-x0),60);c.setLineDash([])
  c.fillStyle='#ffcc49'
  for(let s=1;s<4;s++){const ax=x0+(x1-x0)*s/4;c.beginPath();c.moveTo(ax-10*k.dir,y-14);c.lineTo(ax+10*k.dir,y);c.lineTo(ax-10*k.dir,y+14);c.fill()}
  // Soldados de la falange: escudos redondos de bronce en las otras filas.
  if(i>0){const sx=X({x:a.x,z});c.fillStyle='#a8742a';c.strokeStyle='#0b0e29';c.lineWidth=4
   c.beginPath();c.arc(sx,y-70,44,0,7);c.fill();c.stroke()
   c.fillStyle='#e7c25a';c.beginPath();c.arc(sx,y-70,14,0,7);c.fill()}
 }
 if(k.gap!=null){const y=Y({x:0,z:k.gap});c.fillStyle='#ffcc49';c.font='bold 26px sans-serif';c.textAlign='center';c.strokeStyle='#0b0e29';c.lineWidth=5
  c.strokeText('HUECO',640,y+9);c.fillText('HUECO',640,y+9)}
 c.restore()
}
