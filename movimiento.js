import {mantle} from './vestuario.js'
import {drawMask} from './mascaras.js'
// The horizontal anchor follows the pelvis. Vertical anchors include the space
// under tucked feet so the head follows the same arc throughout the jump.
const sets=[
 {name:'carrera',scale:.595,rows:[0,360,719,1087,1448],
  hips:[295,812,305,809,300,794,277,799],
  floors:[355,355,711,715,1064,1084,1423,1442]},
 {name:'agil',scale:.605,rows:[0,360,720,1084,1448],
  hips:[285,830,286,824,288,818,299,829],
  floors:[346,347,711,706,1061,1076,1416,1436]}
]
// The long stride and passing position come from the original sheets.
const strides=[
 [[0,0,626,415,319,405],[627,0,627,415,937,408]],
 [[0,836,650,418,337,1244],[660,836,594,418,939,1249]]
]
const cycle=[0,1,3,2,-1,-2]
// Same crouch and similar length as the landing (landed > t + .085 ≈ 105 ms).
// Short taps under brakeAfter seconds of running go straight to guard.
const brakeTime=.1,brakeAfter=.18
export function updateMotion(a,d,dx,dz){
 const distance=Math.hypot(dx,dz)
 const air=a.y>0||a.vy>0
 const moving=distance>.0001&&!a.stun&&!a.atk&&!a.grip
 const wasRunning=a.running
 a.running=moving&&!air
 if(a.running)a.gait=((a.gait??0)+distance/(a.roll>0?4.1:2.35))%1
 else if(!air)a.gait=0
 // EG-03: stopping after a real run plants both boots in the landing crouch
 // for a moment instead of jumping from full stride to guard in one frame.
 const ranFor=a.runFor||0
 a.runFor=a.running?ranFor+d:0
 a.brake=Math.max(0,(a.brake||0)-d)
 if(wasRunning&&!a.running&&ranFor>=brakeAfter)a.brake=brakeTime
 if(a.running||air||a.stun||a.atk||a.grip)a.brake=0
 // The lining catches up after a change of pace, including a landing.
 // While braking it keeps trailing, so it settles after the torso has stopped.
 const lift=air?Math.min(1.35,.65-a.vy*.09):moving?1:a.brake>0?.9:a.atk?.63:0
 // A damped spring lets the hem swing past rest when the player stops.
 a.lift??=0
 a.flutter??=0
 const steps=Math.ceil(d*120)
 for(let j=0;j<steps;j++){
  const dt=d/steps
  a.flutter+=((lift-a.lift)*193-17*a.flutter)*dt
  a.lift+=a.flutter*dt
 }
}
export function drawMotion(c,a,t){
 if(a.stun||a.grip||a.atk)return false
 const set=sets[a.i]
 const phase=a.gait||0
 let frame,bob=0
 if(a.vy>8.25){
  frame=4
  bob=a.y*75
 }
 else if(a.y>0||a.vy>0){
  frame=a.vy>7.3?1:a.vy>5.6?5:a.vy>3.2?3:a.vy> -3.6?6:7
  // Offset the hip while the boots extend, keeping the head on its arc.
  if(a.vy>7.3)bob=12*(a.vy-7.3)
  if(a.vy< -7.2)bob=3*(a.vy+7.2)
 }else if(a.landed>t+.085||a.brake>0){
  frame=4
 }else if(a.running||a.roll>0){
  frame=cycle[Math.floor(phase*cycle.length)]
  bob=-7*Math.sin(Math.PI*2*phase)**2
 }else return false
 c.save()
 c.scale(a.dir,1)
 c.translate(0,bob)
 if(frame<0){
  const [x,y,w,h,hx,hy]=strides[a.i][-frame-1]
  const scale=a.i?.52:.515
  c.scale(scale,scale)
  c.drawImage(document.getElementById(a.i?'shlomi':'paso'),x,y,w,h,x-hx,y-hy,w,h)
 }else{
  const row=frame>>1,x=(frame%2)*543,y=set.rows[row],h=set.rows[row+1]-y
  c.scale(set.scale,set.scale)
  c.drawImage(document.getElementById(set.name),x,y,543,h,x-set.hips[frame],y-set.floors[frame],543,h)
 }
 c.restore()
 return true
}

const reactions=[
 [0,0,512,512,264,495],[512,0,512,512,752,495],
 [0,512,512,512,265,978],[512,512,512,512,767,980],
 [0,1024,494,512,257,1403],[504,1024,520,512,752,1440]
]
export function drawReaction(c,a,t){
 if(!a.dead&&!a.stun)return false
 const knocked=a.dead>0
 const elapsed=knocked?.76-a.dead:(a.hitDuration||.32)-a.stun
 let frame
 if(knocked)frame=elapsed<.075?1:elapsed<.41||a.y>.05?4:5
 else if(a.stun<.065)frame=0
 else if(elapsed<.055)frame=0
 else if(a.stun>.36||a.hp<24&&a.stun<.2)frame=a.y>.1?1:3
 else frame=a.bodyBlow?2:1
 const [x,y,w,h,cx,cy]=reactions[frame]
 const size=frame===5?.56:frame===4?.505:.44
 c.save()
 c.scale(-a.dir*size,size)
 if(frame===4)c.rotate((elapsed-.22)*.84)
 if(knocked)c.globalAlpha*=Math.min(1,a.dead/.14)
 mantle(c,a,'reaccion',frame,cx,cy,t)
 c.drawImage(document.getElementById('reaccion'),x,y,w,h,x-cx,y-cy,w,h)
 drawMask(c,a,'reaccion',frame,cx,cy)
 c.restore()
 return true
}

// Cloth is anchored at the waist. Each successive section follows the
// preceding one with a delay, so turns and sudden stops travel to the hem.
export function tails(c,t,force,teal=false){
 const phase=t*5+(teal?1.4:0)
 const y=(lag)=>Math.sin(phase-lag)*8+Math.sin(phase*1.7-lag)*3-force*(10+lag*6)
 const mid=y(1),end=y(2),tip=y(3)
 c.save()
 c.translate(-6,-94)
 c.lineJoin='round'
 const fill=(color,shape,outline=false)=>{
  let p=new Path2D(shape)
  c.fillStyle=color;c.fill(p)
  if(outline){c.lineWidth=2.3;c.strokeStyle='#180e21';c.stroke(p)}
 }
 fill('#28182d',`M0 -5 Q-37 ${15+mid} -78 ${14+end} T-152 ${55+tip}
 Q-122 ${45+tip} -106 ${70+tip} Q-74 ${28+mid} -49 42 L-12 14Z`,true)
 fill(teal?'#007d86':'#b30938',`M-6 0 Q-84 ${51+end} -113 ${63+tip} L-139 ${51+tip} Q-108 ${37+end} -94 ${40+end}Z`)
 fill('#25172b',`M2 -14 C-48 ${8+mid} -121 ${-29+end} -169 ${26+tip}
 Q-137 ${9+tip} -116 ${26+end} L-158 ${68+tip}
 C-107 ${31+tip} -79 ${68+end} -21 14Z`,true)
 fill(teal?'#00bfc0':'#ee113f',`M-15 1 C-71 ${31+mid} -123 ${12+end} -153 ${63+tip}
 Q-112 ${32+tip} -77 ${43+end}Z`)
 fill(teal?'#56ffe7':'#ff5950',`M-153 ${63+tip} Q-126 ${25+end} -88 ${27+end} Q-126 ${32+end} -153 ${63+tip}`)
 fill('#ffbf67',`M-165 ${23+tip} C-120 ${-23+end} -75 ${8+mid} -35 -6 Q-119 ${-6+end} -165 ${23+tip}`)
 c.restore()
}

