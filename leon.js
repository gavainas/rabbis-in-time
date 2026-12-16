// Vector artwork in local coordinates, with the pelvis as the pose pivot.
const ink='#180f24',coat='#272237',light='#51425a',red='#d6103c',gold='#ffb31f',ivory='#fff1cb'
const {sin,cos,PI}=Math
export function illustrate(c){
 c.lineJoin=c.lineCap='round'
 function path(d,f,w=2.6,col=ink){
  let p=new Path2D(d)
  c.fillStyle=f;c.fill(p)
  if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke(p)}
 }
 function local(x,y,a,draw){c.save();c.translate(x,y);c.rotate(a);draw();c.restore()}
 function oval(x,y,r,h,f){c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fillStyle=f;c.fill()}
 function bar(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function band(y,h,...colors){
  let g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
  bar(0,y,1280,h,g)
 }
 const quay=document.getElementById('nilo')
 const shore=document.getElementById('orilla')
 let camera=0
 function foreground(){
  if(!shore?.naturalWidth)return
  const half=shore.naturalWidth/2,h=shore.naturalHeight
  c.drawImage(shore,0,0,half,h,-87-camera*1.7,530,262,172)
  c.drawImage(shore,half,0,half,h,1094-camera*1.7,536,280,184)
 }
 function nile(t,heroX,dt){
  camera+=(heroX*6-camera)*(1-Math.exp(-6*dt))
  if(quay?.naturalWidth){
   // Keep the sun, river and distant bank in a single coordinate system.
   c.save()
   c.translate(-16-camera*.30,-10)
   c.scale(1.025,1.025)
   c.drawImage(quay,0,0,1280,720)
   const solarX=913
   for(let j=0;j<21;j++){
    const y=293+j*3, phase=t*2.5+j*1.71
    const x=solarX+sin(phase)*(.5+j*.42)
    const radius=5+.65*j+4*cos(phase*1.65)
    oval(x,y,radius,.9,'#ffffbdce')
    oval(x+sin(j*6)*radius*1.5,y+1,radius*.63,.7,'#ffb943b8')
   }
   // Broken highlights confined to the open water and the sunset reflection.
   for(let i=0;i<126;i++){
    const sun=i%3===0
    const x=(sun?solarX+41*sin(i*7):278+i*137%873)+sin(t*1.4+i)*6
    const y=sun?296+i*23%60:325+i*13%31
    const gleam=(.5+.5*cos(t*3+i*1.37))**4
    oval(x,y,gleam*(sun?15:8),gleam*1.15,sun?'#fff9c8':'#bcffffbf')
   }
   for(let j=0;j<8;j++){
    const u=(t*21+148*j)%1750
    const x=1460-u,y=104+sin(u*.009)*18+cos(j*4)*18
    const flap=sin(t*5+j)*3.4
    local(x,y,0,()=>path('M-7 '+flap+'Q-2 -1 0 1Q2 -2 7 '+(flap-1)+'L0 3Z','#743454',0))
   }
   c.restore()
   // The floor tracks the fighters. Split at the dark seam below the quay.
   const edge=quay.naturalHeight*414/720
   c.drawImage(quay,0,edge,quay.naturalWidth,quay.naturalHeight-edge,-48-camera,414,1376,329)
   return camera
  }
  band(0,300,'#71488b','#ff8174','#ffc276','#fcdc98')
  oval(859,178,62,62,'#fff3bf')
  for(let i=0;i<36;i++)oval((i*173+t*3)%1490-110,85+i*57%143,35+i*17%80,2+i%4,'#ffdf995c')
  for(let [x,h] of [[75,111],[460,105],[652,189],[1075,132]]){
   local(x,285,0,()=>{c.scale(h/150,h/150)
    path('M-185 0L0 -150 192 0Z','#aa5865',0)
    path('M0 -150L-38 0H192Z','#ed9559',0)
    for(let j=1;j<19;j++)bar(-2*j,-150+8*j,3*j,1.6,'#a3524a68')
   })
  }
  for(let i=0;i<150;i++)bar(i*9,254+sin(i*.18)*9+i*17%19,10,40,'#904760')
  band(279,93,'#539cab','#0b7492','#153758')
  for(let j=0;j<290;j++){
   let x=(j*179)%1290
   bar(x+sin(j+t*2)*7,280+j*37%80,6+j%39,1+j%3,Math.abs(x-845)<j%110?'#ffe9a4':'#8ff1ee57')
  }
  for(let x of [392+t*3,1004-t*2])local(x,324,0,()=>{
   path('M-56 -8Q-26 10 55 -9L33 6H-32Z','#513148',2)
   path('M-22 -87L32 -12H-16Q2 -28 -22 -87','#ffe5ad',1.5,'#804346')
   path('M-22 -87L-20 -11H-49Z','#ea9c63',1,'#804346')
  })
  for(let i=0;i<2;i++)local(i?1278:0,0,0,()=>{
   if(i)c.scale(-1,1)
   for(let j=0;j<5;j++)local(50+j*58,309,0,()=>{
    let y=-209+j*22
    bar(-19,y,38,-y,'#8d4946');bar(4,y,15,-y,'#ffba65')
    for(let k=0;k<5;k++)bar(-19,y+12+k*7,38,4,k%2?gold:'#266878')
    bar(-26,y,52,10,'#ffc071');bar(-31,y-17,62,17,'#71394a')
   })
   local(162,103,0,()=>{
    path('M-31 250Q21 100 0 0Q50 132 2 250Z','#5d3440')
    for(let j=-4;j<=4;j++)local(0,0,j*.54+sin(t+j)*.025,()=>{
     path('M0 0Q35 -53 122 17Q76 -4 67 7L58 0L59 10Q35 -6 0 0','#174350',1)
     path('M0 0Q41 -40 111 10Q46 -19 0 0','#467555',0)
    })
   })
  })
  band(365,355,'#bd745a','#f2bc83','#e69768','#ae5c54')
  for(let j=0;j<8;j++){
   let y=368+32*j+j*j*2
   bar(0,y,1280,2,'#7438427a');bar(0,y+2,1280,2,'#ffe1a882')
   for(let i=0;i<9;i++)bar(i*160+j%2*80,y,2,34+j*4,'#72303a62')
  }
  for(let i=0;i<900;i++)bar(i*593%1280,375+i*113%345,2+i%13,2,i%2?'#fff4b52b':'#5f2d3024')
  for(let x=0;x<1280;x+=128){
   bar(x,337,128,36,'#79384a');bar(x+1,340,126,23,'#bf7050');bar(x,335,127,6,'#ffc47d')
  }
 }
 function face(hero){
  if(hero){
   path('M-26 -15L-13 -28 15 -23 18 -8 25 1 19 5 17 14 0 20 -23 3Z','#f18945')
   path('M-21 -6L-27 8 -20 4Q-22 18 -5 22L-7 16 11 29 11 23 22 26 21 18 27 20 18 5 9 3 3 7 -6 4 -13 -9Z','#882921')
   path('M-15 3Q-13 12 3 13L0 9 17 17 10 10 22 15 16 6 8 5 1 8Z','#ec6222',0)
   path('M-17 -14L9 -9 20 -17 18 -5 12 0 6 -3 -4 0Z',red,2)
   path('M-5 -10L7 -6Q2 -1 -5 -10M13 -7L17 -10 14 -5Z',ivory,1)
   path('M-25 -19L-22 -39 -11 -44 6 -42 13 -38 18 -17Z',coat)
   path('M-25 -24L16 -29 19 -21 -25 -16Z',red,1)
   path('M-42 -14Q-21 -14 35 -26Q28 -11 -20 -9Z',ink,1)
   path('M-20 -37L-15 -41 5 -39 -12 -36 -20 -26Z',light,0)
  }else{
   path('M-16 -20L14 -18 16 -6 21 2 16 5 14 15 -1 15 -18 1Z','#c66c38')
   path('M-32 23L-22 0Q-27 -32 1 -32Q20 -30 20 -16L-5 -12 -10 26Z','#183c76')
   for(let i=0;i<4;i++)path('M-21 '+(i*8-8)+'l12 5 -1 3 -13 -4Z',gold,0)
   path('M-23 -19L20 -25 22 -17 -24 -11Z',gold,2)
   path('M0 -9L15 -5 7 -3Z',ivory,1.5);bar(6,7,10,2,ink)
  }
 }
 function fist(hero){
  if(!hero){path('M-13 -8L-1 -15 12 -10 15 2 5 12 -12 9Z','#ce7747');path('M-9 -8L-1 -13 11 -8 9 -4Z','#ffbc73',0);bar(0,1,10,1.5,'#823330');return}
  path('M-26 -14L-5 -21 14 -18 22 -7 22 7 9 17 -22 14Z','#c56212')
  for(let i=0;i<4;i++)local(12,-15+i*8,0,()=>path('M-6 0L6 -2 10 2 9 7 -4 8Z',gold,1.6))
  path('M-24 -9L-22 -19 -12 -14 -5 -19 3 -14 8 -18 8 -6 4 8 -7 18 -21 6Z',gold,1.8)
  path('M-21 -9L-10 -4 3 -10 -2 -3 -9 -1 -17 -3Z M-14 1L-4 1 -9 6Z','#6a290e',0)
  path('M-21 -14L-13 -10 -4 -14 -10 -7Z M-15 6L-8 10 -3 6 -7 14Z','#fff3a3',0)
 }
 function fighter(a,t,reach=121){
  const hero=a.i===0,skin=hero?'#eb874a':'#b55c36',stride=a.walk||0
  let u=a.atk?1-a.atk/a.len:0,k=a.kind
  let ext=Math.min(1,u/.3,Math.max(0,(1-u)/.52)),wind=sin(Math.min(1,u/.29)*PI)
  let hurt=a.stun>0||a.dead>0,kick=k===2?ext:0
  let bob=sin(t*5)*2+Math.abs(stride)*5+wind*9
  let hip=-86+bob
  c.save();c.scale(a.dir,1)
  if(!hero)c.scale(.87,.92)
  if(a.dead||a.fly)c.rotate(a.fly?t*7:-1.17)
  function limb(x,y,x1,y1,x2,y2,width,color){
   let d='M'+x+' '+y+'L'+x1+' '+y1+' '+x2+' '+y2
   for(let [w,f] of [[width+5,ink],[width,color],[width*.46,hero?'#ffffff17':'#ffc36865']]){
    c.strokeStyle=f;c.lineWidth=w;c.stroke(new Path2D(d))
   }
  }
  if(hero)local(0,hip,.09*sin(t*7)+.12*stride,()=>{
   path('M-20 -26Q-62 17 -126 25L-89 31 -116 60Q-72 37 -45 62L9 12Z',coat)
   path('M-17 -12Q-64 29 -99 27L-76 32 -96 48Q-58 29 -47 54Z',red,0)
  })
  for(let j of [-1,1]){
   let f=j*stride,x=45*j+f*32,y=-10-Math.max(0,-f)*30-(a.y>0?18:0)
   if(j===1){x+=kick*85;y-=kick*119}
   limb(j*12,hip,j*34+16+f*19+(j===1?kick*35:0),(hip+y)/2-8,x,y-(hero?11:7),hero?31:22,hero?coat:skin)
   local(x,y,j===1?-kick*1.15:0,()=>{
    path('M-16 -17L12 -16 14 -4Q30 -4 29 8H-17Z',hero?'#211926':'#683332')
    path('M-10 -7L7 -9 10 -4 -9 -2Z',hero?light:gold,0);bar(-14,4,41,2,'#c57d52')
   })
  }
  c.translate(0,hip);c.rotate(hurt?-.43:a.wind?-.22:.09+.11*ext-.12*wind)
  function arm(j){
   let p=(k===1?-1:1)===j&&!kick?ext:0
   let x=j*24+40+(j===1?0:-34),y=-74+j*7
   if(k===4){x+=j*ext*58;y-=ext*21}
   else if(p){x+=(reach-x)*p;y+=((k===5?-153:k===6?-12:-69)-y)*p}
   if(hurt){x=j*68;y=-32}
   let ex=(x+j*34)/2-14*(1-p),ey=(y-60)/2+36*(1-p)
   limb(j*32,-64,ex,ey,x,y,hero?28:20,skin)
   if(hero){
    limb(j*30,-65,(j*30+ex)/2,(-65+ey)/2,ex,ey,40,coat)
    local(j*32,-63,0,()=>{
     path('M-23 4Q-27 -29 1 -29Q23 -29 23 -5L21 7Q0 15 -23 4Z',coat,0)
     path('M-21 -3Q-20 -27 4 -25L14 -19Q-6 -24 -21 -3',light,0)
     path('M-17 -16Q-5 -32 12 -22L-1 -23Z','#efa471',0)
    })
    local(ex,ey,Math.atan2(y-ey,x-ex),()=>path('M-6 -20L5 -18 5 18 -6 20Z',ivory,2))
   }
   local(x,y,-.34*(1-p),()=>fist(hero))
  }
  arm(1)
  if(hero){
   path('M-25 7L-49 -61Q-56 -91 -13 -91L32 -89Q62 -78 31 -40L23 7Z',coat)
   path('M-28 -88L16 -21 36 -84Z',ivory)
   path('M-40 -70L-25 -77 -31 -87 12 -31Z M40 -77L28 -63 33 -61 19 -35Z',light,1)
   path('M-16 -45L6 -25 3 -14 -19 -12Z M-27 -9L-6 -11 -20 -7Z',light,0)
   for(let i=0;i<3;i++)oval(10,-26+i*8,1.7,1.7,gold)
   bar(-24,-4,48,8,ink);bar(2,-4,12,7,gold)
   for(let i=0;i<4;i++)path('M'+(i%2?19:-19)+' 1q-4 17 '+(-9-i*3)+' '+(26+i*3), 'transparent',2,ivory)
  }else{
   path('M-29 -4L-43 -71Q2 -103 38 -70L21 -4Z',skin)
   path('M-25 -50Q-5 -42 3 -48L26 -54 15 -42 4 -42 0 -36 -4 -42Z M-7 -34L-4 -10 -12 -20Z','#7d3530',0)
   path('M-26 -55L-2 -49 -22 -50Z M4 -48L25 -58 14 -49Z','#f39a54',0)
   path('M-31 -5L23 -5 42 35 -46 34Z',ivory)
   path('M-29 -5L23 -5 20 3 9 3 15 42 -9 42 -4 4 -29 4Z','#0d7097',3,gold)
   path('M-40 -78Q-4 -33 37 -75L23 -87H-26Z','#087491',4,gold)
  }
  local(8,-100,hurt?-.4:-.07,()=>face(hero))
  arm(-1)
  c.restore()
 }
 return {nile,foreground,fighter,face,bar,oval,local,path}
}
