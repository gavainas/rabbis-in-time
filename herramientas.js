// HERR-01 · Herramientas para resolver partes de la pantalla (ver HERRAMIENTAS.md).
// El sistema está listo; el contenido de cada zona se carga en LAYOUT.
// Teclas: J1 B usa y N cambia; J2 K usa y L cambia. En táctil, el botón «Objeto».
const {abs,min,max,sin,cos,PI,hypot}=Math

export const TOOLS={
 soga:{name:'SOGA',color:'#d9a25a',hint:'SOGA: tirá de los ganchos o atraé a un guardia (B)'},
 lentes:{name:'LENTES',color:'#ff4d5e',hint:'LENTES: mostrá lo que está oculto por unos segundos (B)'},
 panuelo:{name:'PAÑUELO',color:'#8fe3ff',hint:'PAÑUELO: cubrite para cruzar el humo sin perder vida (B)'}
}
export const ORDER=['soga','lentes','panuelo']
export const LENS={on:6,rest:3}
const ROPE={reach:6,pull:5.5}

// Contenido por zona (índice de zona de Leon). Vacío a propósito: se llena con el diseño de cada nivel.
// Tipos de punto:
//  {kind:'regalo',x,z,tool}                 se consigue la herramienta al pasar por encima
//  {kind:'gancho',x,z,premio?,bloquea?,texto?}  la soga tira de él (palanca, toldo, puerta alta)
//  {kind:'oculto',x,z,premio?,bloquea?,texto?}  solo se ve con los lentes; B lo abre
//  {kind:'humo',x,z,w,d,dano?}               resta vida si no tenés el pañuelo puesto
// premio: 'comida' | 'poder' | 'puntos'. bloquea: true impide salir de la zona hasta resolverlo.
export const LAYOUT={}

// Sala de prueba (Leon.html#herramientas): las tres herramientas y un punto de cada tipo.
// Las herramientas quedan lejos de donde arrancan los jugadores, para juntarlas a propósito.
export const DEMO=[
 {kind:'regalo',x:-1.6,z:1.8,tool:'soga'},
 {kind:'regalo',x:-.4,z:-1.8,tool:'lentes'},
 {kind:'regalo',x:.8,z:1.8,tool:'panuelo'},
 {kind:'gancho',x:2,z:-2.2,premio:'poder',texto:'¡CAYÓ EL TOLDO!'},
 {kind:'oculto',x:5.4,z:1.2,premio:'comida',bloquea:true,texto:'¡UNA PUERTA ESCONDIDA!'},
 {kind:'humo',x:3.6,z:0,w:2.2,d:5,dano:4}
]

export function createTools(){return {have:[],sel:[0,0],lens:[0,0],rest:[0,0],scarf:[false,false],points:[],rope:[],tick:[0,0]}}
export function enterZone(T,zone,demo){
 T.points=(demo?DEMO:LAYOUT[zone]||[]).map(p=>({...p,done:false,show:0}))
 T.rope=[];T.lens=[0,0];T.rest=[0,0];T.scarf=[false,false]
}
export function give(T,id){if(TOOLS[id]&&!T.have.includes(id))T.have.push(id)}
export function current(T,h){return T.have.length?T.have[T.sel[h.id]%T.have.length]:null}
export function cycle(T,h){if(T.have.length)T.sel[h.id]=(T.sel[h.id]+1)%T.have.length;return current(T,h)}
export const lensOn=T=>T.lens.some(t=>t>0)
export function blocking(T){return T.points.find(p=>p.bloquea&&!p.done)||null}

function finish(p,env){
 p.done=true
 // El premio cae un poco hacia el centro, para que se vea antes de juntarlo.
 if(p.premio)env.reward(p.premio,p.x+(p.x>0?-1.8:1.8),p.z)
 env.notice(p.texto||'¡LISTO!')
 env.sound(523,.4,.14,'triangle',784)
}
function hookInReach(T,h){
 return T.points.filter(p=>p.kind==='gancho'&&!p.done&&h.dir*(p.x-h.x)>-.3&&abs(p.x-h.x)<ROPE.reach&&abs(p.z-h.z)<1.6)
  .sort((a,b)=>abs(a.x-h.x)-abs(b.x-h.x))[0]
}
function hiddenNear(T,h){return T.points.find(p=>p.kind==='oculto'&&!p.done&&abs(p.x-h.x)<1.6&&abs(p.z-h.z)<1.2)}

// Usa la herramienta: primero la que pide lo que tiene cerca, si no la elegida.
export function useTool(T,h,env){
 if(!T.have.length)return null
 const hook=T.have.includes('soga')&&hookInReach(T,h)
 if(hook){
  T.rope.push({from:h,x:hook.x,z:hook.z,t:0,len:.35});h.dir=hook.x>h.x?1:-1
  finish(hook,env);return 'soga'
 }
 const secret=T.have.includes('lentes')&&T.lens[h.id]>0&&hiddenNear(T,h)
 if(secret){finish(secret,env);return 'lentes'}
 const tool=current(T,h)
 if(tool==='soga'){
  const e=env.foes.filter(e=>e.hp>0&&!e.caught&&!e.fly&&!e.captain&&!e.leader&&!e.antiochus&&e.troop!=='grandote'&&h.dir*(e.x-h.x)>.4&&abs(e.x-h.x)<ROPE.pull&&abs(e.z-h.z)<.9)
   .sort((a,b)=>abs(a.x-h.x)-abs(b.x-h.x))[0]
  T.rope.push({from:h,x:e?e.x:h.x+h.dir*ROPE.pull,z:e?e.z:h.z,t:0,len:.35,foe:e||null})
  env.sound(330,.18,.1,'triangle',160)
  if(e){e.pull={x:h.x+h.dir*1.6,t:.3};e.stun=max(e.stun||0,.9);e.atk=e.wind=0;env.pop(e,'¡ENLAZADO!')}
  return 'soga'
 }
 if(tool==='lentes'){
  if(T.lens[h.id]>0){T.lens[h.id]=0;T.rest[h.id]=LENS.rest;return 'lentes'}
  if(T.rest[h.id]>0){env.pop(h,'¡ESPERÁ!');return null}
  T.lens[h.id]=LENS.on;env.sound(880,.3,.08,'sine',1320);return 'lentes'
 }
 if(tool==='panuelo'){
  T.scarf[h.id]=!T.scarf[h.id];env.pop(h,T.scarf[h.id]?'¡CUBIERTO!':'¡SIN PAÑUELO!');return 'panuelo'
 }
 return null
}

export function inSmoke(T,h){return T.points.find(p=>p.kind==='humo'&&abs(h.x-p.x)<p.w/2&&abs(h.z-p.z)<p.d/2)}
export function updateTools(T,d,env){
 for(const h of env.heroes){
  const id=h.id
  if(T.lens[id]>0&&(T.lens[id]-=d)<=0){T.lens[id]=0;T.rest[id]=LENS.rest}
  T.rest[id]=max(0,T.rest[id]-d)
  if(h.hp<=0)continue
  for(const p of T.points)if(p.kind==='regalo'&&!p.done&&abs(h.x-p.x)<1&&abs(h.z-p.z)<.9){
   p.done=true;give(T,p.tool);T.sel[id]=T.have.indexOf(p.tool)
   env.notice('¡CONSEGUISTE '+(p.tool==='lentes'?'LOS ':p.tool==='panuelo'?'EL ':'LA ')+TOOLS[p.tool].name+'!');env.say(TOOLS[p.tool].hint,4)
   env.sound(659,.5,.15,'triangle',988)
  }
  const smoke=inSmoke(T,h)
  if(smoke&&!T.scarf[id]){
   T.tick[id]-=d
   // El humo resta vida de a poco, sin empujar ni frenar.
   if(T.tick[id]<=0){T.tick[id]=.5;h.hp=max(0,h.hp-(smoke.dano||4)/2);env.pop(h,'¡COF!');if(!T.have.includes('panuelo'))env.say('El humo lastima: buscá algo para cubrirte',2)}
  }else T.tick[id]=0
 }
 for(const p of T.points)p.show=p.kind==='oculto'?max(0,min(1,p.show+(lensOn(T)?3:-3)*d)):p.show
 for(const e of env.foes)if(e.pull){
  e.pull.t-=d;e.x+=(e.pull.x-e.x)*min(1,10*d)
  if(e.pull.t<=0)e.pull=null
 }
 T.rope=T.rope.filter(r=>(r.t+=d)<r.len)
}

// Dibujo en el piso (antes de los personajes).
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
export function drawToolsWorld(c,T,X,Y,time,touch=false,duo=false){
 if(quiet.matches)time=.39
 for(const p of T.points){
  const x=X(p),y=Y(p)
  if(p.kind==='humo'){
   const w=p.w*74,dd=p.d*31
   c.save()
   const img=document.getElementById('umbral')
   // Sombra difusa. Las cuatro esquinas delimitan el daño sin tapar las baldosas.
   const g=c.createRadialGradient(x,y,0,x,y,w*.68)
   g.addColorStop(0,'#24122cac');g.addColorStop(1,'#24122c00')
   c.fillStyle=g;c.fillRect(x-w*.7,y-dd*.7,w*1.4,dd*1.4)
   for(const dx of [-1,1])for(const dy of [-1,1]){
    c.save();c.translate(x+dx*w/2,y+dy*dd/2);c.scale(-dx,-dy)
    const corner=new Path2D('M0 21V0H23L6 6Z')
    c.strokeStyle='#310e25';c.lineWidth=3;c.stroke(corner);c.fillStyle='#ffd17d';c.fill(corner)
    c.restore()
   }
   for(let i=0;i<3;i++){
    const u=(time*.46+i/3)%1
    c.globalAlpha=.8*sin(PI*u)
    const width=w*(.77+.33*u)
    c.drawImage(img,355,0,413,512,x-width/2+12*sin(i+time),y+dd*.4-width*1.24-u*72,width,width*1.24)
   }
   c.restore()
  }else if(p.kind==='regalo'&&!p.done){
   const bob=6*sin(time*4+p.x)
   c.save();c.translate(x,y-58+bob)
   c.fillStyle='#25132988';c.beginPath();c.ellipse(0,58-bob,34,8,0,0,7);c.fill()
   const halo=c.createRadialGradient(0,0,20,0,0,61)
   halo.addColorStop(0,'#fff7acc4');halo.addColorStop(1,'#ffc24e00')
   c.fillStyle=halo;c.fillRect(-62,-62,124,124)
   icon(c,p.tool,0,0,1.6)
   for(let j=0;j<3;j++){
    const f=(time*.72+.36*j)%1
    c.save();c.translate(40*cos(j*3+p.x),39-f*91)
    const s=sin(f*PI)*7;c.scale(s,s);c.fillStyle='#fffad7'
    c.fill(new Path2D('M0 -1L.21 -.23 1 0 .21 .23 0 1 -.21 .23 -1 0 -.21 -.23Z'));c.restore()
   }
   c.restore()
  }else if(p.kind==='gancho'&&!p.done){
   c.save();c.translate(x,y-190)
   c.drawImage(document.getElementById('objetos'),384,384,384,384,-63,-79,126,117)
   c.fillStyle='#ffe989';c.globalAlpha=.6+.4*sin(time*5);c.beginPath();c.arc(0,0,5,0,7);c.fill()
   c.restore()
  }else if(p.kind==='oculto'&&!p.done&&p.show>0){
   c.save();c.globalAlpha=p.show
   c.shadowColor='#ff4d5e';c.shadowBlur=18
   c.drawImage(document.getElementById('umbral'),0,0,350,512,x-94,y-263,188,275)
   c.shadowBlur=0;c.fillStyle='#fffadc';c.font='24px A';c.textAlign='center'
   c.strokeStyle='#400c25';c.lineWidth=5
   const action=touch?'OBJETO':duo?'B / K':'B'
   c.strokeText(action,x,y-125);c.fillText(action,x,y-125)
   c.restore()
  }
 }
}
// Encima de todo: la soga, el tinte de los lentes y los íconos de cada jugador.
export function drawToolsOverlay(c,T,heroes,X,Y,time,W,H){
 for(const r of T.rope){
  const u=min(1,r.t/(r.len*.5)),hx=X(r.from),hy=Y(r.from)-120,tx=X(r),ty=Y(r)-(r.foe?110:190)
  c.save();c.strokeStyle='#1c1126';c.lineWidth=7;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+tx)/2,(hy+ty)/2+30*(1-u),hx+(tx-hx)*u,hy+(ty-hy)*u);c.stroke()
  c.strokeStyle='#ab5727';c.lineWidth=5;c.stroke()
  c.setLineDash([3,4]);c.strokeStyle='#ffda79';c.lineWidth=4;c.stroke();c.restore()
 }
 if(lensOn(T)){
  const g=c.createRadialGradient(W/2,H/2,H*.25,W/2,H/2,H*.85)
  g.addColorStop(0,'#ff203400');g.addColorStop(1,'#ff203480')
  c.save();c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()
 }
 if(!T.have.length)return
 for(const h of heroes){
  const x0=h.id?W-400:120,y0=104
  T.have.forEach((id,i)=>{
   const x=x0+i*44,sel=current(T,h)===id,active=id==='lentes'?T.lens[h.id]>0:id==='panuelo'?T.scarf[h.id]:false
   c.save();c.translate(x+18,y0+18)
   c.fillStyle=sel?'#ffc547':'#15112be6';c.strokeStyle=active?'#ff4d5e':'#f5ad40';c.lineWidth=active?4:2
   c.beginPath();c.roundRect(-18,-18,36,36,8);c.fill();c.stroke()
   icon(c,id,0,0,.62)
   if(id==='lentes'&&T.lens[h.id]>0){c.fillStyle='#ff4d5e';c.fillRect(-16,14,32*T.lens[h.id]/LENS.on,3)}
   c.restore()
  })
 }
}
export function icon(c,id,x,y,s){
 const img=document.getElementById('objetos'),idx=ORDER.indexOf(id)
 if(!img?.naturalWidth||idx<0)return
 const side=s*52
 c.drawImage(img,(idx%2)*384,idx===2?384:0,384,384,x-side/2,y-side/2,side,side)
}
