// Shushán. Landmarks are half-scale sheet coordinates, before mirroring.
// Belt, torso angle, left knee/ankle, right knee/ankle, tabard swing, scale.
const recoil=[368,138,.46,325,173,319,223,431,184,451,222,-.08]
const anchors={
 guardia:[
  [136,145,-.18,81,180,71,222,184,181,201,222,.08],
  recoil,
  [139,385,-.21,77,415,65,461,188,414,214,460,.15],
  [398,391,-.18,335,415,319,462,437,428,469,460,.03],
  [121,632,.02,86,678,66,725,167,682,202,721,.26],
  [375,637,.06,330,663,343,697,395,688,410,733,.09]
 ],
 reaccion:[
  [128,145,-.2,80,178,67,222,182,189,206,223,.05],
  recoil,
  [136,391,-.49,79,411,68,460,184,423,203,462,.21],
  [381,407,-.31,330,409,322,461,423,463,456,446,.08],
  [130,637,1,89,606,55,613,90,648,54,669,.21],
  [388,657,1.34,345,676,302,676,351,686,294,697,.15]
 ],
 vuelo:[
  [152,165,-.04,91,207,86,262,166,242,225,267,.27,1.33],
  [455,171,.59,408,146,374,202,470,237,448,254,.17,1.27],
  [156,487,.01,89,506,89,550,224,507,198,559,.13,1.42],
  [451,536,.12,407,531,381,546,489,535,518,552,.33,1.12]
 ]
}
const ink='#1b1027',dark='#291837',edge='#ffce61',shine='#fff2ad',copper='#ab572a'
const paths=new Map()
function shape(c,d,color,w=1.9){
 let p=paths.get(d)
 if(!p){p=new Path2D(d);paths.set(d,p)}
 c.fillStyle=color;c.fill(p)
 if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke(p)}
}
// Draw each section along its own bone, so the cloth follows bent knees.
function leg(c,hx,hy,kx,ky,ax,ay,s){
 function align(x,y,u,v){
  c.save();c.translate(x,y);c.rotate(Math.atan2(y-v,x-u)+Math.PI/2)
  c.scale(s,Math.hypot(u-x,v-y)/52)
 }
 align(kx,ky,ax,ay)
 shape(c,'M-16 1Q-13 -15 13 -5Q22 4 14 21L16 25L10 33L-10 32L-15 18Z','#4e3159')
 shape(c,'M-12 3L12 4L-6 11L7 11L-11 20Z','#93577a',0)
 shape(c,'M-15 20L1 22L16 14L12 47L15 53L-12 55L-12 39Z','#532834')
 shape(c,'M-12 27L-3 31L-6 49L-11 45Z','#ae5534',0)
 shape(c,'M-15 18L0 21L16 14L15 22L1 28L-14 25Z',edge)
 shape(c,'M-11 34L10 27L-9 39Z',copper,0)
 c.restore()
 align(hx,hy,kx,ky)
 shape(c,'M-20 2Q-30 24 -19 40L-20 45L-13 54Q-6 63 12 58L19 48L16 42Q23 21 20 -1Z',dark)
 shape(c,'M-18 9L10 15L-11 31L5 27L-17 43Q-23 22 -18 9','#65416e',0)
 shape(c,'M-14 45L2 38L-6 46L13 43L8 50L-10 55Z','#a16a93',0)
 c.restore()
}

export function dress(c,a,sheet,i,cx,cy,colors){
 const [x,y,angle,k,l,m,n,p,q,r,t,swing,s=1]=anchors[sheet][i]
 const [shadow,silk,stone]=colors
 const f=(...args)=>shape(c,...args)
 c.save()
 c.lineJoin='round'
 c.translate(-cx,-cy);c.scale(2,2)
 boots(c,sheet,i)
 leg(c,x+18*s,y+15*s,p,q,r,t,s)
 leg(c,x-16*s,y+16*s,k,l,m,n,s)
 c.translate(x,y);c.scale(s,s)
 c.save();c.rotate(angle)
 // Quilted cuirass, crossed lapels and bronze scales.
 f('M-29 -6Q-38 -29 -34 -38Q-24 -50 -9 -46Q9 -39 31 -46Q33 -30 24 -21L24 8L-23 7Z',shadow)
 f('M-29 -35L24 -38L17 -11L-22 -3Z',silk,0)
 for(let row=0;row<3;row++){
  c.save();c.translate(-20+row%2*4,-30+row*8)
  for(let j=0;j<4;j++){
   f('M-5 0H5V6L0 10L-5 6Z',row===0?edge:copper,1)
   f('M-4 1L2 2L-3 6Z',edge,0)
   c.translate(10,0)
  }
  c.restore()
 }
 f('M-28 -10L23 -41L28 -32L-20 0Z',shadow)
 f('M-26 -10L23 -40L24 -37L-22 -9Z',edge,0)
 c.restore()
 c.rotate(swing+angle*.72)
 // Split riding tunic and contrasting lining.
 f('M-25 -5L24 -5Q39 8 54 40Q34 50 21 53L6 29L-17 55Q-41 45 -55 25L-35 7Z',shadow)
 f('M-29 2L-8 7L-44 29L-50 23L-27 15L-38 15Z',silk,0)
 f('M14 6Q32 7 46 33L31 23L39 42L21 36Z',silk,0)
 f('M-55 25L-52 20L-16 46L-20 52Z',edge,1)
 f('M54 40L51 34L21 46L21 52Z',edge,1)
 c.save();c.rotate(swing-.08)
 f('M-12 1L13 2L18 56L1 68L-19 58Z',edge)
 f('M-9 4H10L14 54L1 63L-14 54Z',shadow,0)
 f('M-8 10H8L-10 46Z',silk,0)
 f('M0 27L10 41L0 55L-10 42Z',edge,1)
 f('M0 32L6 41L0 50L-6 41Z',stone,1)
 c.restore()
 f('M-29 -8Q0 -4 28 -9L26 4Q0 12 -28 5Z',dark)
 f('M-27 -6Q-6 -1 27 -7L27 -3Q4 2 -27 -3Z',edge,0)
 f('M0 -11L12 0L0 11L-12 0Z',edge)
 f('M0 -7L7 0L0 7L-7 0Z',stone,1)
 f('M-6 0L0 -6V0Z',shine,0)
 c.restore()
}

// Near arms belong in front of the cuirass. Trace their silhouette on the
// original pose, preserving the ink on the knuckles, cuffs and fingertips.
const raised='M397 108Q382 101 385 120L398 130L412 149Q434 162 442 143L445 123L422 131Z'
const arms={
 guardia:[
  'M101 88L116 85L154 112L170 101L167 130L142 134L104 115L98 101Z',
  raised,'M165 341L185 327L200 335L192 357L165 361Z',
  'M421 377L436 363L458 357L458 377L444 391L423 386Z',null,null
 ],
 reaccion:[null,raised,
  'M90 373L110 370L132 380L157 359L182 377L164 394L136 402L104 399Z',
  'M389 407L410 396L423 431L424 459L434 473L432 491L382 495L376 482L395 461L391 435Z',
  'M193 635L222 645L219 686L192 706L152 693L175 652Z',null],
 vuelo:[
  'M172 126L204 126L225 145L212 165L175 166L171 151Z',
  'M508 144L528 136L536 116L602 105L613 201L533 200L510 183Z',
  'M177 420L200 381L288 356L303 465L212 460L177 443Z M122 416L97 388L0 365L0 465L94 467L123 442Z',
  'M468 462L537 395L630 399L630 526L514 509L471 490Z M439 456L407 399L300 428L300 512L389 507L434 482Z']
}
export function foregroundArm(c,sheet,i,cx,cy){
 const d=arms[sheet][i]
 if(!d)return
 let clip=paths.get(d)
 if(!clip){clip=new Path2D(d);paths.set(d,clip)}
 const img=document.getElementById(sheet)
 c.save()
 c.translate(-cx,-cy);c.scale(2,2)
 c.clip(clip)
 c.drawImage(img,0,0,img.naturalWidth/2,img.naturalHeight/2)
 c.restore()
}

// The minister's long mantle is only visible after the player finds him.
// Let the hem lag behind a step without changing the collision footprint.
export function mantle(c,a,sheet,i,cx,cy,time){
 if(!a.haman||a.hp>=a.total||a.dead)return
 const [x,y,angle]=anchors[sheet][i]
 c.save()
 c.translate(2*x-cx,2*y-cy)
 c.scale(2,2)
 c.rotate(angle)
 const reach=a.walk?31:a.wind>0?19:0
 const hem=80+reach+5*Math.sin(time*4)
 const lift=reach*.7+3*Math.cos(time*4)
 const silk=new Path2D()
 silk.moveTo(-3,-46)
 silk.bezierCurveTo(47,-76,52,15,hem+16,53-lift)
 silk.quadraticCurveTo(hem-7,49-lift,hem-23,68-lift)
 silk.quadraticCurveTo(41,80,10,62)
 silk.closePath()
 c.fillStyle='#4b1d5e';c.fill(silk)
 c.lineWidth=5;c.strokeStyle=ink;c.stroke(silk)
 c.lineWidth=2;c.strokeStyle=edge;c.stroke(silk)
 c.clip(silk)
 c.scale(hem/80,(65-lift)/65)
 shape(c,'M13 -48Q30 9 86 46L65 46L26 -6L66 54L29 67Z','#8b2f6b',0)
 shape(c,'M26 -20Q53 29 89 47Q56 38 26 -20','#e35575',0)
 shape(c,'M40 50L56 48L51 62Z',edge,0)
 c.restore()
}

// Heel, sole height and toe pitch in the same coordinate system.
// The curled tip stays clear of the floor during the travelling step.
const feet={
 guardia:[
  [70,246,0,205,246,0],
  [318,246,0,450,246,0],
  [65,487,0,217,487,0],
  [318,486,0,470,486,0],
  [55,749,.55,203,748,-.49],
  [347,711,-.37,414,756,0]
 ],
 reaccion:[
  [68,246,0,209,246,0],
  [318,246,0,450,246,0],
  [70,487,0,205,487,0],
  [322,486,0,465,451,.8],
  [22,612,1.48,29,664,1.23],
  [272,677,1.34,271,686,1.4]
 ]
}
function boots(c,sheet,i){
 const pair=feet[sheet]?.[i]
 if(!pair)return
 for(const offset of [0,3]){
  c.save()
  c.translate(pair[offset],pair[offset+1])
  c.rotate(pair[offset+2])
  c.scale(offset?-.79:1,1)
  shape(c,'M-12 -26L10 -27L14 -9L13 0L-38 0Q-42 -11 -26 -14L-15 -19Z','#452034')
  shape(c,'M-12 -19Q-4 -14 10 -20L11 -13L-15 -10L-33 -7Z','#984333',0)
  shape(c,'M-37 -6L-36 -11L-15 -15L-23 -7Z',edge,1)
  shape(c,'M-14 -26L10 -29L11 -23L-13 -20Z',edge,1.3)
  shape(c,'M-36 -4H11L-31 -2Z',copper,0)
  c.restore()
 }
}
