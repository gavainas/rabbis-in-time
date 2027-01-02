// HERR-01 · Herramientas para resolver partes de la pantalla (ver HERRAMIENTAS.md).
// El sistema está listo; el contenido de cada zona se carga en LAYOUT.
// Teclas: J1 B usa y N cambia; J2 K usa y L cambia. Jugando solo, J1 usa con S y cambia con D.
// En táctil, los botones «Objeto» y «Cambiar». T.useKey es la letra que se muestra en pantalla.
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
// premio: 'comida' | 'poder' | 'puntos' | 'recuerdo' (con recuerdo:id; ya guardado, da puntos) | 'casete' (1000 puntos y poder lleno para los que están en pie).
// bloquea: true impide salir de la zona hasta resolverlo. look:'grieta' dibuja el muro rajado del mercado.
// HERR-02 (28/12): contenido de Egipto y Shushán. Nada bloquea la salida: todo es opcional.
// Números de zona: 0 muelle, 1 mercado, 4 calles de Shushán, 5 puerta del rey, 6 patio de Hamán.
export const LAYOUT={
 // Muelle: se consigue la soga y se baja el toldo de un puesto.
 0:[{kind:'regalo',x:-2.4,z:1.5,tool:'soga'},
    {kind:'gancho',x:4.2,z:-2.2,premio:'poder',texto:'¡CAYÓ EL TOLDO!'}],
 // Mercado: los lentes muestran la grieta del muro y, detrás, el casete del lado B
 // (idea del visor de ChatGPT, rama gameplay/visor-nilo).
 1:[{kind:'regalo',x:-2.6,z:1.4,tool:'lentes'},
    {kind:'oculto',x:-4.2,z:-2.2,look:'grieta',premio:'casete',texto:'¡CASETE! +1000 · PODER LLENO'}],
 // Calles de Shushán: el humo de los faroles; el pañuelo deja cruzarlo.
 4:[{kind:'regalo',x:-3.6,z:1.5,tool:'panuelo'},
    {kind:'humo',x:1.4,z:-1.3,w:2.4,d:2.6,dano:4}],
 // Puerta del rey: la soga baja un estandarte con comida.
 5:[{kind:'gancho',x:3.8,z:-2.2,premio:'comida',texto:'¡BAJÓ EL ESTANDARTE!'}],
 // Patio de Hamán: con los lentes se ve cuál es el verdadero (lo dibuja main.js).
 // Los lentes también se consiguen acá, para «Solo jefes» y «Práctica».
 6:[{kind:'regalo',x:-4.6,z:1.6,tool:'lentes'}],
 // PROG-06 (28/12): de Judea a La Grieta. Las zonas de jefe no tienen puntos.
 // Al empezar una época desde el selector, la primera zona ofrece las herramientas que esa época usa.
 // Los Olivos: la soga sacude una rama alta y caen aceitunas.
 7:[{kind:'regalo',x:-4.4,z:1.6,tool:'soga'},
    {kind:'gancho',x:3.6,z:-2.2,premio:'comida',texto:'¡CAYERON ACEITUNAS!'},
    // REC-02: secreto con la soga; guarda un recuerdo (recuerdos.js).
    {kind:'gancho',x:-.8,z:-2.2,premio:'recuerdo',recuerdo:'judea-olivos',texto:'¡ALGO COLGABA DE LA RAMA!'}],
 // La Ventana: los lentes muestran una lámpara guardada detrás del muro (las vasijas quedan al fondo).
 8:[{kind:'regalo',x:-5,z:1.6,tool:'lentes'},
    {kind:'oculto',x:4.6,z:1.6,premio:'poder',texto:'¡UNA LÁMPARA GUARDADA!'},
    // REC-02: secreto con los lentes; guarda un recuerdo (recuerdos.js).
    {kind:'oculto',x:-4.8,z:-2.2,look:'grieta',premio:'recuerdo',recuerdo:'judea-ventana',texto:'¡UN SECRETO EN EL MURO!'}],
 // Vía Apia: el polvo del camino; con el pañuelo se cruza sin perder vida.
 10:[{kind:'regalo',x:-4.4,z:1.6,tool:'panuelo'},{kind:'regalo',x:-4.4,z:-1.6,tool:'soga'},
     {kind:'humo',x:1.6,z:-1.2,w:2.6,d:2.8,dano:4}],
 // Los Arcos: la soga baja un estandarte.
 11:[{kind:'gancho',x:4,z:-2.2,premio:'comida',texto:'¡BAJÓ EL ESTANDARTE!'}],
 // La Muralla: una piedra suelta esconde un casete.
 13:[{kind:'regalo',x:-4.6,z:1.6,tool:'lentes'},{kind:'regalo',x:-4.6,z:-1.6,tool:'soga'},
     {kind:'oculto',x:4.4,z:-2.2,look:'grieta',premio:'casete',texto:'¡CASETE! +1000 · PODER LLENO'}],
 // El Taller: la soga tira de una cadena alta (las ruedas quedan a la izquierda).
 14:[{kind:'gancho',x:4.6,z:-2.2,premio:'poder',texto:'¡SE DESTRABÓ LA CADENA!'}],
 // Montevideo: un casete escondido detrás de una pared pintada.
 16:[{kind:'regalo',x:-4.6,z:1.6,tool:'lentes'},{kind:'regalo',x:-4.6,z:-1.6,tool:'panuelo'},
     {kind:'oculto',x:3.8,z:-2.2,look:'grieta',premio:'casete',texto:'¡CASETE! +1000 · PODER LLENO'}],
 // La Terminal: el vapor de un tren; el pañuelo deja cruzarlo.
 17:[{kind:'humo',x:1.2,z:-1.1,w:2.4,d:3,dano:4}],
 // Los Recuerdos: una sala que pide las tres herramientas.
 19:[{kind:'regalo',x:-5,z:1.8,tool:'soga'},{kind:'regalo',x:-5,z:0,tool:'lentes'},{kind:'regalo',x:-5,z:-1.8,tool:'panuelo'},
     {kind:'gancho',x:-1,z:-2.2,premio:'comida',texto:'¡UN RECUERDO CAYÓ DEL TECHO!'},
     {kind:'humo',x:2,z:-1.2,w:2.2,d:2.6,dano:4},
     {kind:'oculto',x:4.8,z:1.4,look:'grieta',premio:'casete',texto:'¡CASETE! +1000 · PODER LLENO'}],
 // La Vitrina: un casete detrás del vidrio.
 20:[{kind:'oculto',x:4.4,z:-2.2,look:'grieta',premio:'casete',texto:'¡CASETE! +1000 · PODER LLENO'}]
}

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

export function createTools(){return {have:[],sel:[0,0],lens:[0,0],rest:[0,0],scarf:[false,false],points:[],rope:[],tick:[0,0],got:[],pending:[],zone:-1}}
export function enterZone(T,zone,demo){
 // Premio único: lo que se juntó en una zona cuenta recién al pasar a otra.
 // Si reintentás la misma zona, el premio vuelve, igual que el puntaje.
 if(zone!==T.zone){for(const k of T.pending)if(!T.got.includes(k))T.got.push(k);T.zone=zone}
 T.pending=[]
 // Una herramienta que ya tenés no vuelve a aparecer.
 T.points=(demo?DEMO:LAYOUT[zone]||[]).map((p,i)=>({...p,key:demo?null:zone+':'+i,done:false,show:0}))
  .filter(p=>p.kind!=='regalo'||!T.have.includes(p.tool))
 for(const p of T.points)if(p.premio&&p.key&&T.got.includes(p.key))p.done=true
 T.rope=[];T.lens=[0,0];T.rest=[0,0];T.scarf=[false,false]
}
export function give(T,id){if(TOOLS[id]&&!T.have.includes(id))T.have.push(id)}
export function current(T,h){return T.have.length?T.have[T.sel[h.id]%T.have.length]:null}
export function cycle(T,h){if(T.have.length)T.sel[h.id]=(T.sel[h.id]+1)%T.have.length;return current(T,h)}
export const lensOn=T=>T.lens.some(t=>t>0)
export function blocking(T){return T.points.find(p=>p.bloquea&&!p.done)||null}

function finish(T,p,env){
 p.done=true
 if(p.key&&p.premio)T.pending.push(p.key)
 // El premio cae un poco hacia el centro, para que se vea antes de juntarlo.
 if(p.premio)env.reward(p.premio,p.x+(p.x>0?-1.8:1.8),p.z,p)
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
  finish(T,hook,env);return 'soga'
 }
 const secret=T.have.includes('lentes')&&T.lens[h.id]>0&&hiddenNear(T,h)
 if(secret){finish(T,secret,env);return 'lentes'}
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
   env.notice('¡CONSEGUISTE '+(p.tool==='lentes'?'LOS ':'LA ')+TOOLS[p.tool].name+'!');env.say(TOOLS[p.tool].hint.replace('(B)','('+(T.useKey||'B')+')'),4)
   env.sound(659,.5,.15,'triangle',988)
  }
  // MG-05: durante un desafío de la campaña el humo no lastima (el desafío no puede hacer perder el nivel).
  const smoke=!env.pausaHumo&&inSmoke(T,h)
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
export function drawToolsWorld(c,T,X,Y,time){
 for(const p of T.points){
  const x=X(p),y=Y(p)
  if(p.kind==='humo'){
   const w=p.w*74,dd=p.d*31
   c.save()
   c.globalAlpha=.28;c.fillStyle='#5b5468';c.beginPath();c.ellipse(x,y,w/2,dd/2,0,0,7);c.fill()
   for(let i=0;i<22;i++){
    const u=(i*.37+time*.16)%1,px=x+(((i*53)%100)/100-.5)*w,py=y+(((i*29)%100)/100-.5)*dd-u*170
    c.globalAlpha=.55*(1-u)
    c.fillStyle=i%3?'#6f6a80':'#a7a2b6';c.beginPath();c.ellipse(px,py,40+26*u,26+16*u,0,0,7);c.fill()
   }
   c.globalAlpha=.5;c.strokeStyle='#d6d2e4';c.lineWidth=3;c.setLineDash([12,9]);c.strokeRect(x-w/2,y-dd/2,w,dd)
   c.restore()
  }else if(p.kind==='regalo'&&!p.done){
   const bob=6*sin(time*4+p.x)
   c.save();c.translate(x,y-58+bob)
   c.fillStyle='#39163259';c.beginPath();c.ellipse(0,58-bob,26,7,0,0,7);c.fill()
   c.fillStyle='#1c1126';c.beginPath();c.arc(0,0,27,0,7);c.fill()
   c.strokeStyle='#ffc547';c.lineWidth=4;c.beginPath();c.arc(0,0,27,0,7);c.stroke()
   icon(c,p.tool,0,0,1);c.restore()
  }else if(p.kind==='gancho'&&!p.done){
   c.save();c.translate(x,y-190)
   // Viga de madera con un aro colgando.
   c.fillStyle='#1c1126';c.fillRect(-46,-44,92,16);c.fillStyle='#8d5630';c.fillRect(-43,-41,86,10)
   c.strokeStyle='#d9a25a';c.lineWidth=3;c.beginPath();c.moveTo(0,-30);c.lineTo(0,-17);c.stroke()
   c.strokeStyle='#1c1126';c.lineWidth=9;c.beginPath();c.arc(0,0,18,PI*.1,PI*1.9);c.stroke()
   c.strokeStyle='#d9a25a';c.lineWidth=5;c.beginPath();c.arc(0,0,18,PI*.1,PI*1.9);c.stroke()
   c.fillStyle='#ffc547';c.globalAlpha=.6+.4*sin(time*5);c.beginPath();c.arc(0,0,5,0,7);c.fill()
   c.restore()
  }else if(p.kind==='oculto'&&p.look==='grieta'){
   if(p.done||p.show>0)grieta(c,p,x,y,time,T.useKey||'B')
  }else if(p.kind==='oculto'&&!p.done&&p.show>0){
   c.save();c.globalAlpha=p.show
   // Una puerta en arco, marcada en rojo como la ven los lentes.
   c.shadowColor='#ff4d5e';c.shadowBlur=18
   c.fillStyle='#ff3a4f40';c.strokeStyle='#ff4d5e';c.lineWidth=6;c.setLineDash([14,8])
   c.beginPath();c.moveTo(x-70,y);c.lineTo(x-70,y-200);c.arc(x,y-200,70,PI,0);c.lineTo(x+70,y);c.closePath();c.fill();c.stroke()
   c.setLineDash([]);c.shadowBlur=0;c.fillStyle='#ffd0d6';c.font='bold 22px sans-serif';c.textAlign='center'
   c.fillText(T.useKey||'B',x,y-226)
   c.restore()
  }
 }
}
// Muro rajado del mercado, adaptado del visor de ChatGPT: con los lentes se ven las grietas;
// abierto, queda el hueco con el casete y una lluvia de cascotes.
function grieta(c,p,x,y,time,key='B'){
 if(p.done&&p.open==null)p.open=time
 c.save();c.globalAlpha=1;c.translate(x,y-150);c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#fff6aa';c.shadowColor='#ff3400';c.shadowBlur=10
 if(p.done){
  const hueco=new Path2D('M-56 -22L-22 -30L-9 -24L38 -29L57 -10L49 11L56 22L17 27L-43 25L-59 8Z')
  c.fillStyle='#24152e';c.fill(hueco);c.stroke(hueco)
  // Casete del lado B dentro del hueco; si el premio es otro (un recuerdo), queda el hueco con un brillo.
  c.shadowBlur=0
  if(p.premio==='casete'){
   c.fillStyle='#ffbe52';c.fillRect(-25,-16,50,32)
   c.fillStyle='#341638';c.fillRect(-20,-9,40,13)
   c.fillStyle='#fffada';for(const i of [-12,12]){c.beginPath();c.arc(i,-3,4,0,7);c.fill()}
  }else{c.globalAlpha=.35+.2*sin(time*4);c.fillStyle='#ffd24a';c.beginPath();c.ellipse(0,0,30,14,0,0,7);c.fill();c.globalAlpha=1}
  const t=min(1,(time-p.open)/.65)
  if(t<1){
   c.fillStyle='#d9b27a';c.globalAlpha=1-t
   for(let j=0;j<15;j++){const a=j*2.4;c.fillRect(cos(a)*120*t,sin(a)*90*t+100*t*t,10,8)}
  }
 }else{
  c.globalAlpha=p.show
  c.stroke(new Path2D('M-76 -20L-55 0L-44 -9L-18 4M-55 0L-62 21M17 0L40 15L56 -6L74 0M40 15L42 25'))
  c.beginPath();c.arc(0,0,23+3*sin(time*7),0,7);c.stroke()
  c.shadowBlur=0;c.fillStyle='#ffd0d6';c.font='bold 22px sans-serif';c.textAlign='center';c.fillText(key,0,-40)
 }
 c.restore()
}
// Marca sobre el verdadero Hamán cuando alguien tiene los lentes prendidos (idea del visor de ChatGPT).
export function markReal(c,T,real,X,Y){
 if(!lensOn(T)||!real||real.hp<=0||real.fly||real.caught)return
 c.save();c.globalAlpha=1;c.translate(X(real),Y(real))
 c.strokeStyle='#fff8a8';c.lineWidth=5;c.shadowColor='#380d18';c.shadowBlur=6
 c.beginPath();c.ellipse(0,0,74,17,0,0,7);c.stroke()
 c.stroke(new Path2D('M-24 -12L0 9L24 -12'))
 c.restore()
}
// Encima de todo: la soga, el tinte de los lentes y los íconos de cada jugador.
export function drawToolsOverlay(c,T,heroes,X,Y,time,W,H){
 c.save();c.globalAlpha=1
 for(const r of T.rope){
  const u=min(1,r.t/(r.len*.5)),hx=X(r.from),hy=Y(r.from)-120,tx=X(r),ty=Y(r)-(r.foe?110:190)
  c.save();c.strokeStyle='#1c1126';c.lineWidth=7;c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo((hx+tx)/2,(hy+ty)/2+30*(1-u),hx+(tx-hx)*u,hy+(ty-hy)*u);c.stroke()
  c.strokeStyle='#d9a25a';c.lineWidth=4;c.stroke();c.restore()
 }
 if(lensOn(T)){
  // Filtro del visor de ChatGPT: un velo rojo en toda la pantalla y bordes más oscuros.
  c.save();c.fillStyle='#c300163d';c.fillRect(0,0,W,H-50)
  const g=c.createRadialGradient(W/2,340,212,W/2,340,730)
  g.addColorStop(0,'#89001800');g.addColorStop(1,'#610016c9')
  c.fillStyle=g;c.fillRect(0,0,W,H-50);c.restore()
 }
 if(!T.have.length){c.restore();return}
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
 c.restore()
}
export function icon(c,id,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round'
 if(id==='soga'){
  c.strokeStyle='#1c1126';c.lineWidth=7;c.beginPath();c.arc(-3,2,11,0,7);c.stroke()
  c.strokeStyle='#d9a25a';c.lineWidth=4;c.beginPath();c.arc(-3,2,11,0,7);c.stroke()
  c.beginPath();c.moveTo(6,-6);c.lineTo(15,-15);c.stroke()
  c.strokeStyle='#dfe6ee';c.lineWidth=3;c.beginPath();c.arc(15,-11,4,PI*1.2,PI*.3);c.stroke()
 }else if(id==='lentes'){
  c.fillStyle='#ff4d5e';c.strokeStyle='#1c1126';c.lineWidth=3
  for(const sx of [-9,9]){c.beginPath();c.ellipse(sx,0,8,6,0,0,7);c.fill();c.stroke()}
  c.beginPath();c.moveTo(-2,-1);c.lineTo(2,-1);c.stroke()
 }else{
  c.fillStyle='#8fe3ff';c.strokeStyle='#1c1126';c.lineWidth=3
  c.beginPath();c.moveTo(-15,-6);c.quadraticCurveTo(0,-11,15,-6);c.lineTo(11,8);c.quadraticCurveTo(0,13,-11,8);c.closePath();c.fill();c.stroke()
  c.beginPath();c.moveTo(-9,1);c.lineTo(9,1);c.stroke()
 }
 c.restore()
}
