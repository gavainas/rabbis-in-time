// Cada par de recuerdos comparte una lámina. El orden sigue Guion.md.
const tracks=[
 ['SHUSHÁN','Los dos golpes','BÓREM','Flash, ¿oíste los dos golpes? Era la señal de tu bobe para cantar.', '#ffbd52'],
 ['JUDEA','Detrás de la máscara','FLASH','¡Es el grabador de Dani! Mi hermano está detrás de esa máscara.', '#eaa7ff'],
 ['ROMA','La segunda silla','RAQUEL','Uno reparte los buñuelos. ¡Y el otro se asegura de que me toque uno!', '#ffb15b'],
 ['JERUSALÉN','La voz de Flash','BÓREM','Dani quiere borrar esos cuatro segundos en que cantaste a destiempo.', '#ff7759'],
 ['MONTEVIDEO','Cuatro segundos','DANI','¡Pará! Si cortás esa parte, también borrás la risa de la bobe.', '#ffda79'],
 ['LA GRIETA','Dos boletos de vuelta','FLASH','¡La armadura sigue sola! Dani, saltá a la cuenta de… ¡Ya saltaste!', '#69f5ed'],
 ['MONTEVIDEO','El robo','SHLOMI','¡Se llevó el casete de la bobe! ¡Bórem, soltá el mate y agarrate!', '#f798ab'],
 ['OTRA VUELTA','Para mis dos nietos','RAQUEL','Dani, dejá esa parte. Yo quiero acordarme de las voces de ustedes.', '#ffce76']
]
export const duration=6.4
export const sequence=[6,0,1,2,3,4,5,7]
const dark='#110d22',ivory='#fff3d8'
export function memory(track){
 if(!tracks[track])return null
 const image=document.getElementById('viaje'+Math.floor(track/2))
 if(!image?.naturalWidth)return null
 return {track,image,elapsed:0,still:matchMedia('(prefers-reduced-motion: reduce)').matches}
}
export function cassette(c,x,y,t,color){
 c.save()
 c.translate(x,y)
 c.fillStyle=dark;c.strokeStyle=color;c.lineWidth=2
 c.beginPath();c.roundRect(-52,-32,104,64,6);c.fill();c.stroke()
 c.fillStyle=color;c.fillRect(-45,-24,90,5)
 c.fillStyle='#51405b';c.fillRect(-44,-15,88,30)
 c.fillStyle=dark;c.fillRect(-13,-5,26,10)
 for(const dx of [-27,27]){
  c.save();c.translate(dx,0);c.rotate(t*2.4)
  c.beginPath();c.arc(0,0,11,0,7);c.fill();c.stroke()
  c.fillStyle=ivory
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillRect(-1.5,6,3,4)}
  c.restore()
 }
 c.fillStyle=color;c.fillRect(-30,22,60,3)
 c.restore()
}
export function drawMemory(c,m,paused){
 const {image,track,still,elapsed}=m
 const [place,title,speaker,line,color]=tracks[track]
 const t=still?0:elapsed
 c.save()
 c.fillStyle=dark;c.fillRect(0,0,1280,720)
 const w=image.naturalWidth,h=image.naturalHeight/2
 const book=track>=6
 if(book){
  // The cover and closing photograph have a panoramic aspect ratio.
  const sy=track===6?1:498,sh=track===6?472:441
  const height=Math.round(1280*sh/w),y=84
  c.drawImage(image,0,sy,w,sh,0,y,1280,height)
  c.fillStyle=color;c.fillRect(0,y-3,1280,3);c.fillRect(0,y+height,1280,3)
  type(track===6?'EL LADO B':'FIN DE LA CINTA',36,42,38,color)
  type(track===6?'MONTEVIDEO   /   23:47':'MONTEVIDEO   /   06:12',1242,42,26,ivory,'B','right')
  type(track===6?'Flash encontró una cinta de su bobe Raquel. Al darle play, apareció el Coleccionista.':'Quedaban cuatro segundos de cinta. Flash esperó a que su hermano diera la señal.',640,508,30,ivory,'B','center')
  type(track===6?'Robó el casete y arrastró a los rabinos al antiguo Egipto.':'Dos golpecitos en la mesa. Esta vez, Dani y Flash entraron juntos.',640,552,30,color,'B','center')
 }else{
  // The two panels share a seam. Keep the border outside the painted area.
  const scale=Math.max(1280/(w-6),602/(h-14))
  const sw=1280/scale,sh=602/scale
  c.drawImage(image,(w-sw)/2,track===2?0:track===3?655:(track%2)*h+(h-sh)/2,sw,sh,0,0,1280,602)
  const shade=c.createLinearGradient(0,452,0,602)
  shade.addColorStop(0,'#10091b00');shade.addColorStop(1,'#10091be8')
  c.fillStyle=shade;c.fillRect(0,452,1280,150)
  c.shadowColor=dark;c.shadowBlur=12
  type(place,36,552,56)
  type(title.toUpperCase(),1239,553,31,ivory,'A','right')
  c.shadowBlur=0
 }
 function type(s,x,y,size,fill=ivory,font='A',align='left'){
  c.textBaseline='middle';c.textAlign=align;c.font=size+'px '+font;c.fillStyle=fill;c.fillText(s,x,y)
 }
 c.fillStyle='#54435c';c.fillRect(0,600,1280,4)
 c.fillStyle=color;c.fillRect(0,600,m.gallery?(sequence.indexOf(track)+1)*160:still?1280:1280*t/duration,4)
 cassette(c,89,661,t,color)
 type(speaker,168,636,23,color)
 if(m.gallery)type('ATRÁS   /   SIGUIENTE',1044,638,18,ivory,'B','right')
 type(line,168,680,28,ivory,'B')
 if(!still)atmosphere(c,track,t)
 const label=m.gallery?'ESC  /  SALIR':paused?'PAUSA  ·  ESC':'ENTER  /  TOCÁ'
 type('LADO B   ·   0'+(sequence.indexOf(track)+1),1244,639,20,color,'A','right')
 type(label,1244,676,18,ivory,'B','right')
 if(!still){
  // Two taps on the table, repeated visually on every track.
  for(const start of [.22,.58]){
   const p=(t-start)*1.7
   if(p<0||p>1)continue
   c.globalAlpha=.85*(1-p);c.strokeStyle=color;c.lineWidth=3
   c.beginPath();c.roundRect(37-19*p,629-14*p,104+38*p,64+28*p,7);c.stroke()
  }
  c.globalAlpha=paused?0:Math.max(0,1-(m.gallery?t:Math.min(t,duration-t))*5)
  c.fillStyle=dark;c.fillRect(0,0,1280,720)
 }
 c.restore()
}

// Effects live in the air or on the glass. The drawings keep their original geometry.
function atmosphere(c,track,t){
 c.save()
 c.globalCompositeOperation='screen'
 if(track===5||track===6){
  const intro=track===6
  c.beginPath()
  if(intro)c.rect(430,85,185,123)
  else c.rect(0,0,1280,600)
  c.clip()
  c.lineWidth=1.3;c.strokeStyle='#a7d6ff88'
  c.beginPath()
  for(let i=0;i<165;i++){
   const speed=430+(i%11)*32
   const y=(i*109+t*speed)%675-44,x=((i*431+1480)-y*.23)%1390
   c.moveTo(x,y);c.lineTo(x-4,y+18)
  }
  c.stroke()
  const light=Math.max(0,Math.sin(t*2.4-1))**34
  c.fillStyle='rgba(194,223,255,'+light*.21+')';c.fillRect(0,0,1280,600)
 }else{
  const [x,y]=[[573,116],[338,449],[366,543],[748,93],[602,250],[0,0],[0,0],[664,322]][track]
  const glow=c.createRadialGradient(x,y,2,x,y,track===1?75:125)
  glow.addColorStop(0,'#ffbc50');glow.addColorStop(1,'#ffba4800')
  c.fillStyle=glow;c.globalAlpha=.27+.1*Math.sin(t*7)+.06*Math.cos(t*13)
  c.fillRect(x-125,y-125,250,250)
  c.fillStyle='#ffedac'
  for(let i=0;i<26;i++){
   const p=(i*.729+t*(.17+i%4*.04))%1
   c.globalAlpha=Math.sin(Math.PI*p)*.77
   c.beginPath();c.arc(x+Math.sin(i*8.7)*98+Math.sin(t*2+i)*18,y+15-p*118,.8+i%4*.46,0,7);c.fill()
  }
 }
 c.restore()
}
