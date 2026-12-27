// Un rival propio por época. Cada uno se vence de otra manera y avisa antes de pegar.
const {sin,cos,PI,abs,min,max,hypot}=Math
export const troops={
 lancero:{hint:'¡LANCERO!  Pega de lejos en línea recta: movete arriba o abajo',windup:.7},
 legionario:{hint:'¡LEGIONARIO!  Los puños rebotan en el escudo: rompelo con la patada',windup:.51},
 alabardero:{hint:'¡ALABARDERO!  Barre a los dos lados: saltá el golpe',windup:.8},
 inspector:{hint:'¡INSPECTOR!  Tira multas de lejos: saltalas, rompelas de un golpe y alcanzalo',windup:.6},
 eco:{hint:'¡ECO!  Desaparece y vuelve por tu espalda: date vuelta',windup:.51}
}
// La Grieta mezcla las épocas: la vitrina exhibe a los anteriores.
const roster={
 judea:[['lancero'],['lancero'],['lancero']],
 roma:[['legionario'],['legionario'],['legionario']],
 jerusalen:[['alabardero'],['alabardero'],['alabardero']],
 presente:[['inspector'],['inspector'],['inspector']],
 grieta:[['eco'],['legionario','lancero','alabardero','inspector'],['eco','inspector']]
}
// Uno solo en la primera oleada para aprender y dos en la segunda. Uno más en cooperativo.
export function enlist(id,scene,wave,foes,players){
 const kinds=roster[id]?.[scene]
 if(!kinds)return ''
 const free=foes.filter(e=>!e.captain&&!e.leader&&!e.antiochus&&!e.haman&&!e.double).reverse()
 free.slice(0,wave+players-1).forEach((e,j)=>{
  e.troop=kinds[(j+(wave-1)*2)%kinds.length]
  e.windup=troops[e.troop].windup
  e.flank=e.evade=false
  e.shielded=e.troop==='legionario'
  e.blink=1.5+j;e.seen=e.hp
 })
 return scene===0&&wave===1?troops[kinds[0]].hint:''
}
// Devuelve true cuando el movimiento de este cuadro ya está resuelto.
export function moveTroop(a,target,d,env){
 const dx=target.x-a.x,dz=target.z-a.z,far=abs(dx),kind=a.troop
 const face=()=>{a.dir=dx>0?1:-1;a.walk=0}
 const walk=(vx,vz)=>{
  a.x+=vx*d;a.z+=vz*d
  if(vx||vz)a.walk=sin(env.time*9)||.01
  for(const e of env.foes)if(e!==a&&!e.dead&&abs(e.x-a.x)<.94&&abs(e.z-a.z)<.68)a.z+=(a.z>e.z?1:-1)*d*1.1
 }
 const prepare=()=>{a.wind=a.windup;env.claim()}
 const release=cd=>{a.wind=0;a.cd=cd;a.len=.34;a.atk=.232;a.kind=0}
 if(kind==='legionario')return false
 if(kind==='eco'){
  if(a.vanish>0){
   a.vanish-=d;a.inv=.05
   if(a.vanish<=0){
    let x=target.x-target.dir*1.8
    if(abs(x)>7.1)x=target.x+target.dir*1.8
    a.x=x;a.z=target.z;a.dir=target.x>x?1:-1;a.walk=0
    prepare()
   }
   return true
  }
  a.blink-=d
  if(a.wind>0)return false
  const hurt=a.hp<a.seen
  a.seen=a.hp
  if(a.blink<=0&&(hurt||far>2.2&&!env.busy())){a.vanish=.5;a.blink=3.4;env.fade(a);return true}
  return false
 }
 if(kind==='alabardero'){
  if(a.wind>0){
   if((a.wind-=d)<=0){
    release(2);a.sweep=.3;env.swing(a)
    for(const h of env.heroes)if(h.hp>0&&abs(h.x-a.x)<2.4&&abs(h.z-a.z)<1.2&&h.y<.5)env.hit(h,15,h.x<a.x?-1:1,.75)
   }
   return true
  }
  a.sweep=max(0,(a.sweep||0)-d)
  if(far<2.2&&abs(dz)<1&&a.cd<=0&&!env.busy()){face();prepare();return true}
  return false
 }
 if(kind==='lancero'){
  if(a.wind>0){
   if((a.wind-=d)<=0){
    release(1.7);env.swing(a)
    for(const h of env.heroes)if(h.hp>0&&a.dir*(h.x-a.x)>-.3&&abs(h.x-a.x)<3.4&&abs(h.z-a.z)<.62&&h.y<.75)env.hit(h,12,a.dir,.7)
   }
   return true
  }
  face()
  if(far<3.2&&abs(dz)<.45&&a.cd<=0&&!env.busy()){prepare();return true}
  walk(far>2.95?a.dir*2:far<2.1&&abs(a.x)<7?-a.dir*1.1:0,abs(dz)>.25?Math.sign(dz)*1.5:0)
  return true
 }
 // Inspector: conserva la distancia, pero camina más lento que los protagonistas.
 if(a.wind>0){
  if((a.wind-=d)<=0){release(2.3);env.swing(a);env.shots.push({x:a.x+a.dir*.7,z:a.z,dir:a.dir,t:0})}
  return true
 }
 face()
 if(far<7.5&&abs(dz)<.45&&a.cd<=0&&!env.busy()){prepare();return true}
 walk(far>5.4?a.dir*2:far<3.6&&abs(a.x)<7?-a.dir*1.7:0,abs(dz)>.25?Math.sign(dz)*1.5:0)
 return true
}
export function moveShots(shots,d,heroes,hit){
 return shots.filter(o=>{
  o.t+=d;o.x+=o.dir*6.6*d
  if(o.gone||abs(o.x)>9)return false
  const h=heroes.find(h=>h.hp>0&&!h.inv&&h.y<.8&&abs(h.x-o.x)<.5&&abs(h.z-o.z)<.6)
  if(h)hit(h,8,o.dir,.4)
  return !h
 })
}
// El escudo cubre de frente y baja mientras el legionario pega.
export function blocks(b,from){return b.troop==='legionario'&&b.shielded&&!(b.wind>0)&&!(b.stun>0)&&b.dir*(from.x-b.x)>0}

// Equipo independiente de la pose para conservar los avisos de alcance.
const ink='#201633',steel='#dfe6ee',wood='#8d5630',brass='#f3b84c'
function shape(c,points,fill,line=3){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 c.fillStyle=fill;c.fill();if(line){c.lineWidth=line;c.strokeStyle=ink;c.lineJoin='round';c.stroke()}
}
function pole(c,x1,x2){
 c.lineCap='round'
 c.lineWidth=11;c.strokeStyle=ink;c.beginPath();c.moveTo(x1,0);c.lineTo(x2,0);c.stroke()
 c.lineWidth=6;c.strokeStyle=wood;c.beginPath();c.moveTo(x1,0);c.lineTo(x2,0);c.stroke()
 c.fillStyle='#eead62';c.fillRect(x1,-3,x2-x1,1.6)
 for(const off of [x1+5,x2-17,x2-10]){
  c.fillStyle=ink;c.fillRect(off-1,-6,7,12)
  c.fillStyle=brass;c.fillRect(off,-5,5,10)
 }
}
export function drawThreat(c,b,x,y){
 if(!(b.wind>0)||b.stun>0||!['lancero','alabardero'].includes(b.troop))return
 const u=1-b.wind/b.windup
 c.save();c.translate(x,y);c.lineWidth=4;c.strokeStyle='#ffe77b';c.fillStyle='#ee284c66'
 if(b.troop==='lancero'){
  c.scale(b.dir,1);c.fillRect(0,-19,252*u,38);c.setLineDash([16,10]);c.strokeRect(0,-19,252,38)
 }else{
  c.beginPath();c.ellipse(0,0,178*u,37*u,0,0,7);c.fill()
  c.setLineDash([16,10]);c.beginPath();c.ellipse(0,0,178,37,0,0,7);c.stroke()
 }
 c.restore()
}
export function drawGear(c,b,t){
 if(!b.troop||b.dead||b.stun>0)return
 const ready=b.wind>0?1-b.wind/b.windup:0,strike=b.atk>.05
 c.save();c.scale(b.dir,1)
 if(b.troop==='lancero'){
  c.translate(18+(strike?70:-34*ready),-112);c.rotate(strike||b.wind>0?0:-.5)
  pole(c,-92,150);shape(c,[[145,-11],[158,-14],[192,0],[158,14],[145,11],[151,0]],steel)
  shape(c,[[151,0],[186,0],[158,12],[148,10]],'#68728e',0)
  shape(c,[[145,-6],[158,0],[145,6]],brass,2)
 }else if(b.troop==='alabardero'){
  c.translate(24,-112);c.rotate(strike?.25+3*sin(t*30):b.wind>0?-1.5-.7*ready:-1.25)
  pole(c,-80,122);shape(c,[[78,-4],[88,-42],[126,-38],[118,-4]],steel);shape(c,[[118,-7],[158,0],[118,7]],steel)
  shape(c,[[84,-18],[90,-40],[124,-36],[122,-28],[99,-32]],'#fffdf4',0)
  shape(c,[[83,-7],[101,-26],[119,-24],[116,-6]],'#74809c',0)
  shape(c,[[90,5],[84,25],[104,6]],steel)
 }else if(b.troop==='legionario'&&b.shielded){
  c.translate(b.wind>0?6:46,b.wind>0?-70:-96);if(b.wind>0)c.rotate(-.35)
  shape(c,[[-25,-60],[25,-60],[31,0],[25,60],[-25,60],[-31,0]],'#b3243f',5)
  shape(c,[[-17,-50],[17,-50],[22,0],[17,50],[-17,50],[-22,0]],'#d8394f',3)
  for(const dir of [-1,1]){
   c.save();c.scale(dir,dir)
   shape(c,[[0,-8],[-11,-32],[-3,-29],[3,-48],[11,-21],[3,-24]],brass,2)
   shape(c,[[10,-6],[25,-18],[23,-6],[18,-2],[23,1],[16,6],[10,5]],'#ffe290',2)
   c.restore()
  }
  c.fillStyle=brass
  c.beginPath();c.arc(0,0,11,0,7);c.fill();c.lineWidth=3;c.stroke()
 }else if(b.troop==='inspector'){
  c.translate(strike?72:38,-128-26*ready);c.rotate(-.12-.5*ready);ticket(c)
 }
 c.restore()
}
function ticket(c){
 shape(c,[[-17,-22],[17,-22],[17,22],[-17,22]],'#fff6d2')
 c.fillStyle='#d6314d';c.fillRect(-12,-17,24,8)
 c.fillStyle='#6b6480';for(let i=0;i<3;i++)c.fillRect(-12,-3+i*7,i===2?14:24,3)
}
export function drawShot(c,o,x,y){
 c.save()
 c.fillStyle='#39163259';c.beginPath();c.ellipse(x,y,25,6,0,0,7);c.fill()
 c.strokeStyle='#ffe77b99';c.lineWidth=4;c.beginPath();for(const k of [-12,4,18]){c.moveTo(x-o.dir*28,y-82+k);c.lineTo(x-o.dir*(58+k),y-82+k)}c.stroke()
 c.translate(x,y-80);c.rotate(o.t*13);c.scale(1.15,1.15);ticket(c);c.restore()
}
export const echoAlpha=b=>b.vanish>0?.08+.5*abs(b.vanish*2-.55)*.6:.82
export function drawEcho(c,b,t){
 c.save();c.lineWidth=3
 for(let j=0;j<3;j++){
  c.globalAlpha=(b.vanish>0?.8:.3)*(1-j*.25);c.strokeStyle=j%2?'#8df6ff':'#d49bff'
  c.beginPath();c.ellipse(0,-100,46+j*11+4*sin(t*9+j),104+j*7+3*cos(t*7+j),0,0,7);c.stroke()
 }
 c.restore()
}
