// FI-02 · Las ocho luces de Janucá, en la pelea contra Antíoco (JEFES.md).
// Al llegar las apaga y el patio oscurece. Por cada octavo de vida que pierde cae y se prende una,
// de derecha a izquierda, como se ponen en la janukiá. La octava se prende al
// vencerlo. Solo se miran: no dan ventaja, no reciben golpes y no son un arma.
const LUGAR=[1124,1066,1008,950,352,294,236,178]
const CADA=.24
export const nuevasLuces=()=>({fase:'antes',t:0,n:8,brillo:Array(8).fill(1),sombra:0})
const prender=l=>{l.n=Math.min(8,l.n+1);return 'prende'}
// Devuelve 'apaga', 'prende', 'ocho' o null para que main.js ponga sonido y carteles.
export function moverLuces(l,jefe,d){
 l.t+=d
 let que=null
 if(l.fase==='antes'){if(jefe){l.fase='apaga';l.t=0;que='apaga'}}
 else if(l.fase==='apaga'){l.n=Math.max(0,8-Math.floor(l.t/.13));if(!l.n)l.fase='pelea'}
 if(l.fase!=='antes'&&l.fase!=='final'&&l.fase!=='listo'&&!(jefe?.hp>0)){
  l.fase='final';l.t=0
 }
 // Una luz por cada octavo de vida que pierde: cerca de un combo entero. La octava, al vencerlo.
 if(l.fase==='pelea'&&l.n<Math.min(7,Math.floor(8*(jefe.total-jefe.hp)/jefe.total)))que=prender(l),l.volteo=true
 if(l.fase==='final'){
  if(l.n<8&&l.t>=CADA){l.t=0;que=prender(l)}
  else if(l.n===8&&!l.fin){l.fin=true;l.t=0;que='ocho'}
  else if(l.fin&&l.t>1.5)l.fase='listo'
 }
 for(let i=0;i<8;i++)l.brillo[i]+=((i<l.n?1:0)-l.brillo[i])*Math.min(1,7*d)
 const luz=l.fase==='antes'?1:l.n/8
 l.sombra+=((1-luz)-l.sombra)*Math.min(1,3*d)
 return que
}
// Va sobre el fondo y detrás de los personajes, que siempre se ven a pleno color.
export function dibujarLuces(c,l,t,foco){
 c.save();c.fillStyle='#0b0733';c.globalAlpha=.62*l.sombra;c.fillRect(0,0,1280,720);c.globalAlpha=1
 c.lineJoin=c.lineCap='round'
 for(const [i,x0] of LUGAR.entries()){
  const x=x0-foco*3,y=196,b=l.brillo[i]
  if(b>.02){
   const r=92+5*Math.sin(t*7+i*2),g=c.createRadialGradient(x,y-22,4,x,y-22,r)
   g.addColorStop(0,'#fff0a8');g.addColorStop(.3,'#ffb83d88');g.addColorStop(1,'#ff9a2000')
   c.globalAlpha=b*(.5+.4*l.sombra);c.fillStyle=g;c.fillRect(x-r,y-22-r,2*r,2*r);c.globalAlpha=1
  }
  c.strokeStyle='#160e2d';c.lineWidth=6;c.beginPath();c.moveTo(x,96);c.lineTo(x,y-58);c.moveTo(x,y-58);c.lineTo(x-24,y-2);c.moveTo(x,y-58);c.lineTo(x+24,y-2);c.stroke()
  c.strokeStyle='#d9a23a';c.lineWidth=2.5;c.stroke()
  // Lámpara de barro con su pico.
  c.fillStyle='#c4763f';c.strokeStyle='#160e2d';c.lineWidth=4
  c.beginPath();c.moveTo(x-29,y-5);c.quadraticCurveTo(x-24,y+19,x,y+19);c.quadraticCurveTo(x+24,y+19,x+29,y-5);c.quadraticCurveTo(x,y+4,x-29,y-5);c.fill();c.stroke()
  c.fillStyle='#e29a5c';c.beginPath();c.ellipse(x,y-4,28,6,0,0,7);c.fill();c.stroke()
  if(b>.05){
   const h=38*b*(1+.09*Math.sin(t*13+i)),v=2.5*Math.sin(t*9+i*3)
   for(const [k,f] of [[1,'#ff8a1f'],[.62,'#ffe36b'],[.3,'#fffbe6']]){
    c.fillStyle=f;c.beginPath();c.moveTo(x+v,y-6-h*k*1.25);c.quadraticCurveTo(x+16*k,y-8-h*k*.35,x,y-4);c.quadraticCurveTo(x-16*k,y-8-h*k*.35,x+v,y-6-h*k*1.25);c.fill()
   }
  }
 }
 c.restore()
}
