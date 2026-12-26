import {dress,foregroundArm} from './vestuario.js'
// ART-02. Eye anchors in source pixels, independent of the ground anchors.
// A round's mask belongs to the whole group, never to the hidden leader.
const eyes={
 guardia:[[202,130,0],[846,100,.7],[184,618,.02],[736,620,.04],[232,1098,0],[728,1096,0]],
 reaccion:[[188,132,.05],[846,100,.7],[166,664,-.26],[678,658,.04],[365,1163,.57],[921,1285,.94]],
 vuelo:[[283,122,.22],[1016,158,.38],[307,747,0],[949,803,0]]
}
const colors=[
 ['#492155','#9f3972','#28dfcc'], // patrol
 ['#17365a','#127688','#70f4f1'], // ibex
 ['#581438','#ce3046','#ff9242'], // falcon
 ['#392266','#7f48b8','#d6a1ff'], // sun
 ['#371338','#88143b','#f44548']  // revealed minister
]
const ink='#1c1126',gold='#ffc547',light='#fff0a0',bronze='#b75b29'
const shapes=new Map()
function path(s){
 if(!shapes.has(s))shapes.set(s,new Path2D(s))
 return shapes.get(s)
}
export function drawMask(c,a,sheet,i,cx,cy){
 if(!a.persian)return
 const [x,y,angle]=eyes[sheet][i]
 const kind=a.haman&&a.hp<a.total?4:a.courtMask||(a.double?1:0)
 const [dark,mid,gem]=colors[kind]
 dress(c,a,sheet,i,cx,cy,colors[kind])
 foregroundArm(c,sheet,i,cx,cy)
 function paint(d,color,border=ink,w=1.9){
  const p=path(d)
  c.fillStyle=color;c.fill(p)
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke(p)}
 }
 c.save()
 if(sheet==='reaccion'&&i===5){
  c.translate(899-cx,1302-cy)
  paint('M-21 -25Q22 -53 62 -4L52 52L-9 64L-41 11Z',dark)
  paint('M-28 8L6 45L46 33L42 44L1 55Z',gold)
  c.translate(cx-899,cy-1302)
 }
 c.translate(x-cx,y-cy)
 c.rotate(angle)
 c.lineJoin='round'
 if(sheet==='vuelo'&&i>=1){
  // Foreshortened face in the two close-ups and the airborne turn.
  const k=[0,2.7,2.7,4.8][i]
  c.scale(k,k)
  if(i===1){
   paint('M-16 -17Q17 -58 36 -28L49 21L17 13Z',dark)
   paint('M9 -27Q37 -37 42 14L36 10Q32 -23 9 -27Z',gold)
  }
  paint('M-30 9L-23 -18Q-3 -46 20 -23L32 13L20 5L0 -13L-20 4Z',dark)
  paint('M-25 -1L-19 -18L1 -29L19 -19L27 4L18 -11L0 -22L-18 -12Z',mid,null)
  paint('M-21 -3Q-21 -30 0 -30Q21 -30 21 -3L23 18L13 13L0 22L-13 13L-23 18Z',dark)
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   paint('M0 -10L19 -18L22 -5L16 9L6 12L0 20Z',gold)
   paint('M2 1L18 -5L12 4L5 5Z',ink)
   paint('M6 2L14 -1L10 3Z',gem,null)
   c.restore()
  }
  paint('M0 -27L7 -16L0 -8L-7 -16Z',gem,gold,2)
  c.restore();return
 }
 if(sheet==='vuelo')c.scale(3,3)
 else c.scale(2,2)
 // Layered fabric and gilt edging wrap around the shoulders.
 paint('M-8 -10Q-17 -38 14 -34Q35 -35 49 -15L74 14Q47 12 35 38L12 24Z',dark)
 paint('M12 -31Q33 -33 42 -17L62 9Q42 13 34 29L21 14Z',mid,null)
 paint('M32 -23L68 10Q46 14 35 36L31 32Q39 15 59 8Z',gold,ink,1.3)
 paint('M26 -16L49 6L32 19L42 5Z',dark,null)
 paint('M-8 -6L-14 -29L6 -32L25 -31L35 -17L25 -5Z',mid)
 paint('M-9 -6L-11 -15Q6 -22 30 -16L28 -7Q9 -12 -9 -6Z',gold)
 paint('M-9 -13L9 -17L-7 -10Z',light,null)
 if(kind===0)paint('M-13 -29Q4 -40 23 -30L5 -24Z',gold)
 if(kind===4){
  paint('M-8 -15L-11 -32L-2 -25L6 -38L16 -25L29 -34L27 -16Z',gold)
  paint('M-5 -2L6 -8L19 -3L17 13L7 20L-4 14L-8 7Z','#de8248')
  paint('M-4 12L3 13L14 7L18 -4L22 14L9 32L0 27Z',ink)
  paint('M0 18L9 17L16 13L9 24Z','#63324b',null)
  paint('M-6 -3L9 -6L3 3L-3 3Z',ink)
  paint('M-4 0L4 -2L0 2Z',light,null)
 }else{
  if(kind===1)paint('M12 -13Q-7 -34 23 -36Q51 -34 37 -14L29 -12Q38 -28 22 -28Q12 -27 21 -16Z',gold)
  if(kind===2)paint('M8 -10L43 -34L38 -22L52 -23L28 -6Z',gold)
  if(kind===3)paint('M-7 -16L-13 -30L0 -25L5 -38L15 -27L31 -37L30 -23L47 -24L30 -10Z',gold)
  paint('M-8 -7L10 -11L26 -5L20 13L4 26L-4 21L-4 10L-10 7Z',bronze)
  paint('M-7 -6L10 -8L5 5L2 20L-3 15L-3 8L-8 6Z',light,null)
  paint('M-6 -4L4 -3L21 -7L12 5L4 7L-5 3Z',ink)
  paint('M-3 -1L11 -2L4 3Z',gem,null)
  paint('M6 9L21 1L15 13L5 20Z',gold,ink,1)
  if(kind===2)paint('M-6 3L4 6L-11 18Z',gold)
  paint('M18 -8L30 -2L23 13L15 8Z',dark)
  paint('M20 -5L27 -2L22 6Z',gem,null)
 }
 paint('M5 -25L13 -16L5 -7L-2 -15Z',gem,ink,1.5)
 paint('M5 -22L5 -14L1 -16Z',light,null)
 c.restore()
}

// The same three enamel colours scatter once, on the first successful hit.
export function drawShards(c,dir,elapsed,round){
 if(elapsed<0||elapsed>=.42)return
 const u=elapsed/.42
 c.save()
 c.globalAlpha*=1-u*u
 c.scale(dir,1)
 for(let i=0;i<7;i++){
  const angle=i*2.4
  c.save()
  c.translate(20+Math.cos(angle)*u*78,-159+Math.sin(angle)*u*54-140*u+210*u*u)
  c.rotate(angle+u*(i%2?6:-7))
  c.fillStyle=i%2?gold:colors[round][2]
  c.strokeStyle=ink;c.lineWidth=1.6
  const p=path('M-5 -6L7 -3L-2 9Z')
  c.fill(p);c.stroke(p)
  c.restore()
 }
 c.restore()
}
