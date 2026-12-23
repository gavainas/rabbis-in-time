// Ilustración provisional en capas. Solo la luz se anima en cada cuadro.
const views=[]
function landscape(zone){
 const canvas=document.createElement('canvas')
 canvas.width=1280;canvas.height=720
 const c=canvas.getContext('2d')
 function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,t){
  c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 function gradient(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  rect(0,y,1280,h,g)
 }
 const ink='#201d38',brass='#efad53',light='#ffe7a0'
 const sky=[['#1c2348','#da6872','#ffcb7c'],['#100f32','#314e81','#42a8af'],['#584982','#f39279','#ffe79a']]
 gradient(0,410,...sky[zone])
 const sun=[920,665,435][zone]
 oval(sun,185,79,79,'#fff3b822');oval(sun,185,59,59,light)
 for(let i=0;i<48;i++)rect(i*137%1280,85+i*43%130,2,2,light)
 for(let j=0;j<3;j++)for(let i=0;i<10;i++)
  oval(i*168,410+j*36,235,128+Math.sin(i*2+j)*42,['#66436b','#503865','#303153'][j])
 function stone(x,y,w,h,color){
  rect(x,y,w,h,ink);rect(x+2,y+2,w-4,h-5,color);rect(x+2,y+2,w-4,3,'#ffddb860')
 }
 for(let i=0;i<22;i++){
  const x=i*63-20,y=279+i*47%67
  rect(x,y,65,120,'#413458');rect(x-2,y,68,6,'#ad7170')
  for(let k=0;k<3;k++)rect(x+9+k*19,y+16,6,12,(k+i)%3?brass:ink)
 }
 function olive(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  for(const angle of [-.66,0,.65]){
   c.save();c.rotate(angle);rect(-12,-138,24,142,ink);rect(-6,-132,5,124,'#88514a');c.restore()
  }
  for(let i=0;i<13;i++){
   let a=Math.sin(i*7)*103,b=-159+Math.cos(i*4)*34
   oval(a,b,58,39,ink);oval(a,b-7,55,34,'#235052')
   oval(a,b-21,43,17,'#60845b')
   for(let k=0;k<5;k++)oval(a-26+k*14,b-16+Math.sin(k+i)*10,6,3,'#a1ac67')
  }
  c.restore()
 }
 if(zone===0){
  for(const x of [94,1150,323])olive(x,397,x===323?.67:1.12)
  for(const x of [511,875]){
   rect(x,300,18,95,ink);rect(x-8,289,34,13,brass)
   oval(x+9,275,41,56,'#ffbf4333');oval(x+9,281,10,20,light)
  }
 }else if(zone===1){
  for(const x of [0,271,806,1077]){
   const top=x%2?136:184
   for(let j=0;j<8;j++)for(let k=0;k<4;k++)stone(x+k*65,top+j*32,66,33,'#604969')
   rect(x-6,top-12,273,14,ink);rect(x-6,top-12,273,4,brass)
   oval(x+126,top+94,58,55,ink);rect(x+68,top+94,116,140,ink)
   for(let i=0;i<4;i++){
    rect(x+79+i*25,top+85,19,47,'#ff9548');rect(x+79+i*25,top+92,19,32,light)
   }
   rect(x+60,top+135,132,9,brass)
  }
 }else{
  for(let j=0;j<6;j++)stone(268+j*23,370-j*15,744-j*46,17,'#db9972')
  for(const x of [70,218,366,914,1062,1210]){
   rect(x-30,82,60,291,'#a45764')
   for(let j=-2;j<=2;j++)rect(x+j*11-4,82,7,288,'#f7cc93')
   for(const y of [68,341]){stone(x-50,y,100,25,'#bd6b65');rect(x-52,y+5,104,6,light)}
  }
  rect(0,0,1280,68,ink);rect(0,56,1280,7,brass)
 }
 for(let i=0;i<18;i++)stone(i*74,377,75,35,'#8a5861')
 gradient(410,310,...(zone===1?['#9481a2','#383559']:['#ebb27b','#a36160','#623955']))
 for(let i=0;i<6;i++){
  const y=411+i*i*10
  rect(0,y,1280,3,'#301b4159')
  for(let x=i%2*79;x<1280;x+=158)rect(x,y,3,10+i*20,'#301b413d')
 }
 return canvas
}
export function judea(c,zone,time){
 views[zone]??=landscape(zone)
 c.drawImage(views[zone],0,0)
 if(zone===1){
  for(let i=0;i<9;i++){
   const x=640+(i-4)*24,y=i===4?247:270
   c.fillStyle='#f5b961';c.fillRect(x-3,y,6,310-y);c.fillRect(540,307,200,6)
   c.fillStyle='#fff8ac';c.beginPath();c.ellipse(x,y-7,4,9+Math.sin(time*5+i),0,0,Math.PI*2);c.fill()
  }
  c.fillRect(636,313,8,56);c.fillRect(595,366,90,6)
 }
}
