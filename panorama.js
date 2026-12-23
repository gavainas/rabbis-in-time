// Los fondos estáticos se conservan solo durante el paso entre dos tramos.
const cache=new Map()
const ink='#16152d',cream='#ffe9ad',gold='#f8b54b',cyan='#68f3eb',tau=Math.PI*2
function paint(i){
 const layer=document.createElement('canvas')
 layer.width=1280;layer.height=720
 const c=layer.getContext('2d'),zone=i%3,era=Math.floor(i/3)
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((f,j)=>g.addColorStop(j/(colors.length-1),f))
  rect(0,y,1280,h,g)
 }
 function oval(x,y,w,h,f){
  c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
 }
 function line(x,y,X,Y,w,f){
  c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function poly(f,...p){
  c.beginPath();c.fillStyle=f
  for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
  c.closePath();c.fill()
 }
 function arch(x,y,r,h,f){
  oval(x,y,r,r,f);rect(x-r,y,2*r,h,f)
 }
 function glow(x,y,r,f){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00')
  rect(x-r,y-r,2*r,2*r,g)
 }
 function lettering(t,x,y,f,size){
  c.font='bold '+size+'px monospace';c.textAlign='center';c.fillStyle=f;c.fillText(t,x,y)
 }
 function seal(x,y,r){
  oval(x,y,r,r,ink);oval(x,y,r-4,r-4,gold);oval(x,y,r-9,r-9,'#432642')
  for(let j=0;j<12;j++){
   const angle=j*tau/12,a=Math.sin(angle),b=Math.cos(angle)
   line(x+a*r*.69,y+b*r*.69,x+a*r*.83,y+b*r*.83,4,cream)
  }
  line(x,y,x-r*.34,y-r*.19,5,cream);line(x,y,x+r*.2,y-r*.55,4,cream)
  oval(x,y,6,6,gold)
 }
 const skies=[
  ['#663659','#f68051','#ffe59b'],['#383660','#c25965','#ffd697'],['#793961','#f09957','#ffe3a0'],
  ['#162751','#677aa5','#f5ba85'],['#160e30','#634169','#fb874d'],['#071537','#1f5278','#68b3b1'],
  ['#101435','#614d83','#e88391'],['#162d43','#267681','#a4d7b5'],['#111332','#252255','#b35989'],
  ['#0b1839','#343d89','#17c2c7'],['#160f33','#622b75','#fc8b72'],['#110c29','#392675','#9562e4']
 ]
 gradient(0,420,...skies[i])
 for(let j=0;j<92;j++)rect(j*331%1280,30+j*139%300,2,2,'#fffacc91')
 const sun=zone===0?890:zone===1?375:635
 if(era<2){
  glow(sun,173,165,'#ffbc4b99');oval(sun,173,53,53,cream)
  for(let j=0;j<13;j++)rect(j*367%1200,134+j*73%113,55+j*37%155,3,'#fff1c85e')
  for(let j=0;j<23;j++)oval(j*62,404,133,80+Math.sin(j*5)*49,'#643c60')
 }
 if(era===0){
  // Vía Apia, acueducto y gradas del anfiteatro.
  for(let j=0;j<22;j++){
   const y=282+Math.sin(j*4)*31
   rect(j*65,y,66,150,'#8a4955')
   poly('#743a4a',j*65-8,y,j*65+34,y-22,j*65+74,y)
  }
  for(let j=0;j<(zone===2?2:1);j++){
   const base=zone===2?246-j*107:zone===1?147:256
   const step=zone===1?185:111
   for(let x=0;x<1380;x+=step){
    const y=base+(zone===2?Math.sin(x/1280*Math.PI)*42:0)
    rect(x,y,step+1,zone===2?120:405-y,'#b96051')
    rect(x,y,step+1,9,cream);rect(x,y+9,step,8,'#77364a')
    const r=step*.37
    arch(x+step/2,y+r+25,r,zone===2?40:360-y,'#f6ac6f')
    arch(x+step/2,y+r+29,r-7,zone===2?38:370-y,'#4f2c46')
    rect(x+5,y+20,9,zone===2?93:377-y,'#ec8c5e')
   }
  }
  if(zone===2)for(let j=0;j<410;j++)oval(j*81%1280,335+j*31%56,6,8,[ink,'#77304d','#f09859'][j%3])
  for(const x of zone===0?[70,188,337,1070,1214]:[54,1226]){
   if(zone===0){
    rect(x-7,275,14,124,ink)
    for(let j=0;j<5;j++)oval(x+Math.sin(j)*7,300-j*29,42-j*7,61,'#302c3e')
   }else{
    rect(x-43,0,86,405,'#86354b')
    for(let j=-2;j<=2;j++)rect(x+j*16-6,0,10,399,'#ffc27f')
   }
  }
  for(const x of [zone===0?468:200,zone===0?1090:1080]){
   rect(x-4,106,8,299,ink);oval(x,98,12,12,gold)
   poly(ink,x-59,122,x+59,122,x+59,276,x,321,x-59,276)
   poly('#aa213b',x-53,128,x+53,128,x+53,273,x,312,x-53,273)
   rect(x-53,133,106,7,gold)
   for(let j=0;j<7;j++)for(const s of [-1,1])oval(x+s*(14+19*Math.sin(j*.46)),243-j*9,7,5,gold)
   lettering('IV',x,225,cream,25)
  }
 }else if(era===1){
  for(let j=0;j<15;j++){
   const x=j*97,y=246+j*53%74
   oval(x+49,y,43,35,'#395171');rect(x,y,100,172,'#34395a')
   for(let a=0;a<3;a++)arch(x+18+a*30,y+29,6,19,gold)
  }
  for(let x=0;x<1350;x+=72){
   const y=zone===1?92:318
   for(let j=0;j<11&&y+j*29<413;j++){
    const X=x-(j%2)*36,Y=y+j*29
    rect(X,Y,71,28,['#584262','#70536a','#634766'][(x/72+j)%3]);rect(X,Y,71,3,'#e29a7e77')
   }
   if(zone===0)rect(x,290,41,30,'#624665')
  }
  if(zone===1){
   for(let x=90;x<1280;x+=183){
    arch(x,213,70,173,ink);arch(x,213,58,116,'#d36442')
    glow(x,261,95,'#ffb327ab')
    for(let j=-1;j<=1;j++)rect(x+j*28,158,6,175,ink)
    rect(x-62,250,124,7,ink)
   }
   for(const x of [240,925])seal(x,237,88)
  }else{
   for(const x of zone===2?[640]:[162,1105]){
    rect(x-111,83,222,321,ink);rect(x-103,90,206,306,'#775068')
    for(let j=0;j<10;j++)rect(x-100,102+j*31,200,4,'#482f50')
    for(let j=-2;j<=2;j++)rect(x+j*46-15,59,31,32,ink)
    if(zone===2)seal(x,213,92)
    else arch(x,266,58,128,ink)
   }
  }
  for(let x of [64,399,872,1216]){
   const y=166+x%77
   rect(x-2,0,4,y,ink);glow(x,y,89,'#ff8b22c0')
   poly(ink,x,y-41,x+23,y-19,x+17,y+28,x,y+45,x-17,y+28,x-23,y-19)
   rect(x-13,y-17,26,41,gold);rect(x-7,y-17,14,41,cream)
  }
 }else if(era===2){
  for(let j=0;j<32;j++){
   const x=j*43,y=122+j*53%168
   rect(x,y,45,287,ink);rect(x+3,y+5,37,280,'#282445')
   for(let k=0;k<12;k++)for(let l=0;l<3;l++)if((j*5+k*3+l)%4)rect(x+6+l*11,y+k*19+10,6,10,(k+j)%2?gold:cyan)
  }
  if(zone===0){
   gradient(311,101,'#452956','#215d82')
   for(let j=0;j<122;j++)rect(j*389%1280,313+j*43%90,j*23%41,2,'#efbaf95c')
   for(const x of [93,1184]){
    rect(x,124,9,276,ink);rect(x-41,134,90,12,ink);glow(x,146,78,'#ffc15597')
    rect(x-37,146,81,5,cream)
   }
  }else{
   rect(0,0,1280,108,ink);rect(0,101,1280,6,cyan)
   for(let x=0;x<1310;x+=240){
    rect(x,106,19,300,ink);line(x,178,x+68,108,10,ink)
    rect(x+60,117,103,5,cream)
   }
   if(zone===2){
    rect(52,233,1175,149,ink);rect(57,240,1165,114,'#a5375b')
    for(let j=0;j<14;j++)rect(66+j*83,251,75,54,'#243554')
    rect(57,314,1165,12,cream)
    for(let x of [240,1050])oval(x,365,33,33,ink)
   }
  }
  const x=[635,645,960][zone],y=[253,253,164][zone]
  rect(x-207,y-45,414,90,ink);rect(x-202,y-40,404,80,cyan);rect(x-199,y-37,398,74,'#132639')
  lettering(['MONTEVIDEO','SALIDAS  00:04','04   ·   CENTRO'][zone],x,y+12,cream,38)
 }else{
  for(let j=0;j<17;j++){
   const x=(j*313)%1380,y=90+j*73%270
   c.save();c.translate(x,y);c.rotate(j*1.29)
   rect(-37,-26,74,52,ink);rect(-34,-21,68,34,'#505380')
   for(const a of [-17,17])oval(a,-3,10,10,cyan)
   c.restore()
  }
  if(zone===0){seal(242,235,89);seal(1028,235,89)}
  if(zone===1)for(let x of [240,640,1040]){
   rect(x-128,106,256,293,'#80bfff3b')
   rect(x-128,106,4,293,cyan);rect(x+124,106,4,293,cyan)
   poly('#ffffff1c',x-124,106,x-53,106,x+123,309,x+123,384)
   rect(x-140,370,280,30,ink)
  }
  const r=zone===2?191:122
  glow(640,234,r+98,'#73fffeba')
  for(let j=0;j<4;j++)oval(640,234,r-j*12,r-j*12,[ink,cyan,'#5143aa',ink][j])
  poly(cream,665,78,578,232,643,224,603,373,704,196,646,212)
  if(zone===2)lettering('B',735,258,cyan,52)
 }
 rect(0,393,1280,20,ink);rect(0,396,1280,5,era<2?gold:cyan)
 gradient(413,307,...[['#f6b073','#914449'],['#b98080','#453053'],['#555071','#131a38'],['#4b3d87','#140d2e']][era])
 const grid=era===3?'#67dbef66':'#23143555'
 for(let j=0;j<7;j++)rect(0,415+j*j*8,1280,3,grid)
 for(let x=-1360;x<2641;x+=190)line(640+(x-640)*.35,413,x,720,3,grid)
 if(era===2)for(let x=0;x<1280;x+=184)rect(x,614,103,8,gold)
 return layer
}
export function panorama(c,i,t){
 if(!cache.has(i)){
  if(cache.size===2)cache.delete(cache.keys().next().value)
  cache.set(i,paint(i))
 }
 c.drawImage(cache.get(i),0,0)
 if(i<6)return
 c.save()
 if(i<9){
  c.fillStyle='#b2e7ff55'
  for(let j=0;j<105;j++)c.fillRect((j*311+t*60)%1280,(j*53+t*530)%414,1.5,14)
 }else{
  c.translate(640,234);c.rotate(t*.38)
  for(let j=0;j<28;j++){
   c.rotate(tau/28);c.fillStyle=j%2?cyan:cream;c.fillRect(0,i===11?173:103,5,13)
  }
 }
 c.restore()
}
