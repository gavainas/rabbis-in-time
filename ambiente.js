// Luz de escenario. No consume el generador de azar de la simulación.
const {sin,cos,PI}=Math
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function luz(c,x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,0,0,0,1)
 g.addColorStop(0,color);g.addColorStop(1,'#ffbf5000')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
export function aire(c,z,time){
 const t=reduce.matches?0:time
 c.save()
 c.globalCompositeOperation='screen'
 if(z===3){
  luz(c,640,276,230,160,'#ffeb9d65')
  for(let j=-4;j<=4;j++){
   const x=640+j*90
   c.fillStyle='#fff2b415';c.beginPath();c.moveTo(640,260)
   c.lineTo(x+30*sin(t+j),451);c.lineTo(x+50,451);c.fill()
  }
 }else if(z>=4&&z<=6){
  for(const x of [181,1089])luz(c,x,520,90,182,'#fd9b303b')
 }else if(z>=7&&z<=9){
  for(const x of [505,775])luz(c,x,261,120,155,'#ffbd3c35')
 }else if(z>=10&&z<=12){
  // Papeles que caen desde la grada, detrás de los personajes.
  for(let i=0;i<55;i++){
   const y=(i*187+t*(27+i%7*4))%460
   c.fillStyle=i%3?'#ffba5dcb':'#ff797799'
   c.save();c.translate((i*313)%1280+40*sin(y*.03+i),y)
   c.rotate(y*.037+i);c.fillRect(-4,-2,8,4*cos(i+t*4));c.restore()
  }
 }else if(z>=13&&z<=15){
  const step=Math.floor(t)+Math.min(1,(t%1)*6)
  for(let i=0;i<36;i++){
   const a=i*2.39+step*.013
   const x=640+cos(a)*(250+i*11),y=182+sin(a)*(130+i*4)
   c.fillStyle=i%5?'#fff0bfa6':'#ffffda'
   c.fillRect(x,y,2+i%3,2+i%3)
  }
 }else if(z>=16&&z<=18){
  for(const x of [105,466,840,1100])luz(c,x,540,55,205,'#ffa67047')
  c.strokeStyle='#cbebff77';c.lineWidth=1.3;c.beginPath()
  for(let i=0;i<124;i++){
   const y=(i*121+t*(437+i%11*21))%742
   const x=(i*491)%1440-y*.19
   c.moveTo(x,y);c.lineTo(x-3,y+15)
  }
  c.stroke()
  for(let i=0;i<22;i++){
   const u=(t*1.39+i*.37)%1
   c.globalAlpha=.76*(1-u)
   c.beginPath();c.ellipse(i*347%1280,455+i*41%183,19*u,4*u,0,0,PI*2);c.stroke()
  }
 }else if(z>=19){
  c.globalCompositeOperation='source-over'
  for(const dir of [-1,1]){
   c.save();if(dir<0){c.translate(1280,0);c.scale(-1,1)}
   const y=220+dir*55+30*sin(t*1.8)
   c.beginPath();c.moveTo(-30,84);c.bezierCurveTo(100,288,212,y-168,174,y)
   c.bezierCurveTo(129,y+127,46,y-139,236,y-40);c.quadraticCurveTo(303,y,335,y+88)
   c.lineWidth=12;c.strokeStyle='#df83fc';c.stroke()
   c.lineWidth=9;c.strokeStyle='#23122d';c.stroke()
   c.lineWidth=2;c.setLineDash([17,94]);c.lineDashOffset=-t*100;c.strokeStyle='#9a72d7';c.stroke()
   c.restore()
  }
 }
 c.restore()
}
export function reflejo(c,b,x,y,draw){
 c.save()
 c.beginPath();c.rect(x-185,y,370,Math.min(113,668-y));c.clip()
 c.translate(x,y+2+b.y*28)
 c.transform(1,0,.08,-.39,0,0)
 c.globalAlpha=.28
 draw()
 c.restore()
}
