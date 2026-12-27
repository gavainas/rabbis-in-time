// Boceto independiente. Los textos son opcionales y no forman parte del guion.
const escena={inicio:'../../arte/mar.png',fin:'../../arte/fondos/fondo4.webp',
 titulo:'SHUSHÁN',detalle:'PERSIA   •   PURIM',duracion:4200}
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const boton=document.querySelector('button'),tau=Math.PI*2
const fondos=[escena.inicio,escena.fin].map(src=>{const img=new Image();img.src=src;return img})
function suave(x){
 x=Math.max(0,Math.min(1,x))
 return x*x*(3-2*x)
}
function dibujar(t){
 const abrir=suave((t-.09)/.65),r=84*suave(t/.23)+810*abrir**3
 const y=217+135*abrir
 c.drawImage(fondos[0],0,0,1280,720)
 c.fillStyle='rgba(10,4,40,'+(.45*abrir)+')';c.fillRect(0,0,1280,720)
 c.save()
 c.translate(640,y)
 c.save()
 c.beginPath();c.arc(0,0,r,0,tau);c.clip()
 c.drawImage(fondos[1],-640,-y,1280,720)
 c.restore()
 c.globalAlpha=suave(t/.16)*(1-suave((t-.66)/.12))
 // Crestas curvas, espuma y marcas de reloj sobre el borde del portal.
 c.rotate(t*3)
 for(let i=0;i<24;i++){
  c.rotate(tau/24)
  const h=27+12*Math.sin(i*2+t*19)
  c.beginPath()
  c.moveTo(r-3,-r*.14)
  c.bezierCurveTo(r+h,-r*.26,r+h*1.6,r*.05,r+h*.56,r*.18)
  c.quadraticCurveTo(r+h,r*.015,r-5,r*.14)
  c.fillStyle=i%2?'#07bcdc':'#087cb7';c.fill()
  c.strokeStyle='#afffff';c.lineWidth=3;c.stroke()
 }
 for(const [d,col,w] of [[0,'#081545',14],[0,'#fff0ab',7],[-10,'#ffbb4c',2]]){
  c.beginPath();c.arc(0,0,Math.max(0,r+d),0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=0;i<60;i++){
  c.rotate(tau/60)
  c.fillStyle=i%5?'#fffad7':'#ffce5c'
  c.fillRect(r-12,-2,i%5?-7:-20,4)
  const q=(i*.618+t*2)%1
  c.fillStyle='#e5ffff';c.beginPath();c.arc(r+35+q*120,0,5*(1-q),0,tau);c.fill()
 }
 c.restore()
 const alpha=suave((t-.6)/.15)*(1-suave((t-.91)/.09))
 if(alpha){
  c.save();c.globalAlpha=alpha;c.translate(640,490+30*(1-alpha))
  const g=c.createLinearGradient(-500,0,500,0)
  for(const [p,col] of [[0,'#130d2900'],[.3,'#130d29ef'],[.7,'#130d29ef'],[1,'#130d2900']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(-500,-78,1000,170)
  c.textAlign='center';c.fillStyle='#ffdc76';c.font='900 80px sans-serif'
  c.fillText(escena.titulo,0,6)
  c.fillStyle='white';c.font='bold 27px sans-serif';c.fillText(escena.detalle,0,57)
  c.restore()
 }
}
let animacion=0
function terminar(){
 cancelAnimationFrame(animacion);animacion=0;dibujar(1);boton.textContent='Repetir'
}
function iniciar(){
 const inicio=performance.now()
 boton.textContent='Saltear'
 function paso(ahora){
  const t=(ahora-inicio)/escena.duracion
  if(t>=1)return terminar()
  dibujar(t);animacion=requestAnimationFrame(paso)
 }
 paso(inicio)
}
boton.onclick=()=>animacion?terminar():iniciar()
document.onkeydown=e=>{
 if(e.key==='Escape'&&animacion)terminar()
 if(e.key==='Enter'&&e.target!==boton&&!e.repeat)boton.click()
}
Promise.all(fondos.map(img=>img.decode())).then(()=>{
 boton.disabled=false
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)terminar()
 else iniciar()
}).catch(()=>boton.textContent='No se pudieron cargar los fondos')
