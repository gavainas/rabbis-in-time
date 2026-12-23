// Jerusalén · El reloj del barrio (DESAFIOS-TEMATICOS.md)
// Tres ruedas dentadas en la pared del taller. Girar una rueda también gira la
// siguiente. Hay que dejar las tres agujas arriba. La palanca reinicia el
// mecanismo a su posición inicial. Dibujo provisorio por código.
const ink='#0b0e29',gold='#ffcc49',cream='#fff5df',brass='#c9963a',dark='#6b4a1c'
function gear(c,x,y,r,angle,teeth,lit){
 c.save();c.translate(x,y);c.rotate(angle)
 c.fillStyle=lit?gold:brass;c.strokeStyle=ink;c.lineWidth=3
 c.beginPath()
 for(let i=0;i<teeth*2;i++){const a=i*Math.PI/teeth,rr=i%2?r:r+10;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}
 c.closePath();c.fill();c.stroke()
 c.fillStyle=dark;c.beginPath();c.arc(0,0,r*.55,0,7);c.fill();c.stroke()
 // Aguja: la punta marca la posición.
 c.fillStyle=cream;c.beginPath();c.moveTo(-6,0);c.lineTo(0,-r*.95);c.lineTo(6,0);c.closePath();c.fill();c.stroke()
 c.fillStyle=ink;c.beginPath();c.arc(0,0,6,0,7);c.fill()
 c.restore()
}
export function drawClock(c,k,time,X,Y,txt,near){
 if(!k)return
 const radius=[46,38,46]
 // Marco del mecanismo.
 const x0=X(k.gears[0])-70,x1=X(k.gears[2])+70,top=170
 c.fillStyle='#2a2140dd';c.strokeStyle=ink;c.lineWidth=4
 c.fillRect(x0,top,x1-x0,150);c.strokeRect(x0,top,x1-x0,150)
 for(const [i,g] of k.gears.entries()){
  const x=X(g),y=top+75
  // Marca de destino: arriba de cada rueda.
  c.fillStyle=k.done?gold:'#ffdb6988';c.beginPath();c.moveTo(x-8,top+6);c.lineTo(x,top+18);c.lineTo(x+8,top+6);c.fill()
  gear(c,x,y,radius[i],g.shown*Math.PI/2,i===1?9:11,k.done)
  // Flecha que muestra que esta rueda arrastra a la siguiente.
  if(i<2&&!k.done){c.strokeStyle='#ffdb69aa';c.lineWidth=3;c.beginPath();c.moveTo(x+radius[i]+14,y+52);c.lineTo(X(k.gears[i+1])-radius[i+1]-14,y+52);c.stroke()
   const ax=X(k.gears[i+1])-radius[i+1]-14;c.beginPath();c.moveTo(ax-8,y+46);c.lineTo(ax,y+52);c.lineTo(ax-8,y+58);c.stroke()}
  if(near===i&&!k.done)txt('C · GIRAR',x,top+170,17,gold,'center','B',4)
 }
 // Palanca para reiniciar.
 const lx=X(k.lever),ly=Y(k.lever)
 c.fillStyle='#4a3478';c.fillRect(lx-18,ly-70,36,70);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(lx-18,ly-70,36,70)
 const tilt=k.pull>0?.7:-.5
 c.save();c.translate(lx,ly-60);c.rotate(tilt);c.fillStyle=brass;c.fillRect(-4,-56,8,56);c.strokeRect(-4,-56,8,56)
 c.fillStyle='#d94a3a';c.beginPath();c.arc(0,-58,10,0,7);c.fill();c.stroke();c.restore()
 if(near==='lever'&&!k.done)txt('C · REINICIAR',lx,ly-140,16,gold,'center','B',4)
 if(k.done){c.save();c.globalAlpha=.35+.15*Math.sin(time*6);c.fillStyle=gold;c.fillRect(x0,top,x1-x0,150);c.restore()}
}
