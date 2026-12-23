// Purim · ¿A quién le entregás el mensaje? (DESAFIOS-TEMATICOS.md)
// Dibujo provisorio por código: farol, tres mensajeros enmascarados iguales y la
// pared donde la luz del farol revela la sombra del único mensajero real.
const ink='#0b0e29',gold='#ffcc49',cream='#fff5df'
export function drawCourier(c,k,time,X,Y,txt){
 if(!k)return
 const lampX=X(k.lamp),lampY=Y(k.lamp)
 // La luz barre la pared de izquierda a derecha mientras el farol está prendido.
 if(k.light>0)drawSweep(c,time,k.figures.filter(f=>!f.gone&&f.real).map(f=>X(f)+(X(f)-lampX)*.12),true)
 // Farol.
 c.fillStyle='#3a2a52';c.fillRect(lampX-5,lampY-230,10,230)
 c.fillStyle=k.light>0?gold:'#8a6a3a';c.fillRect(lampX-20,lampY-275,40,48)
 c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(lampX-20,lampY-275,40,48)
 if(k.light>0){c.save();c.globalAlpha=.35+.1*Math.sin(time*9);c.fillStyle=gold;c.beginPath();c.arc(lampX,lampY-251,46,0,7);c.fill();c.restore()}
 if(!k.lit&&!k.done)txt('C · FAROL',lampX,lampY-300,20,gold,'center','B',4)
 // Mensajeros: los tres se ven iguales; solo la sombra en la pared los distingue.
 for(const f of k.figures){
  if(f.gone&&f.fade<=0)continue
  const x=X(f),y=Y(f),bob=2*Math.sin(time*3+f.x)
  c.save();c.translate(x,y);c.scale(1.45,1.45);c.translate(-x,-y)
  if(f.gone){c.globalAlpha=f.fade/.8;c.translate(0,-40*(1-f.fade/.8))}
  c.fillStyle='#00000044';c.beginPath();c.ellipse(x,y,36,8,0,0,7);c.fill()
  c.fillStyle='#2b1d4a';c.beginPath();c.moveTo(x-36,y);c.quadraticCurveTo(x-30,y-120,x,y-140+bob);c.quadraticCurveTo(x+30,y-120,x+36,y);c.fill()
  c.strokeStyle=ink;c.lineWidth=3;c.stroke()
  c.fillStyle='#4a3478';c.beginPath();c.ellipse(x,y-150+bob,22,25,0,0,7);c.fill();c.stroke()
  c.fillStyle=cream;c.beginPath();c.ellipse(x,y-148+bob,15,10,0,0,7);c.fill()
  c.fillStyle=ink;c.fillRect(x-9,y-151+bob,6,3);c.fillRect(x+3,y-151+bob,6,3)
  c.fillStyle=cream;c.fillRect(x+18,y-95,20,14);c.strokeRect(x+18,y-95,20,14)
  if(f.gone){c.fillStyle=gold;for(let i=0;i<8;i++)c.fillRect(x-30+i*9,y-60-30*Math.sin(i+time*8),5,5)}
  c.restore()
 }
}

// La luz barre la pared de izquierda a derecha. Solo los puntos dados (en píxeles)
// proyectan sombra; con carta, la sombra lleva la carta en la mano.
export function drawSweep(c,time,casters,letter=false){
 const u=(time*.45)%1,lx=80+u*1120
 const glow=c.createRadialGradient(lx,330,10,lx,330,150)
 glow.addColorStop(0,'#ffe9a0aa');glow.addColorStop(1,'#ffe9a000')
 c.fillStyle=glow;c.fillRect(lx-150,180,300,300)
 for(const fx of casters){
  if(Math.abs(fx-lx)>150)continue
  c.save();c.globalAlpha=.7*(1-Math.abs(fx-lx)/150)
  c.translate(fx,420);c.scale(1.45,1.45);c.translate(-fx,-420)
  c.fillStyle=ink
  c.beginPath();c.moveTo(fx-30,420);c.quadraticCurveTo(fx-26,330,fx,318);c.quadraticCurveTo(fx+26,330,fx+30,420);c.fill()
  c.beginPath();c.ellipse(fx,302,17,19,0,0,7);c.fill()
  // La forma, no el color, distingue la sombra: la carta o la corona alta de Hamán.
  if(letter)c.fillRect(fx+22,352,22,15)
  else{c.beginPath();c.moveTo(fx-16,290);c.lineTo(fx-10,262);c.lineTo(fx,280);c.lineTo(fx+10,262);c.lineTo(fx+16,290);c.fill()}
  c.restore()
 }
}
