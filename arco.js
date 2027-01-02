// MG-01 · El arco del guardián. Minijuego de pelota dentro del combate, en una arena que ya existe.
// Se patea con el golpe, se agarra y se lanza con el agarre. Un guardián cuida el arco de la derecha:
// ataja y devuelve la pelota, pero aturdido por un golpe queda un rato sin atajar. Tres tantos abren el paso.
// Mientras tanto siguen llegando guardias, así que el combate no se corta.
//
// Las partes se separan para reutilizarlas en MG-02 (cesta) y MG-03 (desafíos breves):
//   crearArco(n)                  inicio: estado nuevo, pelota en el centro
//   moverArco(A,d,env)            objetivo: física, pateo, agarre, guardián, tantos; devuelve 'tanto' o 'gano'
//   moverArquero(A,e,d,env)       IA del guardián (la llama el juego en lugar de la IA común)
//   tomarPelota(A,h,env)          agarre / lanzamiento con la tecla de agarrar
//   dibujarArco / dibujarPelota / dibujarMarcador   dibujo del arco, la pelota y el marcador
//   arcoGanado(A)                 cierre: true una vez alcanzados los tantos
//
// MG-02 · La cesta usa todo lo mismo con crearArco(n,'cesta'): un aro elevado con tablero. Solo cuenta
// la pelota que baja por el aro; para encestar hay que lanzar en el aire (salto y agarre), que sale en
// globo hacia el aro. Un defensor debajo del aro tapa los tiros si no está mareado.
const {abs,min,max,exp,hypot,sign,sin,cos,PI}=Math
export const ARCO={x:6.55,boca:1.3,alto:1.7,tantos:3}       // boca: medio ancho de la abertura en z
export const CESTA={x:5.9,z:0,alto:2.7,radio:.5,tablero:6.5,tantos:3}
const LIM={x0:-7.25,x1:7.45,z0:-3.2,z1:2.6}
const G=22,REBOTE=.55,PARED=.6,ROCE=1.7

export function crearArco(n,tipo='arco'){
 return {n,tipo,goles:0,t:0,pelota:nuevaPelota(),fin:null,ultimo:null,quieta:0,guardias:0,aviso:0}
}
function nuevaPelota(){return {x:-1,z:0,y:2.2,vx:0,vz:0,vy:0,mano:null,cuenta:false,reponer:0}}
const meta=A=>A.tipo==='cesta'?CESTA:ARCO
export const arcoGanado=A=>A.goles>=meta(A).tantos

// La pelota en manos de un héroe se lanza; libre y cerca, se agarra. true si hizo algo.
export function tomarPelota(A,h,env){
 const p=A.pelota
 if(A.fin!=null)return false
 if(p.mano===h){
  const ap=env.apunta(h)
  // Cesta: lanzado en el aire y mirando al aro, sale en globo hacia el aro. Muy lejos o muy cerca, se desvía.
  if(A.tipo==='cesta'&&h.y>.2&&h.dir>0){
   // Se apunta desde donde está la pelota (en la mano, un poco adelante del héroe).
   const dx=CESTA.x-p.x,dz=CESTA.z-p.z,dist=hypot(CESTA.x-h.x,dz),T=Math.min(1.05,Math.max(.55,.45+dist*.09))
   const falla=Math.max(0,dist-5.2)*.22+Math.max(0,1.4-dist)*.3
   p.mano=null;p.y=1.05+h.y;p.vx=(dx-falla)/T;p.vz=dz/T+ap*.5;p.vy=(CESTA.alto-p.y+.5*G*T*T)/T;A.ultimo=h;p.cuenta=false
   env.pop(h,'¡AL ARO!');env.sound(560,.16,.09,'triangle',300);return true
  }
  p.mano=null;p.vx=h.dir*11.5;p.vz=ap?ap*2.6:h.dir>0?-p.z*1.1:0;p.vy=2.4;p.y=1.1;A.ultimo=h
  env.sound(520,.14,.09,'triangle',260);return true
 }
 if(!p.mano&&p.y<1.2&&abs(p.x-h.x)<1.25&&abs(p.z-h.z)<.8){
  p.mano=h;p.vx=p.vz=p.vy=0;env.pop(h,'¡PELOTA!');env.sound(330,.1,.08,'triangle',440);return true
 }
 return false
}

export function moverArco(A,d,env){
 A.t+=d
 const p=A.pelota,{heroes,foes}=env
 let res=null
 // Después de un tanto, la pelota vuelve al centro.
 if(p.reponer>0&&(p.reponer-=d)<=0&&!arcoGanado(A))Object.assign(p,nuevaPelota())
 // En la mano: sigue al héroe; si lo golpean, la suelta.
 if(p.mano){
  const h=p.mano
  if(h.hp<=0||h.stun>0||h.grip||h.down>0){p.mano=null;p.vy=3;p.vx=-h.dir*2}
  else{p.x=h.x+h.dir*.55;p.z=h.z;p.y=1.05+h.y;p.vx=p.vz=p.vy=0}
 }
 if(!p.mano){
  // Pateo: un golpe que llega a la pelota la manda hacia donde mira el héroe.
  for(const h of heroes){
   if(h.hp<=0)continue
   if(!(h.atk>0)){h.pateo=false;continue}
   if(h.pateo||p.y>1.3||abs(p.x-h.x)>1.3||abs(p.z-h.z)>.75||sign(p.x-h.x||h.dir)!==h.dir)continue
   const fuerte=h.y>.2||h.kind===2
   h.pateo=true;A.ultimo=h
   // Sin arriba ni abajo, el pateo hacia el arco se corrige solo hacia el medio de la boca.
   const ap=env.apunta(h),centro=h.dir>0&&!ap?-p.z*1.1:0
   p.vx=h.dir*(fuerte?12.5:9.5);p.vz=ap*2.4+(p.z-h.z)*1.5+centro;p.vy=fuerte?4.2:2.6
   env.pop(h,fuerte?'¡PATADA!':'¡PASE!');env.sound(fuerte?180:240,.12,.12,'square',120)
  }
  // Física: gravedad, rebote en el piso y en las paredes, roce.
  const antes=p.y
  p.vy-=G*d;p.x+=p.vx*d;p.z+=p.vz*d;p.y+=p.vy*d
  if(p.y<=0){p.y=0;if(abs(p.vy)>1.6){p.vy=-p.vy*REBOTE;env.sound(150,.05,.05,'sine',120)}else p.vy=0}
  if(p.y===0){const k=exp(-ROCE*d);p.vx*=k;p.vz*=k}
  if(A.tipo==='cesta')res=aro(A,p,antes,env)||res
  // El arco: si entra por la boca cuenta una sola vez; si pega en el costado, rebota.
  else if(p.x>ARCO.x){
   if(abs(p.z)<ARCO.boca&&p.y<ARCO.alto){
    if(!p.cuenta){p.cuenta=true;p.reponer=1.1;A.goles++;res=arcoGanado(A)?'gano':'tanto'
     env.notice(arcoGanado(A)?'¡PASO ABIERTO!':'¡TANTO!  ·  '+A.goles+' / '+ARCO.tantos);env.sound(523,.5,.16,'triangle',784)
     if(arcoGanado(A))A.fin=0}
    p.vx*=.3;p.x=min(p.x,LIM.x1)
   }else if(!p.cuenta){p.x=ARCO.x;p.vx=-abs(p.vx)*PARED;env.sound(120,.08,.08,'square',90)}
  }
  if(p.x<LIM.x0){p.x=LIM.x0;p.vx=abs(p.vx)*PARED}
  if(p.x>LIM.x1){p.x=LIM.x1;p.vx=-abs(p.vx)*PARED}
  if(p.z<LIM.z0){p.z=LIM.z0;p.vz=abs(p.vz)*PARED}
  if(p.z>LIM.z1){p.z=LIM.z1;p.vz=-abs(p.vz)*PARED}
 }
 // Pelota trabada: quieta, lejos de todos, un rato (en un rincón del arco, menos).
 const lenta=!p.mano&&!p.reponer&&hypot(p.vx,p.vz)<.25&&p.y===0
 const lejos=!heroes.some(h=>h.hp>0&&abs(h.x-p.x)<1.6&&abs(h.z-p.z)<1.1)
 const rincon=A.tipo!=='cesta'&&p.x>ARCO.x-.6&&abs(p.z)>=ARCO.boca
 A.quieta=lenta&&(lejos||rincon)?A.quieta+d:0
 if(A.quieta>(rincon?2:6)){Object.assign(p,nuevaPelota());A.quieta=0;env.say('¡Pelota nueva al centro!',1.6)}
 if(A.fin!=null)A.fin+=d
 return res
}

// Cesta: el tablero devuelve la pelota; solo cuenta si baja por el aro (desde arriba), una vez por tiro.
// Si pega en el borde del aro, rebota.
function aro(A,p,antes,env){
 let res=null
 if(p.x>CESTA.tablero&&p.y>1.8&&p.y<3.6){p.x=CESTA.tablero;p.vx=-abs(p.vx)*.5;env.sound(140,.07,.08,'square',100)}
 const lejos=hypot(p.x-CESTA.x,p.z-CESTA.z)
 if(antes>CESTA.alto&&p.y<=CESTA.alto&&p.vy<0){
  if(lejos<CESTA.radio&&!p.cuenta){
   p.cuenta=true;p.reponer=1.2;p.vx*=.2;p.vz*=.2;A.goles++;res=arcoGanado(A)?'gano':'tanto'
   env.notice(arcoGanado(A)?'¡PASO ABIERTO!':'¡CESTA!  ·  '+A.goles+' / '+CESTA.tantos);env.sound(587,.5,.16,'triangle',880)
   if(arcoGanado(A))A.fin=0
  }else if(lejos<CESTA.radio+.22){p.vy=abs(p.vy)*.45;p.vx=(p.x-CESTA.x)*4;p.vz=(p.z-CESTA.z)*4;env.sound(320,.06,.07,'square',260)}
 }
 return res
}
// El guardián se queda delante del arco y sigue la pelota. Ataja si no está mareado; un golpe lo marea.
export function moverArquero(A,e,d,env){
 if(A.tipo==='cesta')return moverDefensor(A,e,d,env)
 const p=A.pelota
 // Primero se mira si recibió un golpe; recién después se le devuelve la vida (no se lo puede vencer).
 // Solo hay que llegar a la pelota después de marearlo; de a dos, uno marea y el otro patea.
 if(e.prev!=null&&e.hp<e.prev){e.mareo=A.n===1?4:2.4;env.pop(e,'¡MAREADO!')}
 e.hp=max(e.hp,900);e.prev=e.hp
 e.wind=e.atk=0
 if(e.stun>0||e.down>0){e.walk=0;return}
 if(e.mareo>0){e.mareo-=d;e.walk=0;return}
 const meta=Math.max(-ARCO.boca+.25,Math.min(ARCO.boca-.25,p.mano?p.z:p.z+p.vz*.25))
 const vx=5.75-e.x,vz=meta-e.z
 e.x+=Math.sign(vx)*Math.min(abs(vx),2.6*d);e.z+=Math.sign(vz)*Math.min(abs(vz),2.1*d)
 e.dir=-1;e.walk=abs(vz)>.05?sin(A.t*9):0
 // Ataja: la pelota llega a sus manos yendo hacia el arco.
 if(!p.mano&&p.vx>0&&abs(p.x-e.x)<.55&&abs(p.z-e.z)<.75&&p.y<1.9){
  p.vx=-max(6,abs(p.vx)*.7);p.vz=(env.azar()-.5)*3;p.vy=3.2;p.x=e.x-.6
  env.pop(e,'¡ATAJÓ!');env.sound(200,.12,.1,'square',150)
 }
 // Devuelve: una pelota quieta en su área la saca de un puntapié.
 if(!p.mano&&p.x>4.6&&hypot(p.vx,p.vz)<1&&p.y===0&&abs(p.z-e.z)<1.2){
  p.vx=-8.5;p.vz=(env.azar()-.5)*3;p.vy=3;env.pop(e,'¡AFUERA!')
 }
}

// Cesta: el defensor espera debajo del aro, sigue la pelota en profundidad y tapa los tiros que pasan cerca.
function moverDefensor(A,e,d,env){
 const p=A.pelota
 if(e.prev!=null&&e.hp<e.prev){e.mareo=A.n===1?4:2.4;env.pop(e,'¡MAREADO!')}
 e.hp=max(e.hp,900);e.prev=e.hp
 e.wind=e.atk=0
 if(e.stun>0||e.down>0){e.walk=0;return}
 if(e.mareo>0){e.mareo-=d;e.walk=0;return}
 const mz=Math.max(-1.2,Math.min(1.2,p.mano?p.z:p.z)),vx=4.9-e.x,vz=mz-e.z
 e.x+=sign(vx)*min(abs(vx),2.4*d);e.z+=sign(vz)*min(abs(vz),2*d)
 e.dir=-1;e.walk=abs(vz)>.05?sin(A.t*9):0
 // Salta para tapar: alcanza hasta arriba del globo, así que hay que distraerlo o marearlo antes de tirar.
 if(!p.mano&&p.vx>0&&abs(p.x-e.x)<.7&&abs(p.z-e.z)<.7&&p.y<4.6){
  e.vy=6;p.vx=-max(5,abs(p.vx)*.6);p.vz=(env.azar()-.5)*3;p.vy=2.5;p.x=e.x-.7;p.cuenta=false
  env.pop(e,'¡TAPÓN!');env.sound(200,.12,.1,'square',150)
 }
 if(!p.mano&&p.x>4.2&&hypot(p.vx,p.vz)<1&&p.y===0&&abs(p.z-e.z)<1.2){p.vx=-8;p.vz=(env.azar()-.5)*3;p.vy=3;env.pop(e,'¡AFUERA!')}
}

const X=(x)=>640+74*x,Y=(z)=>539+31*z
// El aro con tablero: poste, tablero y aro elevado (detrás de los personajes).
function dibujarCesta(c){
 const bx=X(CESTA.tablero),by=Y(CESTA.z),hy=by-CESTA.alto*75,rx=X(CESTA.x),rw=CESTA.radio*74
 c.save();c.lineCap='round'
 // Poste y brazo.
 c.strokeStyle='#2a1408';c.lineWidth=16;c.beginPath();c.moveTo(bx+34,by+8);c.lineTo(bx+34,hy-50);c.lineTo(bx+4,hy-50);c.stroke()
 c.strokeStyle='#6b4223';c.lineWidth=10;c.beginPath();c.moveTo(bx+34,by+8);c.lineTo(bx+34,hy-50);c.lineTo(bx+4,hy-50);c.stroke()
 // Tablero, de costado, con marco.
 c.fillStyle='#f4e7c6';c.strokeStyle='#2a1408';c.lineWidth=5;c.fillRect(bx-8,hy-100,20,124);c.strokeRect(bx-8,hy-100,20,124)
 c.fillStyle='#d0582a';c.fillRect(bx-4,hy-40,12,34)
 // Red.
 c.strokeStyle='#fffaf0';c.lineWidth=2.5
 for(let i=0;i<6;i++){const u=i/5;c.beginPath();c.moveTo(rx-rw+2*rw*u,hy+3);c.lineTo(rx-rw*.55+1.1*rw*u,hy+52);c.stroke()}
 for(let k=1;k<4;k++){const y=hy+3+k*16,w=rw*(1-k*.15);c.beginPath();c.ellipse(rx,y,w,5,0,0,7);c.stroke()}
 // Aro con borde oscuro y unión al tablero.
 c.strokeStyle='#2a1408';c.lineWidth=11;c.beginPath();c.ellipse(rx,hy,rw,11,0,0,7);c.stroke()
 c.beginPath();c.moveTo(rx+rw,hy);c.lineTo(bx-8,hy);c.stroke()
 c.strokeStyle='#ff6a2a';c.lineWidth=6;c.beginPath();c.ellipse(rx,hy,rw,11,0,0,7);c.stroke()
 c.beginPath();c.moveTo(rx+rw,hy);c.lineTo(bx-8,hy);c.stroke()
 c.restore()
}
// El arco, detrás de los personajes: dos postes, travesaño y red.
export function dibujarArco(c,A){
 if(A.tipo==='cesta')return dibujarCesta(c)
 const x=X(ARCO.x),t=Y(-ARCO.boca),b=Y(ARCO.boca),h=ARCO.alto*75
 c.save()
 // Área chica marcada con tiza en el piso.
 c.strokeStyle='#fff4d8a0';c.lineWidth=4;c.setLineDash([16,10])
 c.beginPath();c.moveTo(x,Y(-1.7));c.lineTo(X(5.1),Y(-1.7));c.lineTo(X(5.1),Y(1.7));c.lineTo(x,Y(1.7));c.stroke();c.setLineDash([])
 c.fillStyle='#ffffff18';c.beginPath();c.moveTo(x,t-h);c.lineTo(x+70,t-h+14);c.lineTo(x+70,b+6);c.lineTo(x,b);c.closePath();c.fill()
 c.strokeStyle='#ffffff55';c.lineWidth=1.5
 for(let i=1;i<6;i++){const u=i/6;c.beginPath();c.moveTo(x+70*u,t-h+14*u);c.lineTo(x+70*u,b+6*u);c.stroke()}
 for(let i=1;i<6;i++){const u=i/6,y0=t-h+(b-t+h)*u;c.beginPath();c.moveTo(x,y0);c.lineTo(x+70,y0+(14+(6-14)*u));c.stroke()}
 c.strokeStyle='#f4e7c6';c.lineWidth=9;c.lineCap='round'
 c.beginPath();c.moveTo(x,t);c.lineTo(x,t-h);c.lineTo(x,b-h);c.lineTo(x,b);c.stroke()
 c.strokeStyle='#8a5a2b';c.lineWidth=3;c.beginPath();c.moveTo(x,t);c.lineTo(x,t-h);c.lineTo(x,b-h);c.lineTo(x,b);c.stroke()
 c.restore()
}
// La pelota, con sombra en el piso; va al final para quedar delante.
export function dibujarPelota(c,A,t){
 const p=A.pelota,x=X(p.x),y=Y(p.z)
 c.save()
 c.fillStyle='#2c102b70';c.beginPath();c.ellipse(x,y,15*(1-min(.5,p.y/6)),5,0,0,7);c.fill()
 const by=y-p.y*75-14,giro=p.x*1.8
 c.fillStyle='#c9773b';c.strokeStyle='#2a1408';c.lineWidth=3
 c.beginPath();c.arc(x,by,14,0,7);c.fill();c.stroke()
 c.strokeStyle='#f6e3c0';c.lineWidth=2
 c.beginPath();c.arc(x,by,14,giro,giro+PI);c.stroke()
 c.beginPath();c.moveTo(x+cos(giro)*14,by+sin(giro)*14);c.lineTo(x-cos(giro)*14,by-sin(giro)*14);c.stroke()
 c.restore()
}
// Marcador: tres casilleros debajo del título de la zona.
export function dibujarMarcador(c,A,txt){
 c.save()
 c.fillStyle='#151129ee';c.fillRect(530,96,220,40);c.fillStyle='#ffd24a';c.fillRect(530,133,220,3)
 txt(A.tipo==='cesta'?'CESTAS':'TANTOS',580,116,22,'#ffd24a','center','B')
 for(let i=0;i<meta(A).tantos;i++){
  c.beginPath();c.arc(650+i*34,116,11,0,7);c.fillStyle=i<A.goles?'#ffd24a':'#ffffff22';c.fill()
  c.lineWidth=2;c.strokeStyle='#ffd24a';c.stroke()
 }
 c.restore()
}
