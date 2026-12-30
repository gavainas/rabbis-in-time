// Recortes del HUD. Cada expresión futura puede indicar su propia imagen.
const elenco=[
 {nombre:'Bórem',color:'#991d39',luz:'#ffcc57',normal:['golpe',235,4,174,145]},
 {nombre:'Shlomi',color:'#006168',luz:'#50f6df',normal:['shlomi',260,4,174,145]}
]
const reducido=matchMedia('(prefers-reduced-motion: reduce)')
function cara(c,i,x,y,w,gesto='normal'){
 const ficha=elenco[i]
 const [id,sx,sy,sw,sh]=ficha[gesto]||ficha.normal
 const img=document.getElementById(id)
 if(img?.naturalWidth)c.drawImage(img,sx,sy,sw,sh,x,y,w,w*sh/sw)
}
export function conversacion(turnos){
 let pagina=0,letras=0
 return {
  tecla(k){
   if(k==='Escape'||k==='Space')return true
   if(k==='ArrowLeft'){pagina=Math.max(0,pagina-1);letras=0}
   if(k==='Enter'||k==='ArrowRight'){
    const largo=turnos[pagina].texto.length
    if(letras<largo)letras=largo
    else {pagina++;letras=0}
   }
   return pagina===turnos.length
  },
  dibujar(c,txt,d){
   const {actor,texto,gesto}=turnos[pagina],{nombre,color,luz}=elenco[actor]
   letras=reducido.matches?texto.length:Math.min(texto.length,letras+d*36)
   const x=actor?1010:58,left=actor?84:300
   c.save()
   c.fillStyle='#110e24f5';c.fillRect(42,460,1196,224)
   c.fillStyle=luz;c.fillRect(42,460,1196,4)
   c.fillStyle=color;c.fillRect(x,478,212,188)
   cara(c,actor,x,489,212,gesto)
   txt(nombre.toUpperCase(),left,503,36,luz,'left')
   let linea='',y=556,resto=Math.floor(letras)
   c.font='34px B'
   for(const palabra of texto.split(' ')){
    if(linea&&c.measureText(linea+palabra).width>890){
     txt(linea.slice(0,resto),left,y,34,'white','left','B')
     resto=Math.max(0,resto-linea.length);linea='';y+=40
    }
    linea+=palabra+' '
   }
   txt(linea.slice(0,resto),left,y,34,'white','left','B')
   txt('←  Anterior     ·     Enter / toque  Avanzar     ·     Espacio  Saltar',left,647,22,'#c4c3de','left','B')
   c.restore()
  }
 }
}
export function entradaPoder(c,txt,{a,t}){
 const {color,luz,nombre}=elenco[a.i],derecha=!!a.id
 const p=Math.min(1,(.64-t)/.08,t/.13)
 c.save()
 c.translate((derecha?1280:0)+(reducido.matches?0:(derecha?1:-1)*180*(1-p)),109)
 if(derecha)c.scale(-1,1)
 c.globalAlpha=p
 const forma=new Path2D('M-5 0 H520 L457 101 H-5 Z')
 const fondo=c.createLinearGradient(0,0,480,0)
 fondo.addColorStop(0,color);fondo.addColorStop(.85,'#130e28');fondo.addColorStop(1,color)
 c.fillStyle=fondo;c.fill(forma);c.strokeStyle=luz;c.lineWidth=4;c.stroke(forma)
 c.clip(forma)
 if(derecha)c.scale(-1,1)
 cara(c,a.i,derecha?-168:0,-12,168)
 const x=derecha?-315:315
 txt('J'+(a.id+1)+'   /   '+nombre.toUpperCase(),x,25,21,luz,'center','B')
 txt(a.i?'PULSO DEL NILO':'LEÓN DE JUDÁ',x,65,40,'white','center','A',4)
 c.restore()
}
