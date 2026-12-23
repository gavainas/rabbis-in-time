// Janucá · El sello (DESAFIOS-TEMATICOS.md)
// Dibujo provisorio por código: la impresión del sello en la pared, cuatro vasijas
// selladas y la lámpara de barro junto a la ventana. Las vasijas no son armas.
const ink='#0b0e29',gold='#ffcc49',cream='#fff5df',clay='#b86a3c',dark='#7a3f22'
// Variantes del sello: 0 intacto, 1 la misma marca cortada, 2 otra forma, 3 otro número de puntos.
export function drawMark(c,x,y,r,kind,color=ink){
 c.save();c.strokeStyle=color;c.fillStyle=color;c.lineWidth=Math.max(2,r*.16)
 c.beginPath()
 if(kind===2)c.rect(x-r,y-r,2*r,2*r)
 else if(kind===1)c.arc(x,y,r,-Math.PI/2+.55,Math.PI*1.5-.55)
 else c.arc(x,y,r,0,Math.PI*2)
 c.stroke()
 const dots=kind===3?[[-.38,.2],[.38,.2]]:[[0,-.42],[-.38,.28],[.38,.28]]
 for(const [u,v] of dots){c.beginPath();c.arc(x+u*r,y+v*r,r*.15,0,Math.PI*2);c.fill()}
 c.restore()
}
function jar(c,x,y,s,tilt){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(s,s)
 c.fillStyle='#00000040';c.beginPath();c.ellipse(0,0,30,7,0,0,7);c.fill()
 c.fillStyle=clay;c.strokeStyle=ink;c.lineWidth=3
 c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-40,-40,-18,-78);c.lineTo(-11,-92);c.lineTo(11,-92);c.lineTo(18,-78);c.quadraticCurveTo(40,-40,14,0);c.closePath();c.fill();c.stroke()
 c.fillStyle=dark;c.fillRect(-13,-100,26,10);c.strokeRect(-13,-100,26,10)
 c.fillStyle='#e8c79a';c.beginPath();c.arc(0,-95,8,0,7);c.fill();c.stroke()
 c.restore()
}
export function drawSeal(c,k,time,X,Y,heroes,txt,top=false){
 if(!k)return
 if(top)return drawSealTop(c,k,time,X,Y,heroes,txt)
 // Impresión del sello en arcilla, en la pared: la referencia.
 const px=X(k.ref),py=Y(k.ref)-215
 c.fillStyle='#caa07a';c.strokeStyle=ink;c.lineWidth=4
 c.fillRect(px-58,py-58,116,116);c.strokeRect(px-58,py-58,116,116)
 drawMark(c,px,py,36,0,'#5a3018')
 txt('EL SELLO',px,py+78,17,gold,'center','B',4)
 // Lámpara de barro junto a la ventana.
 const lx=X(k.dest),ly=Y(k.dest)
 c.fillStyle='#4a3478';c.fillRect(lx-24,ly-90,48,90);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(lx-24,ly-90,48,90)
 c.fillStyle=clay;c.beginPath();c.ellipse(lx,ly-98,26,10,0,0,7);c.fill();c.stroke()
 if(k.done){
  const f=1+.12*Math.sin(time*14)
  c.save();c.globalAlpha=.35;c.fillStyle=gold;c.beginPath();c.arc(lx+18,ly-120,60*f,0,7);c.fill();c.restore()
  c.fillStyle=gold;c.beginPath();c.ellipse(lx+18,ly-118,7,16*f,0,0,7);c.fill()
  c.fillStyle=cream;c.beginPath();c.ellipse(lx+18,ly-114,3,8*f,0,0,7);c.fill()
 }else if(heroes.some(a=>k.jars.some(j=>j.held===a.id)))txt('C · ACÁ',lx,ly-140,18,gold,'center','B',4)
 // Vasijas en el piso; las que se llevan y la lupa van por encima de los personajes.
 for(const j of k.jars)if(j.held==null)jar(c,X(j),Y(j),1.35,j.look>0?.12*Math.sin(time*6):0)
}
function drawSealTop(c,k,time,X,Y,heroes,txt){
 for(const j of k.jars){
  const h=j.held!=null&&heroes.find(a=>a.id===j.held)
  if(h)jar(c,X(h)+30*(h.dir||1),Y(h)-150,.9,0)
  if(j.look>0&&j.held==null){
   const bx=X(j),by=Y(j)-285
   c.fillStyle='#16132cee';c.strokeStyle=gold;c.lineWidth=4
   c.beginPath();c.moveTo(bx-10,by+60);c.lineTo(bx,by+80);c.lineTo(bx+10,by+60);c.fill()
   c.beginPath();c.arc(bx,by,62,0,7);c.fill();c.stroke()
   c.fillStyle='#e8c79a';c.beginPath();c.arc(bx,by,52,0,7);c.fill()
   drawMark(c,bx,by,34,j.kind,'#5a3018')
   txt('C · LLEVAR',bx,by+100,17,gold,'center','B',4)
  }
 }
}
