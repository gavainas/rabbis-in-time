import {mantle} from './vestuario.js'
import {drawMask} from './mascaras.js'
import {drawMotion,drawReaction,tails} from './movimiento.js'
import {drawCombo} from './combo.js'
// Each cell has its own ground anchor. Keep the rear boot planted during punches.
const guard = [
 [0,0,626,409,312,395],[627,0,627,409,938,395],
 [0,418,626,404,312,814],[627,418,627,404,938,814],
 [0,836,626,418,312,1233],[627,836,627,418,938,1233]
]
export function createBorem(c){
 const punches=document.getElementById('golpe')
 function draw(a,t){
  if(!punches?.naturalWidth)return false
  if(drawMotion(c,a,t))return true
  if(a.atk&&!a.stun&&!a.grip&&a.kind!==3)return drawCombo(c,a,t,()=>tails(c,t,a.lift||0))
  const frame=a.stun?5:a.grip||a.atk?2:0
  const [x,y,w,h,cx,cy]=guard[frame]
  c.save()
  c.scale(a.dir,1)
  if(!a.stun&&!a.grip&&!a.atk&&!a.walk&&!a.y)c.scale(1,1+.009*Math.sin(4*t))
  tails(c,t,a.lift||0)
  // Retain the waist seam, rear trouser leg and boot of each drawing.
  c.clip(new Path2D('M-240 -275H240V30H-240V-28L-101 -28L-78 -54L-40 -84L-29 -96H-240Z'))
  c.scale(.55,.55)
  if(a.stun)c.rotate(-.12)
  c.drawImage(punches,x,y,w,h,x-cx,y-cy,w,h)
  c.restore()
  return true
 }
 return draw
}

const patrol=[
 [0,0,510,508,260,494],[512,0,512,508,752,494],
 [0,525,510,483,262,977],[512,525,512,483,778,977],
 [0,1024,510,512,253,1510],[512,1024,512,512,758,1515]
]
const uniforms=new Map()
function uniform(img,actor){
 const hue=actor.uniform|| (actor.antiochus?320:actor.judea?115:220)
 if(!uniforms.has(hue)){
  const sheet=document.createElement('canvas')
  sheet.width=img.naturalWidth;sheet.height=img.naturalHeight
  const ctx=sheet.getContext('2d')
  ctx.filter='hue-rotate('+hue+'deg)'
  ctx.drawImage(img,0,0)
  uniforms.set(hue,sheet)
 }
 return uniforms.get(hue)
}
export function drawGuard(c,a,t){
 const img=document.getElementById('guardia')
 if(!img?.naturalWidth)return false
 if(drawReaction(c,a,t))return true
 const frame=a.wind>0?2:a.atk>.1?3:a.walk?4+Math.floor(t*9)%2:0
 const [x,y,w,h,cx,cy]=patrol[frame]
 c.save()
 c.scale(-a.dir*.44,.44)
 mantle(c,a,'guardia',frame,cx,cy,t)

 c.drawImage(a.judea||a.uniform?uniform(img,a):img,x,y,w,h,x-cx,y-cy,w,h)
 drawMask(c,a,'guardia',frame,cx,cy)
 c.restore()
 return true
}

const flightFrames=[[0,0,605,618],[640,0,621,618],[0,631,586,616],[592,631,669,616]]
export function drawFlight(c,b,view){
 const img=document.getElementById('vuelo')
 if(!img?.naturalWidth)return
 const p=b.caught?0:1-b.fly/.68
 const frame=p<.12?0:p<.36?1:p<.64?2:3
 const [x,y,w,h]=flightFrames[frame]
 // Move from the launch lane to the lens, then drop below the bottom edge.
 const approach=1-(1-p)**2
 const cx=640+(b.x*74-view)*(1-approach)
 const cy=426+b.z*31*(1-approach)-155*Math.sin(Math.PI*p)+860*p**9
 const scale=(.345+1.55*p**2.65)*(frame===3?.91:1)
 c.save()
 c.translate(cx,cy)
 c.scale(-b.dir*scale,scale)
 c.rotate(-.15*Math.sin(p*Math.PI*2))
 c.drawImage(img,x,y,w,h,-w/2,-h/2,w,h)
 drawMask(c,b,'vuelo',frame,x+w/2,y+h/2)
 c.restore()
}
