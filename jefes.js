// JF-01 · Base común de los jefes (JEFES.md, «Reglas comunes»).
// Tres actos con tope de daño, pausa entre actos, ventana de mareo tras el ataque
// especial y escolta quieta mientras el jefe marca el piso. Por ahora la usa el
// Prefecto; cada jefe se suma en su propia tarea (JF-02 a JF-06).
export const ACTED=new Set(['PREFECTO','ANTÍOCO','RELOJERO','INSPECTORA','COLECCIONISTA'])
const nameOf=a=>a.leader||(a.antiochus?'ANTÍOCO':'')
export const ACT_PAUSE=1.5,WINDOW=2.4

// Prepara la vida en tres actos (~220 cada uno; 300 de a dos).
export function setupActs(a,players){
 if(!ACTED.has(nameOf(a)))return
 // El Coleccionista es la pelea más larga: 260 por acto (340 de a dos).
 a.actHp=(a.leader==='COLECCIONISTA'?260:220)+80*(players-1)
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
 a.act++;a.pause=ACT_PAUSE;a.tired=0;a.mark=null;a.charge=null;a.clk=null;a.spring=4;a.stamp=null;a.chain=0;a.rest=.4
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
export const marking=foes=>foes.some(e=>(e.leader||e.antiochus)&&e.hp>0&&(e.mark||e.charge||e.clk||e.stamp||e.pause>0))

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
// JF-01, acto 3 del Prefecto: una marca sigue a un jugador. De a dos, si el compañero
// lo toca, la toma en su lugar (capítulo 7: «Yo me quedo en su lugar»). Solo, la marca
// se agota después de la tercera serie de caídas. Devuelve el jugador nuevo si cambió.
export function prefectTag(a,heroes,dt){
 if(a.leader!=='PREFECTO'||a.act!==2||a.pause>0)return null
 a.tagCd=Math.max(0,(a.tagCd||0)-dt)
 const h=heroes[a.tag]
 if(a.tag==null||!h||h.hp<=0)return null
 if(a.tagCd>0)return null
 for(const o of heroes)if(o!==h&&o.hp>0&&Math.abs(o.x-h.x)<1.1&&Math.abs(o.z-h.z)<.8){a.tag=heroes.indexOf(o);a.tagCd=1.2;return o}
 return null
}
export function movePrefect(a,target,dt,heroes,hit,touch){
 if(!(a.leader==='PREFECTO'||a.vitrine)||!a.act)return false
 if(!a.mark){
  if((a.rest-=dt)>0)return false
  a.wind=a.atk=a.vx=a.vy=a.stun=0;a.walk=0
  if(a.leader==='PREFECTO'&&a.act===2){
   const alive=heroes.filter(h=>h.hp>0)
   if(a.tag==null&&a.tagUses!==0){a.tag=heroes.indexOf(target);a.tagUses=heroes.length>1?-1:3}
   if(a.tag!=null&&(!heroes[a.tag]||heroes[a.tag].hp<=0))a.tag=alive.length?heroes.indexOf(alive[0]):null
   if(a.tag!=null){target=heroes[a.tag];if(a.tagUses>0&&--a.tagUses===0)a.tagEnd=true}
  }
  a.mark={plan:prefectPlan(a,target),t:0,done:0}
 }
 const m=a.mark
 m.t+=dt
 while(m.done<m.plan.length&&m.t>=m.plan[m.done].at){
  const drop=m.plan[m.done]
  a.x=drop.cols.at(-1);a.dir=target.x>a.x?1:-1
  for(const h of heroes)if(h.hp>0&&h.y<.65&&drop.cols.some(x=>Math.abs(h.x-x)<1.1))(touch||hit)(h,15,h.x<a.x?-1:1,.75)
  m.done++
 }
 if(m.done<m.plan.length)return true
 // Tras la última caída, la lanza queda clavada: ventana para el combo.
 a.mark=null;a.tired=WINDOW;a.rest=Math.max(.9,2.4-.5*a.act);a.cd=1
 if(a.tagEnd){a.tag=null;a.tagEnd=false;a.tagUses=0}
 return true
}
// Rombo rojo sobre la cabeza del jugador marcado.
export function tagMarker(c,h,X,Y,time){
 const x=X(h),y=Y(h)-300-8*Math.sin(time*6)
 c.save();c.fillStyle='#ee284c';c.strokeStyle='#ffe77b';c.lineWidth=4
 c.beginPath();c.moveTo(x,y-22);c.lineTo(x+16,y);c.lineTo(x,y+22);c.lineTo(x-16,y);c.closePath();c.fill();c.stroke()
 c.restore()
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

// JF-04 · Relojero · La cuerda. Es un autómata: cuatro muescas muestran la cuerda
// que le queda y cada ataque especial gasta una. Sin cuerda se frena 2,4 s; un golpe
// en la llave de la espalda lo alarga a 3 s.
// Acto 1 «El salto»: cae donde estaba el jugador y suelta una onda que se salta.
// Acto 2 «La aguja»: se planta y barre en redondo; se salta o se sigue el giro.
// Acto 3 «Rebobinar»: deja su silueta de hace 3 s y vuelve ahí corriendo.
export const NEEDLE=2.6
const CLOCK_MOVES=[['leap'],['leap','needle'],['leap','needle','rewind']]
export function moveClock(a,target,dt,heroes,hit){
 if((a.leader!=='RELOJERO'&&!a.clockMoves)||!a.actHp)return false
 if(a.spring==null)a.spring=4
 // Historia de posiciones para rebobinar.
 a.hist=(a.hist||[]).filter(p=>a.clock-p.t<3.2);a.clock=(a.clock||0)+dt;a.hist.push({x:a.x,z:a.z,t:a.clock})
 // La onda sigue creciendo aunque él ya haga otra cosa.
 if(a.wave){
  const w=a.wave;w.r+=6*dt
  for(const h of heroes)if(h.hp>0&&h.y<.3&&!w.hit.has(h)&&Math.abs(Math.hypot(h.x-w.x,(h.z-w.z)*1.6)-w.r)<.45){w.hit.add(h);hit(h,12,h.x<w.x?-1:1,.6)}
  if(w.r>5.5)a.wave=null
 }
 if(!a.clk){
  if((a.rest-=dt)>0)return false
  if(a.spring<=0){a.spring=4;a.tired=WINDOW;a.keyHit=false;a.rest=.8;return 'unwound'}
  const list=a.clockMoves||CLOCK_MOVES[a.act],kind=list[(a.turn=(a.turn||0)+1)%list.length]
  a.wind=a.atk=a.vx=a.stun=0;a.walk=0;a.dir=target.x>a.x?1:-1
  if(kind==='leap'){a.clk={kind,t:0};a.mark={leap:true,x:target.x,z:target.z,fromX:a.x,fromZ:a.z,t:0,duration:1.05}}
  else if(kind==='needle')a.clk={kind,t:0,angle:-Math.PI/2,hit:new Set}
  else{const back=a.hist[0]||{x:a.x,z:a.z};a.clk={kind,t:0,ghost:{x:back.x,z:back.z},from:{x:a.x,z:a.z},hit:new Set}}
 }
 const k=a.clk;k.t+=dt
 if(k.kind==='leap'){
  const m=a.mark,u=Math.min(1,(m.t+=dt)/m.duration)
  a.x=m.fromX+(m.x-m.fromX)*u;a.z=m.fromZ+(m.z-m.fromZ)*u;a.y=3.1*Math.sin(Math.PI*u)
  if(u<1)return true
  a.y=0;a.mark=null
  for(const h of heroes)if(h.hp>0&&h.y<.65&&Math.abs(h.x-a.x)<1.65&&Math.abs(h.z-a.z)<1.1)hit(h,15,h.x<a.x?-1:1,.75)
  a.wave={x:a.x,z:a.z,r:.8,hit:new Set(heroes.filter(h=>Math.abs(h.x-a.x)<1.65&&Math.abs(h.z-a.z)<1.1))}
 }else if(k.kind==='needle'){
  // 0,9 s de aviso, después una vuelta entera en 1,2 s.
  if(k.t<.9)return true
  k.angle=-Math.PI/2+2*Math.PI*Math.min(1,(k.t-.9)/1.2)
  for(const h of heroes){
   if(h.hp<=0||h.y>.5||k.hit.has(h))continue
   const dx=h.x-a.x,dz=(h.z-a.z)*1.6,dist=Math.hypot(dx,dz)
   let diff=Math.atan2(dz,dx)-k.angle;diff=Math.atan2(Math.sin(diff),Math.cos(diff))
   if(dist<NEEDLE&&Math.abs(diff)<.3){k.hit.add(h);hit(h,15,dx<0?-1:1,.8)}
  }
  if(k.t<2.1)return true
 }else{
  // 1 s de aviso con la silueta, después vuelve en 0,35 s y golpea en el camino.
  if(k.t<1)return true
  const u=Math.min(1,(k.t-1)/.35)
  a.x=k.from.x+(k.ghost.x-k.from.x)*u;a.z=k.from.z+(k.ghost.z-k.from.z)*u;a.walk=Math.sin(k.t*30)
  for(const h of heroes)if(h.hp>0&&h.y<.65&&!k.hit.has(h)&&Math.abs(h.x-a.x)<1&&Math.abs(h.z-a.z)<.8){k.hit.add(h);hit(h,15,h.x<a.x?-1:1,.8)}
  if(u<1)return true
 }
 // Entre ataque y ataque, tiempo para pelearlo de cerca.
 a.clk=null;a.spring--;a.rest=a.spring?Math.max(1.4,2.4-.3*a.act):.4;a.cd=1
 return true
}
// Golpe por la espalda durante la ventana: la llave alarga el frenado a 3 s.
export function clockKey(a,dir){
 if(a.leader!=='RELOJERO'||!(a.tired>0)||a.keyHit||dir!==a.dir)return false
 a.keyHit=true;a.tired=Math.max(a.tired,3);return true
}
// Muescas, onda, círculo de la aguja y silueta de rebobinar.
export function clockMarker(c,a,X,Y){
 c.save()
 const x=X(a),y=Y(a)
 if(a.leader==='RELOJERO')for(let i=0;i<4;i++){c.fillStyle=i<a.spring?'#ffcc49':'#3a2f55';c.strokeStyle='#0b0e29';c.lineWidth=2;c.fillRect(x-30+i*16,y-268,12,12);c.strokeRect(x-30+i*16,y-268,12,12)}
 if(a.wave){const w=a.wave;c.strokeStyle='#ffe77b';c.lineWidth=6;c.beginPath();c.ellipse(X(w),Y(w),w.r*74,w.r/1.6*31,0,0,7);c.stroke()}
 const k=a.clk
 if(k&&k.kind==='needle'){
  const rx=NEEDLE*74,ry=NEEDLE*31/1.6
  c.fillStyle=k.t<.9?'#ee284c55':'#ee284c33';c.strokeStyle='#ffe77b';c.lineWidth=4
  c.setLineDash(k.t<.9&&k.t<.6?[14,10]:[]);c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.stroke();c.setLineDash([])
  if(k.t>=.9){c.strokeStyle='#fff5df';c.lineWidth=10;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(k.angle)*rx,y+Math.sin(k.angle)*ry);c.stroke()}
 }
 if(k&&k.kind==='rewind'&&k.t<1.35){
  const gx=X(k.ghost),gy=Y(k.ghost)
  c.strokeStyle='#ffe77b';c.lineWidth=4;c.setLineDash(k.t>.7?[]:[14,10]);c.beginPath();c.moveTo(x,y-20);c.lineTo(gx,gy-20);c.stroke();c.setLineDash([])
  c.globalAlpha=.55;c.fillStyle='#8fd8ff';c.beginPath();c.ellipse(gx,gy-110,34,100,0,0,7);c.fill();c.beginPath();c.arc(gx,gy-225,24,0,7);c.fill()
 }
 c.restore()
}

// JF-05 · Inspectora · El sello. Pelea pesada a sellazos; además bloquea el golpe
// que se repite (ya estaba). Tras la serie, el sello queda pegado al piso 2,4 s.
// Acto 1 «Sellazo»: levanta el sello y golpea el piso delante de ella.
// Acto 2 «Sello, sello, sello»: tres seguidos avanzando, mientras entran inspectores.
// Acto 3 «Andén»: lo mismo, con valijas que cruzan por una fila anunciada; también
// voltean a su escolta.
export const STAMP={reach:1.7,w:1.05,d:.75}
const STAMP_AT=[[.85],[.85,1.45,2.05],[.85,1.45,2.05]]
export function moveInspector(a,target,dt,heroes,hit,foes,summon){
 if(a.leader!=='INSPECTORA'||!a.actHp)return false
 // Las valijas siguen cruzando aunque ella haga otra cosa.
 if(a.bag){
  const g=a.bag;g.t+=dt
  if(g.t>1){
   g.x+=g.dir*9*dt
   for(const h of heroes)if(h.hp>0&&h.y<.6&&!g.hit.has(h)&&Math.abs(h.x-g.x)<.8&&Math.abs(h.z-g.z)<.6){g.hit.add(h);hit(h,10,g.dir,.9)}
   for(const e of foes)if(e!==a&&e.hp>0&&!e.fly&&!e.caught&&!g.hit.has(e)&&Math.abs(e.x-g.x)<.8&&Math.abs(e.z-g.z)<.6){g.hit.add(e);hit(e,40,g.dir,1.4)}
   if(Math.abs(g.x)>EDGE+2)a.bag=null
  }
 }
 if(!a.stamp){
  if((a.rest-=dt)>0)return false
  // Primero se acerca caminando (lo hace la IA común); sella solo a distancia de sello.
  if(Math.abs(target.x-a.x)>3.4||Math.abs(target.z-a.z)>1.4)return false
  a.wind=a.atk=a.vx=a.vy=a.stun=0;a.walk=0;a.dir=target.x>a.x?1:-1
  a.stamp={t:0,done:0,at:STAMP_AT[a.act],z:target.z}
  if(a.act===1&&summon&&!a.called){a.called=true;summon(heroes.length>1?2:1)}
  if(a.act===2){const dir=target.x>0?-1:1;a.bag={z:target.z,x:dir*-(EDGE+1.5),dir,t:0,hit:new Set}}
 }
 const s=a.stamp;s.t+=dt
 // Antes de cada sellazo avanza hasta su lugar y apunta a la fila marcada.
 const next=s.at[s.done]
 if(next!=null){
  // Entre sellazo y sellazo da un paso de 0,9 hacia adelante.
  if(s.done){const u=Math.min(1,(s.t-s.at[s.done-1])/.35);a.x=Math.max(-EDGE,Math.min(EDGE,s.from+a.dir*.9*u))}
  a.z+=(s.z-a.z)*Math.min(1,dt*6)
  if(s.t>=next){
   const cx=a.x+a.dir*STAMP.reach
   for(const h of heroes)if(h.hp>0&&h.y<.6&&Math.abs(h.x-cx)<STAMP.w&&Math.abs(h.z-a.z)<STAMP.d)hit(h,12,a.dir,.8)
   s.done++;s.slam=.25;s.from=a.x
  }
  return true
 }
 // Sello pegado: ventana para el combo. El rectángulo queda visible mientras tira.
 a.stamp=null;a.tired=WINDOW;a.stuck={x:a.x+a.dir*STAMP.reach,z:a.z};a.rest=Math.max(1.4,2.6-.4*a.act);a.cd=1
 return true
}
// Rectángulo del sellazo (el próximo, lleno; los que siguen, tenues), sello pegado y valijas.
export function inspectorMarker(c,a,X,Y){
 c.save()
 const s=a.stamp
 if(s&&s.done<s.at.length){
  const start=s.done?s.at[s.done-1]:0,left=s.at[s.done]-s.t
  const p={x:a.x+a.dir*STAMP.reach,z:a.z},x=X(p),y=Y(p),w=STAMP.w*74,h=STAMP.d*31*1.6
  c.fillStyle=left<.3?'#d0103acc':'#7a0c2eaa';c.fillRect(x-w,y-h,2*w,2*h)
  c.strokeStyle=left<.3?'#ee284c':'#ffe77b';c.lineWidth=4;c.setLineDash(left<.3?[]:[14,10]);c.strokeRect(x-w,y-h,2*w,2*h);c.setLineDash([])
  c.beginPath();c.arc(x,y-h-30,22,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,(s.t-start)/(s.at[s.done]-start)));c.stroke()
  // Las próximas, más tenues y corridas hacia adelante.
  for(let i=s.done+1;i<s.at.length;i++){const q={x:p.x+a.dir*.9*(i-s.done)*.95,z:a.z};c.strokeStyle='#ffe77b88';c.setLineDash([8,10]);c.strokeRect(X(q)-w,Y(q)-h,2*w,2*h);c.setLineDash([])}
 }
 if(a.tired>0&&a.stuck){
  const x=X(a.stuck),y=Y(a.stuck)
  c.fillStyle='#2a2f6b';c.strokeStyle='#0b0e29';c.lineWidth=4
  c.fillRect(x-38,y-22,76,30);c.strokeRect(x-38,y-22,76,30);c.fillStyle='#ffcc49';c.fillRect(x-8,y-70,16,48);c.strokeRect(x-8,y-70,16,48)
  c.fillStyle='#ffe77b';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText('¡PEGADO!',x,y-80)
 }
 const g=a.bag
 if(g){
  const y=Y({x:0,z:g.z})
  if(g.t<=1){c.fillStyle='#7a0c2eaa';c.fillRect(0,y-24,1280,48);c.strokeStyle='#ffe77b';c.lineWidth=4;c.setLineDash([14,10]);c.strokeRect(0,y-24,1280,48);c.setLineDash([])
   c.fillStyle='#ffe77b';c.font='bold 26px sans-serif';c.textAlign='center';c.fillText(g.dir>0?'VALIJAS →':'← VALIJAS',640,y-28)}
  else{const x=X(g);for(const k of [0,1]){const bx=x-g.dir*k*70;c.fillStyle=k?'#7b4a2a':'#a0522d';c.strokeStyle='#0b0e29';c.lineWidth=4;c.fillRect(bx-30,y-46,60,44);c.strokeRect(bx-30,y-46,60,44);c.fillRect(bx-10,y-56,20,10)}}
 }
 c.restore()
}

// JF-06 · El Coleccionista · La armadura vacía. Usa un ataque de otro jefe por acto.
// Acto 1 «Máscara y sombra»: entran dobles enmascarados (como los de Hamán) y él
//   golpea dos veces seguidas la sombra del jugador, más rápido que en la v0.12.
// Acto 2 «Vitrinas»: tres caídas como el Prefecto; al que toca lo encierra en vidrio.
//   Sale pulsando golpe cinco veces, o con un golpe del compañero.
// Acto 3 «Salto y aguja»: los ataques del Relojero, encadenados.
// Remate: al vaciarse la barra queda tambaleando y bastan dos golpes (ver main.js).
export const GLASS=5
export function moveCollector(a,target,dt,heroes,hit,summon){
 if(a.leader!=='COLECCIONISTA'||!a.actHp)return false
 if(a.act===0&&summon&&!a.called){a.called=true;summon(heroes.length>1?3:2)}
 if(a.act===1){a.vitrine=true;a.clockMoves=null;return movePrefect(a,target,dt,heroes,hit,h=>{if(!h.glass){h.glass={left:GLASS};h.vx=0;h.atk=0}})}
 if(a.act===2){a.vitrine=false;a.clockMoves=['leap','needle'];return moveClock(a,target,dt,heroes,hit)}
 // Acto 1: dos sombras seguidas, 0,6 s de aviso cada una.
 if(!a.mark){
  if((a.rest-=dt)>0)return false
  a.wind=a.atk=a.vx=a.vy=a.stun=0;a.walk=0;a.dir=target.x>a.x?1:-1
  a.mark={shadow:true,x:target.x,z:target.z,fromX:a.x,fromZ:a.z,t:0,duration:.6}
 }
 const m=a.mark
 if((m.t+=dt)<m.duration)return true
 a.x=m.x;a.z=m.z;a.mark=null
 for(const h of heroes)if(h.hp>0&&h.y<.65&&Math.abs(h.x-m.x)<1.1&&Math.abs(h.z-m.z)<1.1)hit(h,14,h.x<a.x?-1:1,.75)
 a.chain=((a.chain||0)+1)%2
 if(a.chain){a.rest=.15;a.cd=.25}else{a.tired=WINDOW;a.rest=1.2;a.cd=1}
 return true
}
// Vidrio alrededor de un jugador encerrado, con los golpes que le faltan.
export function glassMarker(c,h,X,Y){
 const x=X(h),y=Y(h)
 c.save()
 c.fillStyle='#bfe9ff55';c.strokeStyle='#e8fbff';c.lineWidth=5
 c.fillRect(x-62,y-250,124,262);c.strokeRect(x-62,y-250,124,262)
 c.strokeStyle='#ffffffaa';c.lineWidth=3;c.beginPath();c.moveTo(x-40,y-230);c.lineTo(x-20,y-150);c.moveTo(x+30,y-200);c.lineTo(x+45,y-160);c.stroke()
 c.fillStyle='#ffe77b';c.strokeStyle='#0b0e29';c.lineWidth=6;c.font='bold 28px sans-serif';c.textAlign='center'
 const t='Z × '+h.glass.left;c.strokeText(t,x,y-262);c.fillText(t,x,y-262)
 c.restore()
}
