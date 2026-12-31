// Una carátula por reloj. El retrato de Shushán nunca identifica al verdadero.
import {cassette} from './viajes.js'
const tracks=[
 ['EGIPTO','FARAÓN','Cuando caiga el escudo, lanzá un guardia.','#ffb54b'],
 ['SHUSHÁN','HAMÁN','Buscá la corona en la sombra.','#ffa4cf'],
 ['JUDEA','ANTÍOCO','Dejá que cargue. Esquivá y atacá por detrás.','#76ffca'],
 ['ROMA','PREFECTO','Seguí el orden de las lanzas.','#ff896d'],
 ['JERUSALÉN','RELOJERO','Saltá la onda. Esperá a que se quede sin cuerda.','#ffd674'],
 ['MONTEVIDEO','INSPECTORA','Variá los golpes para romper su defensa.','#77f4ed'],
 ['LA GRIETA','COLECCIONISTA','Cinco golpes al vidrio o uno de tu compañero.','#daafff']
]
// Fragmentos del guion, separados de las instrucciones del encuentro.
const voices=[
 ['SHLOMI','Decime la primera frase a mí. Si te trabás, sigo yo.'],
 ['ESTER','¿Y si tus amigos se quedan a tu lado mientras lo intentás?'],
 ['FLASH','Y yo pasé años dejándolo escucharla solo.'],
 ['FLASH','Guardame el lugar, que vuelvo con mi hermano.'],
 ['RELOJERO','Puedo quitar el error de la cinta.'],
 ['INSPECTORA','Para volver a ayer, presente el original de mañana y una fotocopia de anteayer.'],
 ['DANI','Perdoname por querer borrarte de la canción.']
]
export const seconds=3.8
const ease=x=>1-(1-Math.max(0,Math.min(1,x)))**3
export function entrance(i){
 const image=document.getElementById(i===6?'garra':'duelos')
 return image?.naturalWidth?{i,image,t:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches}:null
}
function panel(i,image){
 const w=image.naturalWidth/(i===6?1:2),h=image.naturalHeight/(i===6?1:3)
 const sx=i===6?0:i%2*w,sy=i===6?0:Math.floor(i/2)*h
 return [sx+3,sy+3,w-6,h-6]
}
export function tile(c,i,x,y=596){
 const image=document.getElementById(i===6?'garra':'duelos')
 if(!image?.naturalWidth)return
 const [sx,sy,w,h]=panel(i,image)
 c.drawImage(image,sx,sy+h*.18,w,h*.58,x,y,165,64)
}
// Índice del casete. Resalta la época, sin asumir victorias en práctica.
function indice(c,actual,color,u){
 c.save()
 c.translate(640,(u-1)*140)
 c.fillStyle='#100a20df'
 c.fillRect(-640,0,1280,156)
 for(let j=0;j<tracks.length;j++){
  const activo=j===actual
  c.save()
  c.translate((j-3)*151,78)
  c.scale(activo ? .94 : .81,activo ? .94 : .81)
  c.fillStyle=activo?color:'#554967'
  c.fillRect(-86,-50,172,100)
  c.fillStyle='#110b23'
  c.fillRect(-83,-47,166,94)
  c.globalAlpha*=activo?1:.48
  tile(c,j,-82,-45)
  c.globalAlpha=u
  c.textAlign='center';c.textBaseline='middle'
  c.font='24px B';c.fillStyle=activo?'#110b23':'#d9cfe6'
  if(activo){
   c.fillStyle=color;c.fillRect(-83,19,166,29)
   c.fill(new Path2D('M-10 49H10L0 59Z'))
   c.fillStyle='#110b23'
  }
  c.fillText(tracks[j][0],0,33)
  c.restore()
 }
 c.restore()
}
export function drawDuel(c,{i,image,t,still},paused,touch){
 const [place,name,hint,color]=tracks[i]
 const u=still||paused?1:Math.min(ease(t/.35),ease((seconds-t)/.37))
 const clock=still?0:t
 const ink='#110b23'
 c.save()
 c.globalAlpha=u*.65;c.fillStyle=ink;c.fillRect(0,0,1280,720)
 c.globalAlpha=u
 indice(c,i,color,u)
 c.fillStyle='#100a20a8';c.fillRect(0,562,1280,108)
 c.translate((u-1)*320,0)
 const text=(s,x,y,size,col,font='A')=>{
  c.fillStyle=col;c.textAlign='left';c.textBaseline='middle'
  c.font=size+'px '+font;c.fillText(s,x,y)
 }
 const [who,line]=voices[i]
 text(who,68,607,24,color)
 text(line,68,643,29,'#fff6df','B')
 c.fillStyle=ink;c.fillRect(0,158,1280,404)
 c.save()
 c.clip(new Path2D('M0 159H697L590 561H0Z'))
 // La punta de la lanza y la de la aguja quedan dentro del corte diagonal.
 const inset=i===3||i===4
 c.drawImage(image,...panel(i,image),0,inset?156:125,700,inset?432:467)
 // Barrido de luz sobre la lámina y dos pulsos en el carrete.
 if(!still){
  const x=clock*1080-570,g=c.createLinearGradient(x,0,x+210,65)
  g.addColorStop(0,'#fffce800');g.addColorStop(.55,'#fffce84a');g.addColorStop(1,'#fffce800')
  c.fillStyle=g;c.fillRect(0,150,700,420)
 }
 c.restore()
 c.fillStyle=color;c.fill(new Path2D('M690 158H698L591 562H583Z'))
 c.fillRect(0,156,1280,4);c.fillRect(0,560,1280,4)
 for(let j=0;j<27;j++){
  const x=704+j*20
  c.fillStyle=j%5?'#494153':color;c.fillRect(x,160,3,j%5?9:17)
 }
 c.translate((1-u)*520,0)
 cassette(c,759,238,clock,color)
 text('0'+(i+1)+'   /   '+place,843,238,30,color,'B')
 const size=Math.min(108,Math.floor(900/name.length))
 text(name,698,351,size,'#57253a')
 text(name,696,345,size,'#fff2cf')
 text(hint,692,447,26,'#fff5e5','B')
 for(let j=0;j<55;j++){
  const beat=Math.max(0,1-Math.abs(clock-.5-j*.005)*8,1-Math.abs(clock-.91-j*.005)*8)
  const h=4+Math.abs(Math.sin(j*17.51))*(9+beat*22)
  c.fillStyle=j/55<t/seconds&&!still?color:'#665771'
  c.fillRect(690+j*10,519-h/2,6,h)
 }
 c.restore()
 c.save();c.textAlign='center';c.textBaseline='middle';c.font='24px B'
 c.fillStyle=ink;c.fillRect(0,670,1280,50)
 c.fillStyle='#fff5e5'
 c.fillText(paused?'PAUSA   ·   CONTINUAR':touch?'TOCÁ PARA SALTEAR':'ENTER   /   SALTEAR                 ESC   /   PAUSA',640,695)
 c.restore()
}
