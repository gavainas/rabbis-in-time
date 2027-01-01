// MG-03 · Desafíos breves. Un marco común para bonus de 10 a 30 segundos dentro de una zona que ya existe:
//   instrucciones → juego (con reloj opcional) → resultado (premio o «casi») → vuelta al combate.
// Fallar nunca hace perder el nivel: sin premio, la zona sigue con su oleada.
// Dos desafíos de prueba:
//   pendulo  precisión: golpeá cuando el péndulo pasa por la franja dorada (tres aciertos en seis intentos).
//   empujar  pulsaciones: golpeá una y otra vez detrás del carro trabado hasta llevarlo a la marca.
// MG-04 (variantes por época, de a una):
//   memoria  luces de Janucá: se prenden en orden y hay que repetirlo golpeando junto a cada lámpara.
//   mascaras Purim: el anillo del rey queda bajo una de tres máscaras que se mezclan; golpeá la que lo tiene.
//   estatuas Roma: avanzá mientras la estatua da la espalda; si te ve moverte, volvés a la salida.
//   piso     La Grieta: las baldosas avisan y se abren; juntá cinco chispas sin caer en los huecos.
//   vasijas  Egipto: rompé vasijas de barro; las doradas valen doble y la del escorpión (tapa negra, tiembla) no se toca.
// En 2J los dos suman: comparten intentos en el péndulo y empujan juntos el carro, con menos fuerza cada uno
// para que jugar solo siga siendo posible y de a dos sea una ventaja, no un requisito.
//
// Uso desde main.js:
//   crearDesafio(tipo,n)                     estado
//   tocarDesafio(D,heroe,{golpe,abajo,salto},env)  pulsaciones de cada héroe (abajo cambia el reloj en las instrucciones;
//                                             en la campaña, salto lo saltea)
//   moverDesafio(D,d,env)                    devuelve 'fin' cuando hay que volver al combate
//   dibujarDesafio(c,D,X,Y,txt,t,dibujarCarro)
const {abs,min,max,sin,cos,PI,floor,ceil}=Math
export const DESAFIOS={
 pendulo:{titulo:'EL PÉNDULO DEL TALLER',como:['Golpeá cuando el péndulo pase por la franja dorada.','Tres aciertos en seis intentos. Apurarse gasta intentos.'],limite:24,meta:3,intentos:6},
 empujar:{titulo:'EL CARRO TRABADO',como:['Parate detrás del carro y golpeá una y otra vez para empujarlo.','Si parás, el carro vuelve para atrás. Llevalo hasta la marca.'],limite:18,meta:1},
 vasijas:{titulo:'LAS VASIJAS DEL MUELLE',como:['Rompé vasijas hasta juntar doce puntos. Las doradas valen dos.','La de tapa negra que tiembla tiene un escorpión: no la toques. Tres picaduras y se termina.'],limite:25,meta:12,errores:3},
 piso:{titulo:'EL PISO QUE SE ROMPE',como:['Juntá cinco chispas. Las baldosas que tiemblan en rojo se abren enseguida.','Salí de ellas a tiempo: caer en un hueco cuenta. Tres caídas y se termina.'],limite:25,meta:5,errores:3},
 estatuas:{titulo:'LA ESTATUA DEL CAMINO',como:['Avanzá hacia la corona de laurel mientras la estatua da la espalda.','Cuando tiembla, quedate quieto: si te ve moverte, volvés a la salida.'],limite:25,meta:1,errores:3},
 mascaras:{titulo:'¿DÓNDE ESTÁ EL ANILLO?',como:['El anillo del rey queda bajo una máscara y las máscaras se mezclan.','Seguila con la vista y golpeala. Tres rondas; tres errores y se termina.'],limite:20,meta:3,errores:3},
 memoria:{titulo:'LAS LUCES DE LA VENTANA',como:['Mirá el orden en que se prenden las lámparas.','Repetilo golpeando junto a cada una. Tres rondas; tres errores y se apagan.'],limite:30,meta:3,errores:3}
}
// Péndulo: amplitud y franja en radianes; el período se acorta con cada acierto.
export const PENDULO={amplitud:1,franja:.17,periodo:[1.7,1.45,1.25],espera:.35}
// Carro: recorrido en unidades de mundo, fuerza por golpe (1J / 2J) y cuánto vuelve por segundo.
export const CARRO={desde:-3.2,hasta:3,fuerza:[.2,.13],vuelve:.8,suelta:.12,z:0,medio:1.45}
// Memoria: cuatro lámparas al fondo; la ronda k pide 2+k luces. El reloj solo corre mientras repetís.
export const MEMORIA={lamparas:[-3.3,-1.1,1.1,3.3],z:-1.9,cerca:1,muestra:.62,pausa:.26,largo:[2,3,4]}
// Máscaras: tres lugares; cada ronda mezcla más veces y más rápido. El reloj solo corre mientras elegís.
export const MASCARAS={lugares:[-2.4,0,2.4],z:-1.6,cerca:1,muestra:1.3,revela:1.1,cambios:[3,5,7],rapidez:[.6,.48,.38]}
// Estatuas: espalda (se puede avanzar), aviso (tiembla: frená) y mira (quieto). Duraciones al azar dentro del rango.
export const ESTATUA={x:6.4,z:-1.9,salida:-5.6,meta:4.6,espalda:[1.6,3],aviso:.55,mira:[1.4,2.2],gracia:.12,tolera:.06}
// Piso: 4 × 3 baldosas. Cada tanto algunas avisan (tiemblan) y después se abren un rato.
// Cuantas más chispas, más baldosas a la vez. Nunca se abre la de la chispa.
export const PISO={xs:[-4.5,-1.5,1.5,4.5],zs:[-1.7,0,1.7],ancho:1.45,hondo:.82,cada:1.7,aviso:.9,hueco:1.1,cuantas:[2,2,3,3,4],toma:.75}
// Vasijas: seis lugares (3 × 2). Una vasija rota deja el lugar vacío un rato y aparece otra.
// Una de cada cinco es dorada (2 puntos) y una de cada cinco tiene escorpión; nunca hay dos escorpiones a la vez.
// Una vasija nueva crece durante «nace» segundos y mientras tanto no se puede romper (así un golpe repetido no pica).
export const VASIJAS={xs:[-3.2,0,3.2],zs:[-2,1.3],cerca:1.25,vuelve:.7,nace:.4,dorada:.2,escorpion:.2}
const INSTRUCCIONES=1.2,RESULTADO=2.4

export function crearDesafio(tipo,n,{reloj=true,azar=Math.random}={}){
 const def=DESAFIOS[tipo]
 return {azar,tipo,n,def,fase:'instrucciones',t:0,reloj,queda:def.limite,aciertos:0,fallos:0,logrado:null,premio:0,
  // péndulo
  fase0:0,angulo:0,espera:[0,0],marcas:[],
  // carro
  x:CARRO.desde,golpes:0,empuje:0,
  // memoria
  ronda:0,secuencia:[],paso:0,mostrando:0,luz:[0,0,0,0],errores:0,
  // máscaras: lugar de cada máscara, cuál tiene el anillo, etapa (muestra, mezcla, elige, revela) y cambios pendientes
  lugar:[0,1,2],anillo:0,etapa:'',et:0,cambios:[],cambio:null,elegida:-1,
  // estatuas: estado de la estatua, cuánto le queda, y dónde estaba cada héroe al empezar a mirar
  estatua:'espalda',queda2:0,quietos:{},
  // piso: estado de cada baldosa {aviso,hueco}, la chispa, cuántas se juntaron y el próximo turno
  baldosas:Array.from({length:12},()=>({aviso:0,hueco:0})),chispa:-1,juntadas:0,turno:0,caidas:{},
  // vasijas: cada lugar {tipo:'barro'|'dorada'|'escorpion'|'', vuelve, rota} y los puntos juntados
  vasijas:Array.from({length:6},()=>({tipo:'',vuelve:0,rota:0})),puntos:0}
}

function empezar(D,env){D.fase='juego';D.t=0;D.queda=D.def.limite;if(D.tipo==='memoria')nuevaRonda(D,true);if(D.tipo==='mascaras')mezclar(D)
 if(D.tipo==='estatuas'){for(const h of env.heroes){h.x=ESTATUA.salida;h.z=h.id?.9:-.3};girar(D,'espalda')}
 if(D.tipo==='piso'){D.turno=1;nuevaChispa(D)}
 if(D.tipo==='vasijas')D.vasijas.forEach((v,k)=>{v.tipo='';v.vuelve=.15*k;v.rota=0})}
export const lugarVasija=k=>({x:VASIJAS.xs[k%3],z:VASIJAS.zs[Math.floor(k/3)]})
function nuevaVasija(D,v){const hay=D.vasijas.some(o=>o.tipo==='escorpion'),r=D.azar();v.tipo=r<VASIJAS.dorada?'dorada':!hay&&r<VASIJAS.dorada+VASIJAS.escorpion?'escorpion':'barro';v.rota=0;v.nace=VASIJAS.nace}
const baldosa=k=>({x:PISO.xs[k%4],z:PISO.zs[Math.floor(k/4)]})
function baldosaDe(p){for(let k=0;k<12;k++){const b=baldosa(k);if(abs(p.x-b.x)<PISO.ancho&&abs(p.z-b.z)<PISO.hondo)return k};return -1}
function nuevaChispa(D){const libres=[...Array(12).keys()].filter(k=>k!==D.chispa&&!D.baldosas[k].aviso&&!D.baldosas[k].hueco);D.chispa=libres[Math.floor(D.azar()*libres.length)]}
const entre=(D,[a,b])=>a+(b-a)*D.azar()
function girar(D,e){D.estatua=e;D.queda2=e==='espalda'?entre(D,ESTATUA.espalda):e==='aviso'?ESTATUA.aviso:entre(D,ESTATUA.mira);D.quietos={}}
// Máscaras: muestra el anillo y prepara los cambios de la ronda (pares de lugares).
function mezclar(D){
 D.anillo=Math.floor(D.azar()*3);D.etapa='muestra';D.et=0;D.elegida=-1;D.cambio=null
 D.cambios=[];for(let i=0;i<MASCARAS.cambios[D.ronda];i++){const a=Math.floor(D.azar()*3);D.cambios.push([a,(a+1+Math.floor(D.azar()*2))%3])}
}
// Posición de cada máscara en el mundo, con el arco del cambio en curso.
export function posMascara(D,i){
 const c=D.cambio
 if(c&&(c.a===i||c.b===i)){
  const u=Math.min(1,c.t/c.dur),de=MASCARAS.lugares[c.a===i?c.desde[0]:c.desde[1]],a=MASCARAS.lugares[c.a===i?c.desde[1]:c.desde[0]]
  return {x:de+(a-de)*u,z:MASCARAS.z+(c.a===i?1:-1)*.9*Math.sin(u*PI)}
 }
 return {x:MASCARAS.lugares[D.lugar[i]],z:MASCARAS.z}
}
// Suma una luz a la secuencia (o la repite tras un error) y la vuelve a mostrar.
function nuevaRonda(D,sumar){
 if(sumar)while(D.secuencia.length<MEMORIA.largo[D.ronda]){let k;do k=Math.floor(D.azar()*4);while(k===D.secuencia.at(-1));D.secuencia.push(k)}
 D.paso=0;D.mostrando=.6+D.secuencia.length*(MEMORIA.muestra+MEMORIA.pausa)
}
const mostrandoAhora=D=>D.mostrando>0
// Qué lámpara está prendida mientras se muestra la secuencia (o -1 en la pausa).
function luzMostrada(D){
 const t=.6+D.secuencia.length*(MEMORIA.muestra+MEMORIA.pausa)-D.mostrando-.6
 if(t<0)return -1
 const i=Math.floor(t/(MEMORIA.muestra+MEMORIA.pausa)),f=t-i*(MEMORIA.muestra+MEMORIA.pausa)
 return i<D.secuencia.length&&f<MEMORIA.muestra?D.secuencia[i]:-1
}
function terminar(D,logrado,env){
 D.fase='resultado';D.t=0;D.logrado=logrado
 if(logrado){D.premio=500+(D.reloj?50*ceil(D.queda):0);env.premio(D.premio)}
 env.notice(logrado?'¡LOGRADO!  +'+D.premio:'¡CASI!  SEGUÍ PELEANDO');env.sonido(logrado)
}

export function tocarDesafio(D,h,{golpe,abajo,salto},env){
 if(D.fase==='instrucciones'){
  // MG-05: en la campaña el desafío es opcional; SALTO lo saltea sin premio.
  if(salto&&D.campana){D.fase='resultado';D.saltado=true;D.logrado=null;D.t=RESULTADO+1;env.sonidoCorto();return}
  if(abajo){D.reloj=!D.reloj;env.sonidoCorto()}
  if(golpe&&D.t>INSTRUCCIONES)empezar(D,env)
  return
 }
 if(D.fase!=='juego'||!golpe)return
 if(D.tipo==='pendulo'){
  if(D.espera[h.id]>0)return
  D.espera[h.id]=PENDULO.espera
  const bien=abs(D.angulo)<PENDULO.franja
  bien?D.aciertos++:D.fallos++
  D.marcas.push({bien,t:0,a:D.angulo})
  env.pop(h,bien?'¡JUSTO!':'¡TARDE!',bien)
  if(D.aciertos>=D.def.meta)terminar(D,true,env)
  else if(D.aciertos+D.fallos>=D.def.intentos)terminar(D,false,env)
 }else if(D.tipo==='vasijas'){
  let k=-1,mejor=VASIJAS.cerca
  D.vasijas.forEach((v,i)=>{if(!v.tipo||v.nace>0)return;const p=lugarVasija(i),dx=abs(h.x-p.x);if(dx<mejor&&abs(h.z-p.z)<.9){mejor=dx;k=i}})
  if(k<0)return
  const v=D.vasijas[k],tipo=v.tipo;v.tipo='';v.rota=.5;v.vuelve=VASIJAS.vuelve;v.fue=tipo
  if(tipo==='escorpion'){
   D.errores++;h.inv=max(h.inv||0,.5);env.pop(h,'¡PICADURA!',false);env.sonido(false)
   if(D.errores>=D.def.errores)terminar(D,false,env)
  }else{
   D.puntos+=tipo==='dorada'?2:1;env.pop(h,tipo==='dorada'?'+2':'+1',true);env.sonidoNota(D.puntos%4)
   if(D.puntos>=D.def.meta)terminar(D,true,env)
  }
 }else if(D.tipo==='mascaras'){
  if(D.etapa!=='elige')return
  let k=-1,mejor=MASCARAS.cerca
  for(let i=0;i<3;i++){const p=posMascara(D,i),dx=abs(h.x-p.x);if(dx<mejor&&abs(h.z-p.z)<1.6){mejor=dx;k=i}}
  if(k<0)return
  D.elegida=k;D.etapa='revela';D.et=0
  if(k===D.anillo){
   D.ronda++;env.pop(h,'¡ACÁ ESTABA!',true);env.sonido(true)
  }else{D.errores++;env.pop(h,'¡NO ERA!',false);env.sonido(false)}
 }else if(D.tipo==='memoria'){
  if(mostrandoAhora(D))return
  // La lámpara más cercana, si el héroe está junto a ella.
  let k=-1,mejor=MEMORIA.cerca
  MEMORIA.lamparas.forEach((x,i)=>{const dx=abs(h.x-x);if(dx<mejor&&abs(h.z-MEMORIA.z)<1.6){mejor=dx;k=i}})
  if(k<0)return
  D.luz[k]=.45
  if(k===D.secuencia[D.paso]){
   D.paso++;env.sonidoNota(k)
   if(D.paso>=D.secuencia.length){
    D.ronda++;env.pop(h,'¡BIEN!',true)
    if(D.ronda>=D.def.meta)terminar(D,true,env);else nuevaRonda(D,true)
   }
  }else{
   D.errores++;env.pop(h,'¡NO ERA!',false);env.sonido(false)
   if(D.errores>=D.def.errores)terminar(D,false,env);else nuevaRonda(D,false)
  }
 }else if(D.tipo==='empujar'){
  // Hay que estar detrás del carro: el que golpea cerca queda pegado a él.
  if(h.x>D.x-1||h.x<D.x-3.4||abs(h.z-CARRO.z)>1.3)return
  h.x=D.x-CARRO.medio-.45;h.z+=(CARRO.z-h.z)*.5
  D.x=min(CARRO.hasta,D.x+CARRO.fuerza[D.n>1?1:0]);D.golpes++;D.empuje=CARRO.suelta
  if(D.x>=CARRO.hasta)terminar(D,true,env)
 }
}

export function moverDesafio(D,d,env){
 D.t+=d
 if(D.fase==='instrucciones')return null
 if(D.fase==='resultado')return D.t>RESULTADO?'fin':null
 if(D.tipo==='vasijas')for(const v of D.vasijas){v.rota=max(0,v.rota-d);v.nace=max(0,(v.nace||0)-d);if(!v.tipo&&(v.vuelve-=d)<=0)nuevaVasija(D,v)}
 if(D.tipo==='piso'){
  for(const b of D.baldosas){
   if(b.aviso>0){b.aviso-=d;if(b.aviso<=0){b.aviso=0;b.hueco=PISO.hueco}}
   else if(b.hueco>0)b.hueco=max(0,b.hueco-d)
  }
  D.turno-=d
  if(D.turno<=0){
   D.turno=PISO.cada
   const libres=[...Array(12).keys()].filter(k=>k!==D.chispa&&!D.baldosas[k].aviso&&!D.baldosas[k].hueco)
   for(let i=0;i<PISO.cuantas[min(D.juntadas,4)]&&libres.length;i++)D.baldosas[libres.splice(Math.floor(D.azar()*libres.length),1)[0]].aviso=PISO.aviso
  }
  for(const h of env.heroes){
   if(h.hp<=0)continue
   const k=baldosaDe(h)
   // Chispa: se junta al pasar cerca del centro de su baldosa.
   const c=baldosa(D.chispa)
   if(abs(h.x-c.x)<PISO.toma&&abs(h.z-c.z)<PISO.toma){
    D.juntadas++;env.pop(h,'¡CHISPA!',true);env.sonidoNota(D.juntadas%4)
    if(D.juntadas>=D.def.meta){terminar(D,true,env);return null}
    nuevaChispa(D)
   }
   // Hueco: el que está encima cae, una vez por hueco, y queda un instante a salvo.
   if(k>=0&&D.baldosas[k].hueco>0&&!(h.inv>0)&&D.caidas[h.id]!==D.baldosas[k]){
    D.caidas[h.id]=D.baldosas[k];D.errores++;h.inv=1;h.vx=0
    env.pop(h,'¡CAÍSTE!',false);env.sonido(false)
    if(D.errores>=D.def.errores){terminar(D,false,env);return null}
   }
  }
 }
 if(D.tipo==='estatuas'){
  D.queda2-=d
  if(D.queda2<=0)girar(D,D.estatua==='espalda'?'aviso':D.estatua==='aviso'?'mira':'espalda')
  for(const h of env.heroes){
   if(h.hp<=0)continue
   if(h.x>=ESTATUA.meta){terminar(D,true,env);return null}
   // Mirando: después de un instante de gracia, el que se mueve vuelve a la salida.
   if(D.estatua==='mira'){
    const q=D.quietos[h.id]
    if(!q){D.quietos[h.id]={x:h.x,z:h.z,t:0};continue}
    q.t+=d
    if(q.t<ESTATUA.gracia){q.x=h.x;q.z=h.z;continue}
    if(abs(h.x-q.x)+abs(h.z-q.z)>ESTATUA.tolera){
     D.errores++;env.pop(h,'¡TE VIO!',false);env.sonido(false)
     h.x=ESTATUA.salida;h.vx=0;h.inv=.6;D.quietos[h.id]={x:h.x,z:h.z,t:-.4}
     if(D.errores>=D.def.errores){terminar(D,false,env);return null}
    }
   }
  }
 }
 if(D.tipo==='mascaras'){
  D.et+=d
  if(D.etapa==='muestra'){if(D.et>=MASCARAS.muestra){D.etapa='mezcla';D.et=0}return null}
  if(D.etapa==='mezcla'){
   const dur=MASCARAS.rapidez[D.ronda]
   if(!D.cambio){
    const par=D.cambios.shift()
    if(!par){D.etapa='elige';D.et=0;return null}
    // Las dos máscaras que están en esos lugares intercambian lugar.
    const a=D.lugar.indexOf(par[0]),b=D.lugar.indexOf(par[1])
    D.cambio={a,b,desde:[par[0],par[1]],t:0,dur};env.sonidoCorto()
   }
   D.cambio.t+=d
   if(D.cambio.t>=D.cambio.dur){const c=D.cambio;D.lugar[c.a]=c.desde[1];D.lugar[c.b]=c.desde[0];D.cambio=null}
   return null
  }
  if(D.etapa==='revela'){
   if(D.et>=MASCARAS.revela){
    if(D.ronda>=D.def.meta)terminar(D,true,env)
    else if(D.errores>=D.def.errores)terminar(D,false,env)
    else mezclar(D)
   }
   return null
  }
 }
 if(D.tipo==='memoria'){
  D.luz=D.luz.map(v=>max(0,v-d))
  // Mientras se muestra la secuencia el reloj no corre.
  if(mostrandoAhora(D)){const antes=luzMostrada(D);D.mostrando=max(0,D.mostrando-d);const ahora=luzMostrada(D);if(ahora>=0&&ahora!==antes)env.sonidoNota(ahora);return null}
 }
 if(D.reloj){D.queda=max(0,D.queda-d);if(D.queda<=0){terminar(D,false,env);return null}}
 if(D.tipo==='pendulo'){
  const per=PENDULO.periodo[min(D.aciertos,PENDULO.periodo.length-1)]
  D.fase0+=d*2*PI/per;D.angulo=PENDULO.amplitud*sin(D.fase0)
  D.espera=D.espera.map(e=>max(0,e-d))
  for(const m of D.marcas)m.t+=d
 }else if(D.tipo==='empujar'){
  D.empuje=max(0,D.empuje-d)
  if(D.empuje<=0)D.x=max(CARRO.desde,D.x-CARRO.vuelve*d)
  // Los héroes no atraviesan el carro.
  const m=CARRO.medio+.4
  for(const h of env.heroes)if(abs(h.z-CARRO.z)<1&&h.x>D.x-m&&h.x<D.x+m)h.x=h.x<D.x?D.x-m:D.x+m
 }
 return null
}

// ——— Dibujo ———
// capa 'mundo': los objetos del escenario, que van antes que los personajes (así el héroe queda adelante) y con
// la cámara; capa 'frente': reloj, marcadores, instrucciones y el péndulo, que es fijo en pantalla. Sin capa, las dos.
export function dibujarDesafio(c,D,X,Y,txt,t,dibujarCarro,capa){
 const mundo=capa!=='frente',frente=capa!=='mundo'
 if(D.tipo==='pendulo'){if(frente)pendulo(c,D,txt,t)}
 else if(D.tipo==='memoria')memoria(c,D,X,Y,txt,t,capa)
 else if(D.tipo==='mascaras')mascaras(c,D,X,Y,txt,t,capa)
 else if(D.tipo==='estatuas')estatuas(c,D,X,Y,txt,t,capa)
 else if(D.tipo==='piso')piso(c,D,X,Y,txt,t,capa)
 else if(D.tipo==='vasijas')vasijas(c,D,X,Y,txt,t,capa)
 else if(mundo)carro(c,D,X,Y,txt,t,dibujarCarro)
 if(!frente)return
 // Reloj (si está prendido) y progreso.
 if(D.fase==='juego'){
  if(D.reloj){
   const u=D.queda/D.def.limite
   c.save();c.fillStyle='#151129ee';c.fillRect(440,98,400,30);c.fillStyle=u<.3?'#ff5a4a':'#54ffdb';c.fillRect(446,104,388*u,18);c.restore()
   txt(ceil(D.queda)+' s',640,119,17,'#f6efe0','center','B')
  }
  if(D.tipo==='pendulo'){
   for(let i=0;i<D.def.intentos;i++){
    const m=D.marcas[i],x=640+(i-(D.def.intentos-1)/2)*34
    c.save();c.fillStyle=m?(m.bien?'#ffd24a':'#ff5a4a'):'#151129aa';c.strokeStyle='#151129';c.lineWidth=3
    c.beginPath();c.arc(x,152,11,0,7);c.fill();c.stroke();c.restore()
   }
  }
 }
 if(D.fase==='instrucciones'){
  c.save();c.fillStyle='#151129ee';c.strokeStyle='#ffd24a';c.lineWidth=4
  c.fillRect(250,190,780,230);c.strokeRect(250,190,780,230);c.restore()
  txt(D.def.titulo,640,240,34,'#ffd24a','center','B',5)
  D.def.como.forEach((l,i)=>txt(l,640,288+i*32,21,'#f6efe0','center','B'))
  txt('RELOJ: '+(D.reloj?'SÍ ('+D.def.limite+' s)':'NO')+'   ·   ABAJO lo cambia',640,368,18,'#54ffdb','center','B')
  if(D.t>INSTRUCCIONES)txt(D.campana?'GOLPE para empezar   ·   SALTO para seguir de largo':'GOLPE para empezar',640,400,20,'#ffd24a','center','B',4)
 }
}

function pendulo(c,D,txt,t){
 const px=640,py=172,L=300
 // Franja dorada al pie del recorrido.
 c.save();c.lineCap='round'
 c.strokeStyle='#ffd24a66';c.lineWidth=46
 c.beginPath();c.arc(px,py,L,PI/2-PENDULO.franja,PI/2+PENDULO.franja);c.stroke()
 c.strokeStyle='#ffffff22';c.lineWidth=46
 c.beginPath();c.arc(px,py,L,PI/2-PENDULO.amplitud,PI/2+PENDULO.amplitud);c.stroke()
 // Marcas de cada intento, donde quedó el péndulo.
 for(const m of D.marcas){if(m.t>1.2)continue
  const a=PI/2-m.a;c.globalAlpha=1-m.t/1.2;c.fillStyle=m.bien?'#ffd24a':'#ff5a4a'
  c.beginPath();c.arc(px+L*cos(a),py+L*sin(a),30+m.t*30,0,7);c.fill();c.globalAlpha=1}
 // Soporte, varilla y pesa de bronce.
 const a=PI/2-D.angulo,bx=px+L*cos(a),by=py+L*sin(a)
 c.fillStyle='#3a2a52';c.fillRect(px-70,py-16,140,16)
 c.strokeStyle='#151129';c.lineWidth=10;c.beginPath();c.moveTo(px,py);c.lineTo(bx,by);c.stroke()
 c.strokeStyle='#c9a04a';c.lineWidth=5;c.beginPath();c.moveTo(px,py);c.lineTo(bx,by);c.stroke()
 c.fillStyle='#151129';c.beginPath();c.arc(bx,by,30,0,7);c.fill()
 c.fillStyle=abs(D.angulo)<PENDULO.franja?'#ffe27a':'#c9a04a';c.beginPath();c.arc(bx,by,25,0,7);c.fill()
 c.fillStyle='#fff5df88';c.beginPath();c.arc(bx-8,by-8,7,0,7);c.fill()
 c.restore()
}

function memoria(c,D,X,Y,txt,t,capa){
 if(capa!=='frente'){
 const mostrada=D.fase==='juego'&&mostrandoAhora(D)?luzMostrada(D):-1
 const colores=['#ffd24a','#7fd6ff','#ff8a5a','#b9ff7a']
 MEMORIA.lamparas.forEach((x,k)=>{
  const p={x,z:MEMORIA.z},px=X(p),py=Y(p),prendida=mostrada===k||D.luz[k]>0||D.fase==='resultado'&&D.logrado
  c.save()
  // Pedestal de piedra y lámpara de barro.
  c.fillStyle='#2c102b70';c.beginPath();c.ellipse(px,py,40,10,0,0,7);c.fill()
  c.fillStyle='#8a6a4a';c.strokeStyle='#151129';c.lineWidth=4;c.fillRect(px-22,py-70,44,70);c.strokeRect(px-22,py-70,44,70)
  c.fillStyle='#b5672f';c.beginPath();c.ellipse(px,py-80,30,12,0,0,7);c.fill();c.stroke()
  c.beginPath();c.moveTo(px+22,py-84);c.lineTo(px+42,py-90);c.lineTo(px+24,py-76);c.fill();c.stroke()
  if(prendida){
   c.globalAlpha=.4;c.fillStyle=colores[k];c.beginPath();c.arc(px+38,py-110,48,0,7);c.fill();c.globalAlpha=1
   c.fillStyle=colores[k];c.beginPath();c.moveTo(px+38,py-136-6*sin(t*20));c.quadraticCurveTo(px+52,py-104,px+38,py-94);c.quadraticCurveTo(px+24,py-104,px+38,py-136-6*sin(t*20));c.fill()
   c.fillStyle='#fff5df';c.beginPath();c.ellipse(px+38,py-104,4,8,0,0,7);c.fill()
  }else{c.fillStyle='#151129';c.beginPath();c.arc(px+38,py-92,3,0,7);c.fill()}
  c.restore()
 })
 }
 if(capa!=='mundo'&&D.fase==='juego'){
  txt(mostrandoAhora(D)?'MIRÁ…':'TU TURNO  ·  '+D.paso+' / '+D.secuencia.length,640,186,24,mostrandoAhora(D)?'#54ffdb':'#ffd24a','center','B',4)
  for(let i=0;i<D.def.meta;i++){const x=640+(i-1)*34;c.save();c.fillStyle=i<D.ronda?'#ffd24a':'#151129aa';c.strokeStyle='#151129';c.lineWidth=3;c.beginPath();c.arc(x,152,11,0,7);c.fill();c.stroke();c.restore()}
  for(let i=0;i<D.def.errores;i++)txt(i<D.errores?'✕':'·',820+i*22,160,22,i<D.errores?'#ff5a4a':'#f6efe066','center','B')
 }
}

function mascaras(c,D,X,Y,txt,t,capa){
 if(capa!=='frente'){
 const colores=['#d94a6a','#3fa7d6','#9b5de5']
 // Pedestales fijos en los tres lugares.
 for(const x of MASCARAS.lugares){const p={x,z:MASCARAS.z},px=X(p),py=Y(p)
  c.save();c.fillStyle='#2c102b70';c.beginPath();c.ellipse(px,py,46,11,0,0,7);c.fill()
  c.fillStyle='#c9a46a';c.strokeStyle='#151129';c.lineWidth=4;c.fillRect(px-34,py-46,68,46);c.strokeRect(px-34,py-46,68,46);c.restore()}
 const alzada=i=>D.fase==='resultado'?i===D.anillo:D.fase==='juego'&&(D.etapa==='muestra'&&i===D.anillo||D.etapa==='revela'&&(i===D.anillo||i===D.elegida))
 // De atrás para adelante, para que la que pasa por delante tape a la otra.
 const orden=[0,1,2].map(i=>({i,p:posMascara(D,i)})).sort((a,b)=>a.p.z-b.p.z)
 for(const {i,p} of orden){
  const px=X(p),py=Y(p)-46,sube=alzada(i)?52:0
  c.save()
  if(alzada(i)&&i===D.anillo){
   // El anillo del rey, brillando sobre el pedestal.
   c.globalAlpha=.4+.2*sin(t*8);c.fillStyle='#fff4c0';c.beginPath();c.arc(px,py-14,30,0,7);c.fill();c.globalAlpha=1
   c.strokeStyle='#ffd24a';c.lineWidth=7;c.beginPath();c.ellipse(px,py-14,15,11,0,0,7);c.stroke()
   c.fillStyle='#ff4a6a';c.beginPath();c.arc(px,py-27,6,0,7);c.fill()
  }
  // Máscara de Purim: óvalo de color con ojos, adornos y plumas.
  const my=py-38-sube
  c.fillStyle=colores[i];c.strokeStyle='#151129';c.lineWidth=4
  c.beginPath();c.ellipse(px,my,42,30,0,0,7);c.fill();c.stroke()
  c.fillStyle='#151129';for(const s of [-1,1]){c.beginPath();c.ellipse(px+s*16,my-4,11,7,s*.3,0,7);c.fill()}
  c.fillStyle='#ffd24a';for(let k=-2;k<=2;k++){c.beginPath();c.arc(px+k*14,my+20,4,0,7);c.fill()}
  c.strokeStyle='#ffd24a';c.lineWidth=5;for(const s of [-1,1]){c.beginPath();c.moveTo(px+s*30,my-20);c.quadraticCurveTo(px+s*44,my-58,px+s*22,my-70);c.stroke()}
  if(D.etapa==='revela'&&i===D.elegida&&i!==D.anillo){c.strokeStyle='#ff5a4a';c.lineWidth=8;c.beginPath();c.moveTo(px-26,my-22);c.lineTo(px+26,my+22);c.moveTo(px+26,my-22);c.lineTo(px-26,my+22);c.stroke()}
  c.restore()
 }
 }
 if(capa!=='mundo'&&D.fase==='juego'){
  const msg={muestra:['¡MIRÁ DÓNDE ESTÁ!','#54ffdb'],mezcla:['SEGUILA…','#54ffdb'],elige:['¿CUÁL ES?  GOLPEALA','#ffd24a'],revela:[D.elegida===D.anillo?'¡BIEN!':'ERA ESTA','#ffd24a']}[D.etapa]
  if(msg)txt(msg[0],640,186,24,msg[1],'center','B',4)
  for(let i=0;i<D.def.meta;i++){const x=640+(i-1)*34;c.save();c.fillStyle=i<D.ronda?'#ffd24a':'#151129aa';c.strokeStyle='#151129';c.lineWidth=3;c.beginPath();c.arc(x,152,11,0,7);c.fill();c.stroke();c.restore()}
  for(let i=0;i<D.def.errores;i++)txt(i<D.errores?'✕':'·',820+i*22,160,22,i<D.errores?'#ff5a4a':'#f6efe066','center','B')
 }
}

function vasijas(c,D,X,Y,txt,t,capa){
 if(capa!=='frente'){
 // Las de atrás primero, para que las de adelante las tapen.
 D.vasijas.forEach((v,k)=>{
  const p=lugarVasija(k),x=X(p)+(v.tipo==='escorpion'?3*sin(t*34+k):0),y=Y(p)
  c.save();c.fillStyle='#2c102b60';c.beginPath();c.ellipse(X(p),y,40,10,0,0,7);c.fill()
  if(v.tipo){
   // Crece desde el piso al aparecer.
   const g=.78*(.4+.6*(1-(v.nace||0)/VASIJAS.nace));c.translate(x,y);c.scale(g,g);c.translate(-x,-y)
   const cuerpo=v.tipo==='dorada'?'#ffcf3a':'#c86a3a',borde='#151129'
   c.fillStyle=cuerpo;c.strokeStyle=borde;c.lineWidth=4
   c.beginPath();c.moveTo(x-16,y-86);c.quadraticCurveTo(x-44,y-60,x-30,y-14);c.quadraticCurveTo(x,y+4,x+30,y-14);c.quadraticCurveTo(x+44,y-60,x+16,y-86);c.closePath();c.fill();c.stroke()
   c.fillStyle=v.tipo==='dorada'?'#fff0a8':'#e8945e';c.fillRect(x-30,y-58,60,8)
   c.fillStyle=v.tipo==='escorpion'?'#151129':cuerpo;c.beginPath();c.ellipse(x,y-88,20,7,0,0,7);c.fill();c.stroke()
   if(v.tipo==='escorpion'){
    // Pinzas que asoman por debajo de la tapa.
    c.strokeStyle='#151129';c.lineWidth=4
    for(const s of [-1,1]){c.beginPath();c.moveTo(x+s*14,y-90);c.quadraticCurveTo(x+s*30,y-106-4*sin(t*20),x+s*24,y-114);c.stroke()}
   }
   if(v.tipo==='dorada'){c.globalAlpha=.4+.3*sin(t*8);txt('✦',x+24,y-70,20,'#fff4c0','center','B');c.globalAlpha=1}
  }else if(v.rota>0){
   // Pedazos que saltan.
   const u=1-v.rota/.5;c.fillStyle=v.fue==='dorada'?'#ffcf3a':v.fue==='escorpion'?'#151129':'#c86a3a'
   for(let i=0;i<6;i++){const a=i/6*PI*2;c.save();c.translate(x+cos(a)*50*u,y-40+sin(a)*30*u-40*u+60*u*u);c.rotate(a+u*6);c.fillRect(-7,-5,14,10);c.restore()}
  }
  c.restore()
 })
 }
 if(capa!=='mundo'&&D.fase==='juego'){
  txt('PUNTOS  '+D.puntos+' / '+D.def.meta,640,186,24,'#ffd24a','center','B',4)
  for(let i=0;i<D.def.errores;i++)txt(i<D.errores?'✕':'·',820+i*22,160,22,i<D.errores?'#ff5a4a':'#f6efe066','center','B')
 }
}

function piso(c,D,X,Y,txt,t,capa){
 if(capa!=='frente'){
 for(let k=0;k<12;k++){
  const b=baldosa(k),e=D.baldosas[k],jx=e.aviso>0?3*sin(t*50+k):0
  const esq=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([sx,sz])=>[X({x:b.x+sx*(PISO.ancho-.08),z:b.z})+jx,Y({x:0,z:b.z+sz*(PISO.hondo-.06)})])
  c.save();c.beginPath();esq.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
  if(e.hueco>0){c.fillStyle='#120a22';c.fill();c.globalAlpha=.5+.3*sin(t*9);c.strokeStyle='#b05cff';c.lineWidth=6;c.stroke()}
  else if(e.aviso>0){c.fillStyle='#ff4a3a'+(sin(t*30)>0?'66':'33');c.fill();c.strokeStyle='#ff4a3a';c.lineWidth=4;c.stroke()
   const cx=X(b)+jx,cy=Y(b);c.strokeStyle='#151129';c.lineWidth=3;c.beginPath();c.moveTo(cx-40,cy-6);c.lineTo(cx-8,cy+4);c.lineTo(cx+14,cy-8);c.lineTo(cx+44,cy+6);c.stroke()}
  else{c.strokeStyle='#15112955';c.lineWidth=3;c.stroke()}
  c.restore()
 }
 if(D.fase==='juego'&&D.chispa>=0){
  const b=baldosa(D.chispa),x=X(b),y=Y(b)-34+6*sin(t*5)
  c.save();c.globalAlpha=.35;c.fillStyle='#fff4c0';c.beginPath();c.arc(x,y,30,0,7);c.fill();c.globalAlpha=1;c.restore()
  txt('✦',x,y+14,44,'#ffd24a','center','B',5)
 }
 }
 if(capa!=='mundo'&&D.fase==='juego'){
  txt('CHISPAS  '+D.juntadas+' / '+D.def.meta,640,186,24,'#ffd24a','center','B',4)
  for(let i=0;i<D.def.errores;i++)txt(i<D.errores?'✕':'·',820+i*22,160,22,i<D.errores?'#ff5a4a':'#f6efe066','center','B')
 }
}

function estatuas(c,D,X,Y,txt,t,capa){
 if(capa!=='frente'){
 // Línea de salida y corona de laurel en la meta.
 const linea=(x,col)=>{c.save();c.strokeStyle=col;c.lineWidth=6;c.setLineDash([12,10]);c.beginPath();c.moveTo(X({x,z:-2.4}),Y({x,z:-2.4}));c.lineTo(X({x,z:2.4}),Y({x,z:2.4}));c.stroke();c.restore()}
 linea(ESTATUA.salida+.4,'#f6efe088');linea(ESTATUA.meta,'#ffd24a')
 const m={x:ESTATUA.meta+.5,z:.4},mx=X(m),my=Y(m)
 c.save();c.strokeStyle='#3f8a3a';c.lineWidth=9;c.beginPath();c.ellipse(mx,my-8,34,14,0,0,7);c.stroke()
 c.fillStyle='#6fc25a';for(let k=0;k<10;k++){const a=k/10*PI*2;c.beginPath();c.ellipse(mx+34*cos(a),my-8+14*sin(a),7,4,a,0,7);c.fill()}
 c.restore()
 // La estatua: pedestal, cuerpo y cabeza de mármol. De espaldas, con laurel; mirando, ojos encendidos.
 const p={x:ESTATUA.x,z:ESTATUA.z},px=X(p)+(D.estatua==='aviso'?4*sin(t*60):0),py=Y(p)
 c.save()
 c.fillStyle='#2c102b70';c.beginPath();c.ellipse(px,py,60,13,0,0,7);c.fill()
 c.fillStyle='#d8d2c4';c.strokeStyle='#151129';c.lineWidth=4
 c.fillRect(px-46,py-60,92,60);c.strokeRect(px-46,py-60,92,60)
 c.beginPath();c.moveTo(px-40,py-60);c.lineTo(px-30,py-190);c.lineTo(px+30,py-190);c.lineTo(px+40,py-60);c.closePath();c.fill();c.stroke()
 c.beginPath();c.arc(px,py-222,34,0,7);c.fill();c.stroke()
 if(D.estatua==='mira'&&D.fase==='juego'){
  c.fillStyle='#ff4a3a';for(const s of [-1,1]){c.beginPath();c.arc(px+s*12,py-226,6,0,7);c.fill()}
  c.globalAlpha=.25+.15*sin(t*12);c.fillStyle='#ff4a3a'
  c.beginPath();c.moveTo(px-20,py-226);c.lineTo(X({x:ESTATUA.salida-1,z:2.6}),Y({x:0,z:2.6}));c.lineTo(X({x:ESTATUA.salida-1,z:-2.6}),Y({x:0,z:-2.6}));c.closePath();c.fill();c.globalAlpha=1
  c.strokeStyle='#151129';c.lineWidth=3;c.beginPath();c.moveTo(px-10,py-206);c.lineTo(px+10,py-206);c.stroke()
 }else{
  c.strokeStyle='#3f8a3a';c.lineWidth=6;c.beginPath();c.arc(px,py-226,30,PI*.9,PI*2.1);c.stroke()
 }
 c.restore()
 }
 if(capa!=='mundo'&&D.fase==='juego'){
  const msg={espalda:['¡AVANZÁ!','#54ffdb'],aviso:['¡QUIETOS!','#ffd24a'],mira:['TE ESTÁ MIRANDO…','#ff6a5a']}[D.estatua]
  txt(msg[0],640,186,26,msg[1],'center','B',4)
  for(let i=0;i<D.def.errores;i++)txt(i<D.errores?'✕':'·',820+i*22,160,22,i<D.errores?'#ff5a4a':'#f6efe066','center','B')
 }
}

function carro(c,D,X,Y,txt,t,dibujarCarro){
 // Marca de llegada y huellas del recorrido.
 const m={x:CARRO.hasta+CARRO.medio,z:CARRO.z}
 c.save();c.strokeStyle='#ffd24a';c.lineWidth=6;c.setLineDash([12,10])
 c.beginPath();c.moveTo(X({x:m.x,z:-1.4}),Y({x:m.x,z:-1.4}));c.lineTo(X({x:m.x,z:1.4}),Y({x:m.x,z:1.4}));c.stroke();c.restore()
 txt('MARCA',X({x:m.x,z:1.4}),Y({x:m.x,z:1.4})+26,16,'#ffd24a','center','B',4)
 dibujarCarro(c,D.x,CARRO.z,D.empuje,t)
 if(D.fase==='juego'){
  const u=(D.x-CARRO.desde)/(CARRO.hasta-CARRO.desde)
  txt(floor(u*100)+' %',X({x:D.x,z:CARRO.z}),Y({x:D.x,z:CARRO.z})-150,22,'#ffd24a','center','B',4)
 }
}
