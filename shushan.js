// Fondo provisorio. La plaza se dibuja una vez para no recargar el combate.
const backgrounds=[]
export function drawPlaza(ctx,zone){
 let plaza=backgrounds[zone]
 if(!plaza){
  plaza=backgrounds[zone]=document.createElement('canvas')
  plaza.width=1280;plaza.height=720
  const c=plaza.getContext('2d')
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function disk(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function poly(color,...p){
   c.fillStyle=color;c.beginPath()
   for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
   c.closePath();c.fill()
  }
  function fade(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h)
   colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
   box(0,y,1280,h,g)
  }
  fade(0,380,'#282356','#a25685','#ff9670','#ffe299')
  disk(zone===2?640:810,223,81,'#ffbe7866');disk(zone===2?640:810,223,60,'#ffe9a0')
  for(let i=0;i<23;i++)box(i*157%1280,148+i*73%136,45+i*31%127,3,'#fff1ac55')
  for(let i=0;i<14;i++)poly('#b15a70',i*110-170,344,i*110,226+i*37%75,i*110+161,344)
  for(let x=0;x<1280;x+=48){
   let y=290+x*13%47
   box(x,y,50,105,'#763961');box(x+6,y-7,24,9,'#763961')
   box(x+9,y+9,6,11,'#ffb265')
  }
  const navy='#211936',gold='#ffbf60',tile='#147888'
  for(let x of [110,475,1130]){
   box(x-150,319,300,45,'#48234d')
   for(let j=-2;j<=2;j++){
    const a=x+46*j
    box(a-7,211,14,112,'#48234d');box(a-6,211,3,112,'#d46b66')
    box(a-15,210,30,13,'#48234d');box(a-15,316,30,7,'#48234d')
   }
   box(x-130,195,260,17,'#48234d');box(x-133,194,266,4,gold)
   for(let j=-6;j<=6;j++)box(x+j*20-6,184,12,11,'#48234d')
  }
  if(zone===1){
   // Portón tachonado de la segunda tarde.
   box(414,96,452,272,navy)
   for(let i=0;i<14;i++){
    let x=430+i*30
    box(x,126,28,234,i%2?'#713349':'#843c48')
    for(let y of [152,242,334])disk(x+14,y,4,gold)
   }
   for(let side of [-1,1]){
    const x=640+side*188
    box(x-23,111,46,248,tile)
    box(x-25,112,50,13,gold)
    disk(640+side*39,230,19,gold);disk(640+side*39,230,12,navy)
   }
   box(396,86,488,23,tile);box(392,82,496,6,gold)
  }
  if(zone===2){
   for(const x of [343,937]){
    box(x-45,86,90,284,navy);box(x-40,90,80,270,'#f9bb88')
    for(let j=-3;j<=3;j++)box(x+j*10,99,5,255,'#a45a68')
    for(let y of [80,344]){box(x-62,y,124,23,navy);box(x-62,y,124,6,gold)}
   }
   for(let i=0;i<5;i++)box(433+i*16,344-i*13,414-i*32,12,'#cb7890')
  }
  box(0,360,1280,55,navy);box(0,363,1280,38,tile)
  for(let x=0;x<=1280;x+=40){
   poly('#154261',x,363,x+20,382,x,401,x-20,382)
   disk(x,382,7,gold);disk(x,382,4,'#ba4b45')
  }
  fade(409,311,'#f5aa70','#c47561','#814055')
  for(let y of [414,440,479,537,621])box(0,y,1280,3,'#65254955')
  for(let x=-1600;x<3000;x+=290)poly('#65254944',640+(x-640)*.25,410,x,720,x+6,720)
  for(let x of [40,262,1018,1240]){
   box(x-30,0,60,398,navy);box(x-24,0,43,398,'#43305a')
   for(let j=-2;j<=2;j++)box(x+j*10,0,3,392,'#251c40')
   box(x+22,0,5,392,gold)
   for(let j=0;j<3;j++)box(x-36-6*j,369+j*14,72+12*j,14,navy)
   box(x-36,373,72,4,gold)
   for(let y of [125,335]){
    box(x-33,y,66,22,navy);box(x-32,y+3,64,15,tile);box(x-32,y+4,64,3,gold)
   }
  }
  for(let x of [150,1130]){
   poly(navy,x-47,0,x+47,0,x+47,237,x,285,x-47,237)
   poly('#a12c50',x-41,0,x+41,0,x+41,233,x,275,x-41,233)
   for(let j=0;j<8;j++){
    c.save();c.translate(x,174);c.rotate(j*Math.PI/4)
    poly(gold,0,-39,8,-18,0,-7,-8,-18);c.restore()
   }
   disk(x,174,7,gold)
   poly(gold,x-41,225,x,265,x+41,225,x,256)
  }
  if(zone===0){
   box(0,0,1280,720,'#17104d88')
   for(let x of [310,970]){
    box(x-2,0,4,194,gold)
    const glow=c.createRadialGradient(x,212,5,x,212,88)
    glow.addColorStop(0,'#ffb927aa');glow.addColorStop(1,'#ffb92700')
    box(x-90,122,180,180,glow)
    poly(navy,x,175,x+20,198,x+14,234,x,246,x-14,234,x-20,198)
    box(x-11,200,22,29,gold);box(x-5,200,10,29,'#fff4ae')
   }
  }
 }
 ctx.drawImage(plaza,0,0)
}

export function drawBasket(c,x,y){
 c.save();c.translate(x,y)
 c.lineWidth=8;c.strokeStyle='#522239'
 c.beginPath();c.arc(0,-38,30,Math.PI,Math.PI*2);c.stroke()
 for(const [i,color] of ['#ed5645','#ffbd34','#8ac65e'].entries()){
  c.fillStyle=color;c.beginPath();c.arc((i-1)*23,-39,14,0,Math.PI*2);c.fill()
 }
 c.fillStyle='#a54d30';c.fillRect(-36,-35,72,34);c.strokeRect(-36,-35,72,34)
 c.fillStyle='#ffbc58'
 for(let j=0;j<3;j++)c.fillRect(-36,-35+j*12,72,5)
 c.restore()
}
