import {drawMotion,tails} from './movimiento.js'
import {drawCombo} from './combo.js'
// Atlas coordinates and floor anchors in the original illustrations.
const frames=[
 [0,0,650,419,318,412],[660,0,594,419,963,411],
 [0,420,650,415,285,816],[660,420,594,415,903,830],
 [0,836,650,418,337,1244],[660,836,594,418,939,1249]
]
export function shlomi(c,a,t){
 const img=document.getElementById('shlomi')
 if(!img.naturalWidth)return false
 if(drawMotion(c,a,t))return true
 const cloth=()=>tails(c,t,a.lift||0,true)
 if(a.atk&&!a.stun&&!a.grip&&a.kind!==3)return drawCombo(c,a,t,cloth)
 let i=0
 if(a.stun)i=1
 else if(a.grip||a.atk)i=1
 const [x,y,w,h,cx,cy]=frames[i]
 c.save()
 c.scale(a.dir,1)
 if(!i){
  cloth()
  c.clip(new Path2D('M-240 -275H240V30H-240V-26L-103 -26L-78 -55L-36 -83L-23 -103H-240Z'))
 }
 c.scale(.525,.525)
 c.rotate(a.stun?-.39*a.stun:0)
 c.scale(1,1+.009*Math.sin(5*t))
 c.drawImage(img,x,y,w,h,x-cx,y-cy,w,h)
 c.restore()
 return true
}
export function royal(c,i,x,y,h){
 const img=document.getElementById('rey')
 if(!img.naturalWidth)return
 const [sx,sy,w,dh]=[[90,1,500,579],[685,3,593,585],[12,600,630,565],[762,640,446,526]][i]
 c.drawImage(img,sx,sy,w,dh,x-w*h/dh/2,y-h,w*h/dh,h)
}
