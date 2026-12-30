// Una fiesta por nivel (JEFES.md): lo que cada fiesta suma a la pelea contra su jefe.
// FI-03 Lag BaOmer · Turno Rufo, FI-04 Shabat · Relojero,
// FI-05 Sucot · Inspectora, FI-06 Simjat Torá · Coleccionista.
// (Purim está en matraca, Janucá en luces.js y Pésaj en faraon.js y mar.js.)
// Las velas, el lulav, el etrog y la ronda nunca reciben golpes ni se usan para pegar.
const F='#160e2d',ORO='#ffcc49'
const lim=(x,a,b)=>Math.max(a,Math.min(b,x))
const suave=u=>{u=lim(u,0,1);return u*u*(3-2*u)}
const CLASE={PREFECTO:'fogata',RELOJERO:'sol',INSPECTORA:'pasaje',COLECCIONISTA:'ronda'}
const NOMBRE={PREFECTO:'TURNO RUFO'}
export const nombre=l=>NOMBRE[l]||l
export const nuevaFiesta=jefe=>({tipo:CLASE[jefe],t:0,visto:false,fin:null,listo:false,
 // Lag BaOmer: la fogata se prende una vez por acto, en los actos 2 y 3.
 fuego:0,prendida:null,acto:0,usos:0,
 sol:.12,meta:.12,velas:0,
 sello:0,sube:0,
 baile:0})
export const FOGATA={x:0,z:-2.7},ALCANCE=2.3
const FLECHAS={desde:.8,hasta:2.4}
export const fogataLista=f=>f?.tipo==='fogata'&&f.visto&&f.fin==null&&f.acto>=1&&f.usos<f.acto&&f.prendida==null
// C junto a la fogata: la prende. Devuelve true si se usó.
export function prenderFogata(f,a){
 if(!fogataLista(f)||Math.abs(a.x-FOGATA.x)>1.5||Math.abs(a.z-FOGATA.z)>1.5)return false
 f.prendida=0;f.usos=f.acto;f.dado=new Set;return true
}
export const subiendo=f=>f?.tipo==='pasaje'&&f.fin!=null&&f.fin>1.5
const PUERTA={x:2.75,z:-3.3}
export function subir(f,a,d){
 const dx=PUERTA.x+a.id*.5-a.x,dz=PUERTA.z-a.z,l=Math.hypot(dx,dz),p=Math.min(l,6.5*d)
 a.atk=a.vx=a.roll=0
 if(l>.02){a.x+=dx/l*p;a.z+=dz/l*p;a.dir=dx<-.05?-1:1;a.walk=Math.sin(f.t*14)}else a.walk=0
}
// Corre cada cuadro en la zona del jefe. Devuelve lo que pasó, para sonido y carteles.
export function moverFiesta(f,jefe,foes,d,hit){
 f.t+=d
 let que=null
 const vivo=jefe&&jefe.hp>0
 if(vivo&&!f.visto){f.visto=true;que='llega'}
 if(f.visto&&!vivo&&f.fin==null){f.fin=0;f.prendida=null;que='vence'}
 else if(f.fin!=null)f.fin+=d
 const acto=vivo?jefe.act||0:f.acto,cambio=vivo&&acto!==f.acto
 if(cambio)f.acto=acto
 if(f.tipo==='fogata'){
  if(cambio)que='lena'
  if(f.prendida!=null){
   const antes=f.prendida;f.prendida+=d
   if(antes<FLECHAS.desde&&f.prendida>=FLECHAS.desde)que='flechas'
   if(f.prendida>FLECHAS.desde&&f.prendida<FLECHAS.hasta)for(const e of foes){
    if(!(e.hp>0)||e.fly||e.caught||f.dado.has(e)||Math.abs(e.x-FOGATA.x)>ALCANCE)continue
    if(e===jefe){
     if(e.pause>0||e.tired>0)continue
     f.dado.add(e);e.mark=null;e.charge=null;e.wind=e.atk=e.vx=0;e.y=0;e.tired=2.4;e.rest=Math.max(e.rest||0,1.2);que='mareado'
    }else{f.dado.add(e);hit(e,40,e.x<FOGATA.x?-1:1,1)}
   }
   if(f.prendida>FLECHAS.hasta+.5)f.prendida=null
  }
  f.fuego+=((f.prendida!=null||f.fin!=null?1:0)-f.fuego)*Math.min(1,5*d)
  f.listo=f.fin!=null&&f.fin>1.3
 }else if(f.tipo==='sol'){
  if(vivo){
   f.meta=Math.min(.84,f.meta+.006*d)
   // Al rebobinar adelanta el sol; cada acto ganado se lo hace retroceder.
   const k=jefe.clk
   if(k?.kind==='rewind'&&k!==f.salto){f.salto=k;f.meta=Math.min(.84,f.meta+.14);que='adelanta'}
   if(cambio){f.meta=Math.max(.1,f.meta-.16);que='retrocede'}
  }else if(f.fin!=null){
   if(f.fin>.5)f.velas=Math.min(2,f.velas+d*1.6)
   if(f.fin>1.8){f.meta=1;if(!f.shabat){f.shabat=true;que='shabat'}}
   f.listo=f.fin>3.6
  }
  f.sol+=(f.meta-f.sol)*Math.min(1,2.2*d)
 }else if(f.tipo==='pasaje'){
  if(f.visto)f.sello=Math.min(1,f.sello+d*2.6)
  if(f.fin!=null){
   if(f.fin>.5&&!f.pase){f.pase=true;que='pase'}
   if(f.fin>1.5)f.sube=suave((f.fin-2.3)/.5)
   f.listo=f.fin>3
  }
 }else if(f.tipo==='ronda'){
  if(cambio&&acto===2)que='ronda'
  f.baile+=((f.acto===2?1:0)-f.baile)*Math.min(1,2*d)
  if(vivo&&acto===2&&jefe.finale==null){
   // Empujado de un golpe contra el borde: la ronda lo devuelve mareado. Descansa 5 s entre vez y vez.
   f.descanso=Math.max(0,(f.descanso||0)-d)
   if(!f.descanso&&!(jefe.pause>0)&&!jefe.mark?.leap&&Math.abs(jefe.x)>4&&Math.sign(jefe.vx)===Math.sign(jefe.x)&&Math.abs(jefe.vx)>1){
    f.descanso=5;jefe.vx=-Math.sign(jefe.x)*16;jefe.tired=Math.max(jefe.tired,2.4);jefe.stun=.3
    jefe.clk=jefe.mark=null;jefe.wind=jefe.atk=0;f.salta=f.t;que='devuelve'
   }
  }
  f.listo=true
 }
 return que
}

const forma=(c,d,f,l=4)=>{const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=F;c.lineWidth=l;c.stroke(p)}}
function llama(c,x,y,h,t){
 const v=h*.09*Math.sin(t*9)
 for(const [k,f] of [[1,'#ff7a1f'],[.68,'#ffc23b'],[.36,'#fff6cf']]){
  c.fillStyle=f;c.beginPath();c.moveTo(x+v,y-h*k);c.bezierCurveTo(x+h*.42*k,y-h*.45*k,x+h*.3*k,y,x,y);c.bezierCurveTo(x-h*.3*k,y,x-h*.42*k,y-h*.45*k,x+v,y-h*k);c.fill()
 }
}
const halo=(c,x,y,r,color,a)=>{const g=c.createRadialGradient(x,y,3,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1}
// Persona simple, de frente o de espaldas. Rasgos mínimos: van a la distancia.
function persona(c,x,y,s,p,t){
 c.save();c.translate(x,y);c.scale(s,s)
 const m=5*Math.sin(t*7+p.fase),alza=p.alza??0
 forma(c,`M-14 -4 L${-15+m} 26 -4 26 1 0ZM14 -4 L${15+m} 26 4 26 -1 0Z`,p.pie||'#3a2a3f')
 // Brazos: hacia los costados, para darse las manos.
 forma(c,`M-20 -66 L-55 ${-50-alza} -53 ${-38-alza} -16 -48ZM20 -66 L55 ${-50+alza} 53 ${-38+alza} 16 -48Z`,p.ropa)
 forma(c,p.largo?'M-20 -72 Q0 -80 20 -72 L27 14 Q0 20 -27 14Z':'M-20 -72 Q0 -80 20 -72 L20 2 Q0 8 -20 2Z',p.ropa)
 forma(c,p.largo?'M-22 -34 Q0 -26 22 -34':'M-20 -16 Q0 -9 20 -16',null,4)
 c.strokeStyle=p.vivo;c.lineWidth=5;c.beginPath();c.moveTo(-20,-25);c.quadraticCurveTo(0,-17,20,-25);c.stroke()
 c.fillStyle=p.piel;c.beginPath();c.arc(0,-92,16,0,7);c.fill();c.strokeStyle=F;c.lineWidth=4;c.stroke()
 if(p.barba)forma(c,'M-15 -92 Q-13 -68 0 -66 Q13 -68 15 -92 Q0 -82 -15 -92Z',p.barba,3)
 if(p.gorro==='turbante')forma(c,'M-19 -97 Q-21 -119 0 -119 Q21 -119 19 -97 Q0 -90 -19 -97Z',p.tela)
 else if(p.gorro==='manto')forma(c,'M-21 -70 Q-28 -114 0 -115 Q28 -114 21 -70 Q17 -100 0 -101 Q-17 -100 -21 -70Z',p.tela)
 else if(p.gorro==='sombrero')forma(c,'M-27 -98 Q0 -92 27 -98 L16 -103 Q15 -122 0 -121 Q-15 -122 -16 -103Z',p.tela)
 else forma(c,'M-15 -98 Q-13 -112 0 -112 Q13 -112 15 -98 Q0 -103 -15 -98Z',p.tela,3)
 if(p.cara){c.fillStyle=F;for(const e of [-6,6]){c.beginPath();c.arc(e,-93,2.3,0,7);c.fill()};c.strokeStyle=p.barba?'#fff5df':F;c.lineWidth=2.5;c.beginPath();c.arc(0,-88,6,.35,2.8);c.stroke()}
 c.restore()
}
// Un personaje por cada época que ayudaron, y la bobe Raquel en el centro.
const RONDA=[
 {ropa:'#e2cfa0',vivo:'#8c3b34',piel:'#a8683a',gorro:'manto',tela:'#c65b43',largo:1},
 {ropa:'#8c5a34',vivo:'#e9c46a',piel:'#8d5630',gorro:'turbante',tela:'#efe2c2',barba:'#3b2418'},
 {ropa:'#1f8f97',vivo:'#ffcc49',piel:'#c98653',gorro:'turbante',tela:'#7a2f7d',barba:'#2b1a1a'},
 {ropa:'#5a7d3a',vivo:'#e9dfc7',piel:'#b87342',tela:'#e9dfc7',barba:'#5a321c'},
 {ropa:'#7b4aa8',vivo:'#ffe9b0',piel:'#e4b48c',gorro:'manto',tela:'#f3ead8',largo:1},
 {ropa:'#dfe3ea',vivo:'#2f5fb0',piel:'#c08050',tela:'#2f5fb0',barba:'#8a8a92'},
 {ropa:'#2e3f73',vivo:'#d9a23a',piel:'#d49a6c',gorro:'sombrero',tela:'#22203a',barba:'#6b3a1f'},
 {ropa:'#c2405a',vivo:'#ffd9a0',piel:'#dba77e',gorro:'manto',tela:'#30466e',largo:1},
 {ropa:'#2b8a6b',vivo:'#fff5df',piel:'#96603a',tela:'#ffcc49'}
].map((p,i)=>({...p,fase:i*.9,cara:1}))

// Sobre el fondo y detrás de todos los personajes.
export function fiestaFondo(c,f,t,foco){
 if(!f)return
 const px=-foco*3
 c.save();c.lineJoin=c.lineCap='round'
 if(f.tipo==='sol'){
  // De la tarde al anochecer: el fondo pintado es la noche.
  const dia=1-suave(f.sol),cielo=f.sol<.85?.85-.4*f.sol/.85:.45*(1-(f.sol-.85)/.15)
  for(const [x,w] of [[0,362+px],[938+px,360-px]]){
   const g=c.createLinearGradient(0,0,0,315);g.addColorStop(0,'#e0609a');g.addColorStop(.55,'#ff9a4a');g.addColorStop(1,'#ffca6b')
   c.save();c.beginPath();c.rect(x,0,w,315);c.clip();c.globalCompositeOperation='screen';c.globalAlpha=cielo;c.fillStyle=g;c.fillRect(x,0,w,315);c.restore()
  }
  c.fillStyle='#ffb25a';c.globalAlpha=.16*dia;c.fillRect(0,0,1280,720)
  c.fillStyle='#120a3a';c.globalAlpha=.34*suave((f.sol-.55)/.45);c.fillRect(0,0,1280,720);c.globalAlpha=1
  const sx=234+px,sy=135+118*f.sol
  c.save();c.beginPath();c.rect(150,0,190,246);c.clip()
  halo(c,sx,sy,120,'#ffd05a',.85*(1-.5*f.sol))
  c.fillStyle='#fff0a0';c.strokeStyle='#ff8a2a';c.lineWidth=5;c.beginPath();c.arc(sx,sy,31,0,7);c.fill();c.stroke();c.restore()
  // Las velas de Shabat, en la ventana de la derecha. Esperan apagadas toda la pelea.
  const vx=865+px,vy=296
  if(f.velas)halo(c,vx,vy-60,170,'#ffd873',Math.min(1,f.velas)*.9)
  forma(c,`M${vx-50} ${vy} H${vx+50} V${vy+12} H${vx-50}Z`,'#f4ead0')
  for(const [i,dx] of [-22,22].entries()){
   forma(c,`M${vx+dx-13} ${vy} L${vx+dx-5} ${vy-9} V${vy-20} H${vx+dx+5} V${vy-9} L${vx+dx+13} ${vy}Z`,'#dfe3ea',3)
   forma(c,`M${vx+dx-6} ${vy-20} V${vy-58} H${vx+dx+6} V${vy-20}Z`,'#fffaf0',3)
   if(f.velas>i)llama(c,vx+dx,vy-58,30*Math.min(1,f.velas-i),t+i)
  }
 }else if(f.tipo==='pasaje')cartel(c,f,t,286+px)
 else if(f.tipo==='fogata'&&f.fuego>.02){
  // Los alumnos de Rabí Akiva, arriba, en el borde del muro.
  c.globalAlpha=Math.min(1,f.fuego*1.4)
  for(const [i,x] of [222,292,362,918,988,1058].entries()){
   const lado=x<640?1:-1,tira=f.prendida!=null&&f.prendida>FLECHAS.desde-.35&&f.prendida<FLECHAS.hasta
   persona(c,x+px,272,.62,{...RONDA[[1,3,5,6,1,3][i]],fase:i},tira?i:0)
   c.save();c.translate(x+px+lado*24,232);c.scale(lado,1);c.rotate(-.5);c.strokeStyle=F;c.lineWidth=8;c.beginPath();c.arc(-8,0,27,-1.25,1.25);c.stroke();c.strokeStyle='#c98a4a';c.lineWidth=4;c.stroke()
   c.strokeStyle='#fff5df';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-26);c.lineTo(tira&&Math.sin(t*20+i)>0?-14:0,0);c.lineTo(0,26);c.stroke();c.restore()
  }
  c.globalAlpha=1
 }else if(f.tipo==='ronda'&&f.baile>.02){
  halo(c,640,420,560,'#ffcf6a',.34*f.baile)
  const eco=f.salta!=null?Math.max(0,1-(f.t-f.salta)*2):0
  for(let i=0;i<13;i++){
   // Giran despacio de la mano; los que salen por un lado entran por el otro.
   const u=((i/13+t*.035)%1+1)%1,x=-70+1420*u,borde=Math.abs(u-.5)*2
   const y=424+54*borde**3-7*Math.abs(Math.sin(t*5+i*Math.PI/2))-26*eco+90*(1-f.baile)
   c.globalAlpha=f.baile;persona(c,x,y,.98+.26*borde**3,{...RONDA[i%9],alza:10*Math.sin(t*5+i*Math.PI/2)},t)
  }
  c.globalAlpha=1
 }
 c.restore()
}
// Cartel de la terminal: el estuche con el lulav y el etrog, y el sello encima.
function cartel(c,f,t,x){
 const y=126
 c.strokeStyle=F;c.lineWidth=7;c.beginPath();c.moveTo(x-84,96);c.lineTo(x-84,y);c.moveTo(x+84,96);c.lineTo(x+84,y);c.stroke()
 forma(c,`M${x-118} ${y} H${x+118} V${y+122} H${x-118}Z`,'#fff5df',6)
 forma(c,`M${x-118} ${y} H${x+118} V${y+25} H${x-118}Z`,'#2e4f8f',5)
 c.fillStyle='#fff5df';c.font='700 19px B';c.textAlign='center';c.textBaseline='middle';c.fillText('EQUIPAJE  ·  SUCOT',x,y+14)
 c.save();c.translate(x-28,y+58);c.rotate(-1.4);c.scale(.95,.95)
 // Lulav con mirto y sauce, atados.
 forma(c,'M-9 24 Q-24 0 -20 -26 L-10 -12ZM9 24 Q24 2 21 -20 L10 -10Z','#6fae4a',3)
 forma(c,'M-6 32 L-8 -48 0 -72 8 -48 6 32Z','#3f8a3c',4);c.strokeStyle='#bfe08a';c.lineWidth=2;c.beginPath();c.moveTo(0,28);c.lineTo(0,-60);c.stroke()
 forma(c,'M-11 14 H11 V24 H-11Z','#e9c46a',3);c.restore()
 forma(c,`M${x+66} ${y+50} Q${x+74} ${y+44} ${x+77} ${y+53} Q${x+94} ${y+66} ${x+86} ${y+86} Q${x+70} ${y+101} ${x+54} ${y+86} Q${x+48} ${y+66} ${x+66} ${y+50}Z`,'#ffd83b',4)
 const golpe=(u,s,color)=>{
  if(u<=0)return
  const e=2.4-1.4*suave(u);c.save();c.translate(x+4,y+97);c.rotate(-.07);c.scale(e,e);c.globalAlpha=Math.min(1,u*1.5)
  c.font='700 27px A';const w=c.measureText(s).width/2+12
  c.fillStyle='#fff5dfd0';c.fillRect(-w,-19,2*w,38);c.strokeStyle=color;c.lineWidth=5;c.strokeRect(-w,-19,2*w,38);c.fillStyle=color;c.fillText(s,0,2);c.restore()
 }
 if(f.pase)golpe((f.fin-.5)*3,'¡PASE!','#1f8a4c');else golpe(f.sello,'NO SUBE','#c3203f')
}
// En el piso, antes de los personajes: la fogata y la zona de las flechas.
export function fiestaPiso(c,f,X,Y,t){
 if(f?.tipo!=='fogata'||!f.visto)return
 const x=X(FOGATA),y=Y(FOGATA)
 c.save();c.lineJoin='round'
 if(f.prendida!=null&&f.prendida<FLECHAS.hasta){
  // Celeste y con puntas hacia abajo: no se confunde con el rojo de los ataques.
  const u=lim(f.prendida/FLECHAS.desde,0,1),w=ALCANCE*74
  c.fillStyle='#3a6cff44';c.strokeStyle='#9fe0ff';c.lineWidth=4;c.setLineDash(u<1?[14,10]:[]);c.fillRect(x-w,411,2*w,248);c.strokeRect(x-w,411,2*w,248);c.setLineDash([])
  c.fillStyle='#9fe0ff';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(x+i*62-12,622);c.lineTo(x+i*62+12,622);c.lineTo(x+i*62,642);c.fill()}
 }
 for(let i=0;i<9;i++){const a=i/9*Math.PI*2;c.fillStyle=i%2?'#8d8a97':'#6f6b80';c.strokeStyle=F;c.lineWidth=3;c.beginPath();c.ellipse(x+Math.cos(a)*52,y+Math.sin(a)*13,12,8,0,0,7);c.fill();c.stroke()}
 for(const r of [-.45,.45,0]){c.save();c.translate(x,y-10);c.rotate(r);forma(c,'M-46 -8 H46 V7 H-46Z',r?'#7a4a22':'#96602f');c.restore()}
 if(f.fuego>.05){halo(c,x,y-30,170,'#ff9a2a',.6*f.fuego);for(const [dx,h] of [[-22,58],[22,64],[0,98]])llama(c,x+dx,y-6,h*f.fuego,t+dx)}
 c.restore()
}
// Delante de los personajes: las flechas que caen.
export function fiestaFrente(c,f,X,Y,t,txt,heroes){
 if(fogataLista(f)){
  const cerca=heroes.some(h=>h.hp>0&&Math.abs(h.x-FOGATA.x)<1.9&&h.z<-1),s=1+.05*Math.sin(t*6)
  c.save();c.translate(X(FOGATA),Y(FOGATA)-(cerca?222:52));c.scale(s,s);txt('C  ·  PRENDÉ LA FOGATA',0,0,23,ORO,'center','B',6);c.restore()
 }
 if(f?.tipo!=='fogata'||f.prendida==null||f.prendida<FLECHAS.desde-.35||f.prendida>FLECHAS.hasta+.2)return
 c.save();c.lineCap='round'
 for(let i=0;i<20;i++){
  const u=(f.prendida*2.1+i*.37)%1,lado=i%2?1:-1,fx=FOGATA.x+((i*.618)%1*2-1)*ALCANCE*.95,fz=-3+((i*.41)%1)*6
  const x1=X({x:fx}),y1=Y({z:fz}),x0=x1-lado*250,y0=y1-430,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u
  c.save();c.translate(x,y);c.rotate(Math.atan2(y1-y0,x1-x0));c.globalAlpha=u>.9?(1-u)*10:1
  c.strokeStyle=F;c.lineWidth=8;c.beginPath();c.moveTo(-46,0);c.lineTo(0,0);c.stroke();c.strokeStyle='#e0b070';c.lineWidth=4;c.stroke()
  forma(c,'M-2 -8 L17 0 -2 8Z','#e8edf5',3);forma(c,'M-46 0 L-58 -8 -46 -6ZM-46 0 L-58 8 -46 6Z','#fff5df',2);c.restore()
 }
 c.restore()
}
