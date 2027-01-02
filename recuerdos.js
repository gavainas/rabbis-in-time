// REC-01 · Colección persistente de recuerdos. Piloto: un recuerdo escondido dentro de una vasija
// rompible del mercado de Egipto. Se guarda en el navegador por identificador y época, aparte de la
// partida de la campaña: una partida nueva, borrar la partida o la práctica no lo tocan.
// El menú muestra cuántos hay y, con M o tocando el contador, las tarjetas.
//
// Textos provisorios: la historia se está rediseñando (HISTORIA.md). Cambiar nombre y texto acá alcanza.
export const CLAVE='rabbisLeonRecuerdos'
export const RECUERDOS=[
 {id:'egipto-mercado',era:'egipto',zona:1,x:-6.6,z:-2.6,nombre:'La vasija del mercado',
  texto:['Una vasija de barro, de las que','se llevaban al salir de Egipto.']},
 // REC-02: secretos que piden una herramienta. El punto está en herramientas.js (LAYOUT) con premio 'recuerdo'.
 // La misma zona ofrece esa herramienta si no la tenés, así que siempre se puede jugando solo.
 {id:'judea-olivos',era:'judea',zona:7,via:'soga',nombre:'La rama más alta',
  texto:['Un ramo de olivo atado con cinta,','colgado lejos del alcance de la mano.']},
 {id:'judea-ventana',era:'judea',zona:8,via:'lentes',nombre:'Detrás del revoque',
  texto:['Una piedra marcada, tapada con revoque.','Solo se ve con los lentes.']},
]

function leer(){try{const g=JSON.parse(localStorage.getItem(CLAVE));return g&&g.v===1&&g.ids?g:{v:1,ids:{}}}catch{return {v:1,ids:{}}}}
export const tiene=id=>!!leer().ids[id]
export function cuenta(){const g=leer();return [RECUERDOS.filter(r=>g.ids[r.id]).length,RECUERDOS.length]}
// Devuelve true si es nuevo. Un recuerdo ya guardado no se duplica.
export function registrar(id){
 const r=RECUERDOS.find(r=>r.id===id);if(!r)return false
 const g=leer();if(g.ids[id])return false
 g.ids[id]={era:r.era,cuando:Date.now()}
 try{localStorage.setItem(CLAVE,JSON.stringify(g))}catch{}
 return true
}
// La vasija que esconde el recuerdo de la zona (si hay uno). Ya encontrado, la vasija da comida común.
export function vasijaRecuerdo(zona){
 const r=RECUERDOS.find(r=>r.zona===zona&&!r.via);if(!r)return null
 return {x:r.x,z:r.z,recuerdo:tiene(r.id)?null:r.id}
}

// El recuerdo suelto en el piso: una tarjeta dorada que brilla.
export function dibujarRecuerdo(c,x,y,t){
 c.save();c.translate(x,y);c.rotate(.12*Math.sin(t*3))
 c.globalAlpha=.35+.25*Math.sin(t*8);c.fillStyle='#fff4c0';c.beginPath();c.arc(0,0,30,0,7);c.fill();c.globalAlpha=1
 c.fillStyle='#2a1408';c.fillRect(-17,-23,34,46)
 c.fillStyle='#ffd24a';c.fillRect(-14,-20,28,40)
 c.fillStyle='#c9773b';c.beginPath();c.ellipse(0,4,8,10,0,0,7);c.fill()
 c.fillStyle='#8a4a22';c.fillRect(-5,-9,10,4)
 c.restore()
}

const PANEL={x:240,y:110,w:800,h:420}
export const zonaContador={x:428,y:552,w:214,h:34}  // entre «ÉPOCA INICIAL» y «5 / ÉPOCA»
// Contador en la franja de abajo del menú.
export function dibujarContador(c,txt,tactil){
 const [n,total]=cuenta(),{x,y,w,h}=zonaContador
 c.save();c.fillStyle=n?'#ffd24a22':'#ffffff10';c.fillRect(x,y,w,h);c.strokeStyle=n?'#ffd24a':'#70617c';c.lineWidth=2;c.strokeRect(x,y,w,h);c.restore()
 txt((tactil?'':'M  ·  ')+'RECUERDOS  '+n+' / '+total,x+w/2,y+20,18,n?'#ffd24a':'#f6efe0','center','B')
}
// Panel con una tarjeta por recuerdo: los encontrados con su nombre y texto, los que faltan con «?».
export function dibujarPanel(c,txt,tactil){
 const {x,y,w,h}=PANEL,g=leer()
 c.save();c.fillStyle='#000000b0';c.fillRect(0,0,1280,720)
 c.fillStyle='#151129';c.fillRect(x,y,w,h);c.fillStyle='#ffd24a';c.fillRect(x,y,w,4);c.fillRect(x,y+h-4,w,4)
 c.restore()
 const [n,total]=cuenta()
 txt('RECUERDOS   ·   '+n+' / '+total,640,y+44,34,'#ffd24a','center','A')
 RECUERDOS.forEach((r,i)=>{
  const cx=x+40+i*250,cy=y+80,ok=!!g.ids[r.id]
  c.save();c.fillStyle=ok?'#2a1d3f':'#1c1730';c.fillRect(cx,cy,220,270);c.strokeStyle=ok?'#ffd24a':'#4a3f63';c.lineWidth=3;c.strokeRect(cx,cy,220,270);c.restore()
  if(ok){
   dibujarRecuerdo(c,cx+110,cy+80,0)
   txt(r.era.toUpperCase(),cx+110,cy+140,16,'#54ffdb','center','B')
   txt(r.nombre,cx+110,cy+170,20,'#ffd24a','center','B')
   r.texto.forEach((l,k)=>txt(l,cx+110,cy+204+k*24,15,'#f6efe0','center','B'))
  }else{txt('?',cx+110,cy+120,90,'#4a3f63','center','A');txt('SIN ENCONTRAR',cx+110,cy+210,18,'#70617c','center','B')}
 })
 txt('Se guardan en este navegador, aparte de la partida.',640,y+h-48,17,'#f6efe0','center','B')
 txt((tactil?'TOCÁ':'M  o  ENTER')+'   ·   VOLVER',640,y+h-20,17,'#ffd24a','center','B')
}
