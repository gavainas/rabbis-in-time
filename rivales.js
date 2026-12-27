// Original articulated drawings for the illustrated campaign. All coordinates
// are relative to the grounded fighter, facing left. Timing comes from gameplay.
const ink='#1d1329',gold='#ffc250',bronze='#af5727',cream='#fff1ba',white='#fff9eb',cyan='#62f7ed'
const {sin,cos,PI,min,max,abs}=Math
const paths=new Map()
function brush(c){
 function p(d,f,w=2.6,line=ink){
  let path=paths.get(d)
  if(!path){path=new Path2D(d);paths.set(d,path)}
  if(f){c.fillStyle=f;c.fill(path)}
  if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke(path)}
 }
 function o(x,y,r,h,f,w=2.5,line=ink){
  c.beginPath();c.ellipse(x,y,r,h,0,0,PI*2);c.fillStyle=f;c.fill()
  if(w){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 }
 function line(x,y,u,v,w,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function at(x,y,rot,fn,s=1,k=s){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(s,k);fn();c.restore()
 }
 return {c,p,o,line,at}
}
// Base cloth, shade, lit folds, metal and its reflection.
const paints={
 judea:['#208678','#103c44','#6ee1ba','#c57a32','#ffe29b'],
 roma:['#be2e39','#581834','#ff6644','#9298b4','#e6eeff'],
 jerusalen:['#7550a1','#332048','#ce86c1','#677e9b','#bdd8e5'],
 presente:['#365480','#17233f','#6e99cc','#e59028','#ffff94'],
 grieta:['#6539ad','#241746','#ab79ff','#239fae',cyan],
 ANTÍOCO:['#126654','#0a3037','#50bb80','#d68936','#ffe5a2'],
 PREFECTO:['#a01332','#460f2e','#ff4846','#9da4c3','#fffbf2'],
 RELOJERO:['#b46228','#512435','#f39b36','#f3ab32','#fff1ae'],
 INSPECTORA:['#375291','#201837','#67b6ea','#e43544','#fff8da'],
 COLECCIONISTA:['#5248a1','#211347','#a392ef','#27718f',cyan]
}
const brigade={lancero:'judea',legionario:'roma',alabardero:'jerusalen',inspector:'presente',eco:'grieta'}
export function identity(a){
 if(a.antiochus)return 'ANTÍOCO'
 return a.leader||brigade[a.troop]||a.era||(a.judea?'judea':null)
}
function face(g){
 const {p,o,at,boss,city,age,cloth,light,steel,glint,shade,lady}=g
 const skin=lady?'#d58154':'#df8549'
 const hair=lady?'#281735':'#431f2a'
 if(city==='presente'){
  if(lady){
   p('M9 -14Q33 -27 37 -3Q43 14 56 18Q37 31 29 19L31 27Q13 18 9 -14Z',hair)
   p('M21 -11Q33 -12 33 1L28 -3Q37 15 43 16Q29 17 21 -11Z','#80405a',0)
   o(22,-5,5,8,gold,1.5)
  }
  p('M-22 -8Q-22 -25 5 -26Q30 -21 20 12L10 23L-7 5Z',hair)
 }
 p('M-19 -12L15 -15L18 7L9 17L7 27L-11 26L-19 18L-18 10L-25 9L-20 1Z',skin)
 p('M-19 -7L-5 -10L-10 5L-18 8L-22 7L-17 0Z','#ffd391',0)
 p('M12 -5L6 6L-7 10L1 12L-10 25L7 24L15 9Z','#a13d35',0)
 p('M-21 -4L-4 -6L-13 2L-20 2Z',white,1.6)
 o(-16,0,2.3,2.8,ink,0)
 p('M-22 -7L-12 -5L-1 -11L-8 -4L-21 -3Z',ink,1)
 p('M-18 15L-6 14L-3 16L-16 18Z',lady?'#912040':cream,1.5)
 o(10,4,5,7,skin,1.6)
 if(lady){o(11,10,2.7,3.4,gold,1);p('M-5 -13Q2 1 9 3L12 -14Z',hair)}
 if(city==='presente'){
  p('M-23 -12L-23 -20Q-8 -35 12 -27L24 -18L19 -8Z',cloth)
  p('M-23 -15L16 -15L9 -11L-21 -11Z',glint,0)
  p('M-22 -11L8 -12Q-14 -3 -36 -8L-34 -11Z',shade,2)
  p('M-13 -24L-5 -23L-6 -17L-11 -14L-15 -19Z',gold,1.4)
  if(!lady)p('M-23 -4L-1 -7L-7 3L-20 4Z',shade,2)
  return
 }
 if(city==='jerusalen'){
  p('M-18 10L17 -3L19 20L2 32L-16 23Z',shade)
  p('M-17 12L11 4L-9 15L6 14L-14 20Z',cloth,0)
  p('M-26 -9Q-22 -28 -3 -31L4 -38L9 -29Q25 -21 23 -4L10 6L8 -9Z',steel)
  p('M-23 -14Q-14 -27 -2 -27L-7 -16Z',glint,0)
  p('M-29 -11Q-7 -18 24 -10L29 -4L-28 -6Z',cloth)
  p('M-25 -10L13 -12L-18 -7Z',light,0)
  p('M-18 -7L-14 -8L-19 11L-24 10Z',gold,1.5)
  return
 }
 if(age==='ANTÍOCO'){
  p('M-20 11L-12 14L-6 12L7 1L16 11L9 28L-7 35L-17 27Z',hair)
  p('M-13 20L-8 26L-2 20L-6 30Z','#884032',0)
 }
 // Distinct crests, side guards and brow bands.
 if(city==='roma'){
  at(2,-21,0,()=>{
   p('M-29 -4Q-12 -31 25 -21Q48 -14 49 10Q30 -4 4 -2L-7 5Z',cloth)
   p('M-21 -7Q-1 -24 22 -17L19 -10L16 -17L8 -9L8 -16Z',light,0)
   p('M-14 0Q14 -12 38 0L22 -1L6 9Z',shade,1)
   p('M-8 5L-9 -4L9 -7L8 8Z',gold)
  },boss?1.14:.72)
 }else if(boss){
  p('M-24 -18Q0 -60 29 -32Q49 -15 57 24L36 3Q20 -29 -8 -9Z','#ffebbe')
  p('M0 -34Q29 -41 44 4Q19 -22 8 -20Z','#cc8859',0)
 }
 p('M-25 -11Q-22 -32 0 -29Q24 -28 23 -6L30 8L15 7L9 -7L-19 -6Z',steel)
 p('M-19 -15Q-15 -25 1 -25L-7 -15Z',glint,0)
 p('M-27 -12Q-7 -17 21 -12L21 -6L-25 -6Z',boss?gold:glint,2)
 p('M3 -6L18 -9L14 11L2 21L-2 13Z',steel)
 p('M6 -3L12 -6L4 13Z',glint,0)
 o(11,-4,4,4,gold,1.5)
 if(city==='judea')p('M-24 -8L-17 -7L-23 7L-27 6Z',steel,1.5)
}

function visor(g){
 const {p,o,shine,shade,cloth}=g
 p('M-23 -20L-2 -32L21 -19L27 10L-4 28L-22 16L-29 -4Z',shade)
 p('M-24 -17L-4 -27L-12 -11L-25 -4Z',cloth,0)
 p('M-26 -6L-16 -2L13 -11L4 2L-16 7Z',cyan,1.5)
 p('M-14 10L14 1L-5 19Z','#875cdc',0)
 o(16,-6,7,9,ink);o(16,-6,3,5,cyan,0)
 p('M6 -19L16 -35L15 -15Z',cyan,1.5)
}

function limb(g,x,y,ex,ey,w,lower,leg,back){
 const {at,p,c,shade,cloth,light,steel,glint,city,mech,boss}=g
 at(x,y,Math.atan2(y-ey,x-ex)+PI/2,()=>{
  const bare=!leg&&!lower&&(city==='judea'||city==='roma')
  const fill=bare?'#c56a40':lower?steel:leg?shade:cloth
  const lit=bare?'#ffa566':lower?glint:leg?cloth:light
  p('M-13 -5Q-7 -18 10 -10Q19 -4 15 17L11 39Q4 46 -10 40L-16 21Z',fill,3.1)
  p('M-13 -2Q-7 -11 3 -8L-4 4L-1 14L-8 22L-4 30L-11 32L-14 16Z',lit,0)
  p('M13 3L11 32L5 39L-5 38L5 25L2 17Z',bare?'#7d3231':ink,0)
  if(lower){
   p('M-17 4L15 2L16 10L-16 13Z',mech?cyan:boss?gold:shade,2)
   p('M-13 28L12 24L11 33L-12 35Z',shade,1.5)
   p('M-9 15L-5 15L-9 25Z',white,0)
  }else if(!bare){
   p('M-13 20L2 14L-7 23L7 20L-11 29Z',lit,0)
  }
  if(back){c.globalAlpha*=.25;p('M-12 -4L8 -9L13 12L9 38L-8 38L-13 14Z',ink,0)}
 },w/15,Math.hypot(ex-x,ey-y)/40)
}
function leg(g,x,y,k,h,u,v,back){
 const {p,o,at,shade,cloth,steel,glint,mech,boss}=g
 const w=g.lady?13:mech?10:16
 limb(g,x,y,k,h,w,false,true,back)
 limb(g,k,h,u,v,mech?11:w*.83,true,true,back)
 if(mech){
  o(k,h,13,13,steel);o(k,h,6,6,shade);o(k-2,h-2,3,3,glint,0)
 }else at(k,h,0,()=>{
  p('M-14 -7L1 -11L12 -5L8 8L-5 12L-15 5Z',steel)
  p('M-11 -5L3 -7L-7 5Z',glint,0)
 },g.lady?.74:.94)
 at(u,v,0,()=>{
  p('M-12 -9L11 -10L15 10L10 13L-32 13Q-37 3 -26 0L-15 -3Z',shade,3)
  p('M-31 7L-27 2L-14 -1L-7 6Z',steel,0)
  p('M-26 3L-17 1L-22 5Z',glint,0)
  p('M-11 -5L9 -7L10 -1L-11 2Z',boss?gold:cloth,1)
  p('M-32 9L13 8L12 13L-32 13Z',ink,1)
 },back?1:-.83,1)
}
function hand(g,x,y,k,h,u,v,back,scale=1){
 const {p,o,at,city,mech,steel,glint,cloth,shade,boss,lady}=g
 const w=lady?11:mech?12:15
 limb(g,x,y,k,h,w,false,false,back)
 limb(g,k,h,u,v,w,true,false,back)
 at(x,y,0,()=>{
  p('M-17 1Q-16 -18 3 -18Q19 -17 22 8L12 14L-8 8Z',steel)
  p('M-12 -6Q-4 -17 7 -14L3 -10L11 -7L-12 -2Z',glint,0)
  p('M-14 1L18 6L14 11L-9 7Z',boss?gold:shade,1.6)
 },boss?1.14:lady?.79:.94)
 at(u,v,0,()=>{
  p('M-16 -6L-9 -14L7 -12L14 -4L11 11L-5 14L-15 7Z',mech?steel:shade)
  p('M-13 -6L-7 -11L5 -9L1 -3L-11 2Z',mech?glint:cloth,0)
  p('M-12 3L2 1L7 8L-5 11Z',steel,1.5)
  p('M-5 -11L-8 -3M2 -10L0 -4',null,1.6)
  if(mech)o(0,-2,5,5,cyan,1.5)
 },scale*(lady?.8:1))
}
function coat(g){
 const {at,p,o,line,cloth,light,shade,steel,glint,city,boss,lady}=g
 if(city==='roma'||city==='judea'){
  p('M-31 -4L32 -4L51 43L15 37L-2 47L-46 31Z',cloth)
  for(let j=-2;j<=2;j++)at(j*13,0,-j*.17,()=>{
   p('M-6 2L6 2L6 33L0 38L-6 33Z',j%2?shade:cloth,2)
   o(0,29,2.7,2.7,gold,0)
  })
 }else{
  p('M-28 -7L28 -7L48 42L4 35L-5 23L-11 39L-43 31Z',shade)
  p('M-26 3L-4 7L-15 32L-38 28Z M2 5L24 -4L32 27L4 19Z',cloth,0)
  p('M-39 26L-12 32L-14 36L-40 30Z M5 26L42 35L42 38L4 30Z',glint,0)
 }
 const metal=city==='roma'||city==='judea'
 p('M-29 3L-34 -22L-45 -43Q-46 -67 -21 -70L21 -66Q45 -63 39 -40L27 -8L30 4Z',metal?steel:cloth,3.5)
 p('M-39 -50L-25 -62L-10 -53L-13 -35L-32 -32Z',metal?glint:light,0)
 p('M27 -56L35 -41L23 -9L-17 0L-6 -13L16 -20L-2 -22Z',shade,0)
 if(city==='roma'){
  for(let j=0;j<3;j++)at(0,-30+10*j,0,()=>{
   p('M-32 -7Q-4 1 31 -10L29 1Q-5 11 -30 3Z',steel,2)
   p('M-29 -4L1 0L-20 2Z',glint,0)
  },1-j*.07,1)
  p('M-38 -45L-10 -38L-5 -50L1 -39L25 -47L13 -34L-5 -26L-29 -35Z',gold,2)
 }else if(city==='judea'){
  p('M-36 -25L-14 -29L-8 -44L-4 -28L21 -35L8 -21L-8 -15Z',shade,0)
  p('M-30 -7L20 -58L30 -51L-19 -2Z',cloth,2)
  o(-6,-27,9,9,gold);o(-6,-28,4,4,shade,1)
 }else if(city==='presente'){
  p('M-32 -62L-7 -31L12 -65L-10 -56Z',white,2)
  p('M-14 -54L-5 -54L-8 -46L-5 -24L-12 -15L-16 -28L-11 -46Z','#f43b51',1.5)
  if(!lady)p('M-34 -27H29L26 -17H-32Z',glint,1.5)
  p('M5 -41H19L17 -30L12 -26L6 -31Z',gold,1.5)
  o(12,-35,3,3,shade,0)
 }else if(city==='jerusalen'){
  for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)at(j*10,-42+k*10,0,()=>p('M-5 0Q0 12 5 0',null,2,steel))
  p('M-31 -53L31 -15L25 -7L-35 -44Z','#975034')
 }else{
  p('M-37 -49L-4 -34L17 -52L-2 -13Z',shade)
  p('M-29 -42L-4 -33L9 -42L-4 -22Z',cyan,0)
  p('M-1 -56L22 -53L1 -40Z',light,0)
 }
 p('M-31 -9Q0 -3 31 -11L30 3L-30 5Z',ink)
 p('M-17 -9H0V6H-17Z',gold,2);p('M-13 -5H-4V2H-13Z',shade,0)
 p('M-29 -67L-8 -54L22 -67L16 -78L-21 -81Z',shade)
}

function machine(g,t,halt){
 const {p,o,line,at,clock,steel,glint,cloth,light,shade}=g
 if(clock){
  for(let j=0;j<12;j++)at(0,-40,j*PI/6,()=>p('M-9 -53V-69H9V-53Z',steel,3))
  o(0,-40,59,59,cloth,4)
  o(0,-40,54,54,steel,2)
  o(0,-40,47,47,glint,3)
  o(0,-40,41,41,cream,0)
  for(let j=0;j<12;j++)at(0,-40,j*PI/6,()=>line(0,-43,0,j%3?-38:-34,j%3?2.5:5,ink))
  at(0,-40,halt?2.2:t*1.7,()=>p('M-3 1L0 -39L4 1L0 9Z',shade,2))
  at(0,-40,halt?3.6:t*.36,()=>line(0,0,0,-26,5,'#b63e32'))
  o(0,-40,7,7,'#20b9c4')
  p('M-30 -94L-29 -104Q-27 -127 1 -126Q25 -123 23 -96Z',steel,3)
  p('M-31 -97L-23 -113L14 -111L22 -97Z',shade)
  for(let i of [-16,4])o(i,-104,5,5,halt?'#fa5440':cyan,1)
  o(-3,-130,6,6,cyan,2)
 }else{
  p('M-48 -72L-33 -87L38 -80L49 -52L32 7L0 22L-34 7Z',cloth,4)
  p('M-38 -62L-22 -69L28 -62L16 3L-24 -2Z','#163052',3)
  p('M-30 -54L-5 -50L-10 -24L-29 -31Z','#288dae',2)
  p('M-25 -48L-11 -45L-21 -32Z',cyan,0)
  line(12,-49,9,-31,4,light)
  o(1,-11,12,12,steel);o(1,-11,7,7,shade)
  line(1,-11,4,-17,2,cream)
  p('M-52 -126L-39 -140L40 -131L34 -78L21 -67L-48 -74Z',shade,4)
  p('M-52 -126L30 -119L26 -68L-50 -74Z',ink)
  p('M-45 -119L24 -113L22 -86L-45 -91Z',light,1)
  p('M-45 -119L24 -113L22 -104L-45 -110Z',cream,0)
  for(const x of [-28,5]){
   o(x,-95+x*.07,13,13,steel)
   at(x,-95+x*.07,halt?0:t*3,()=>{
    for(let j=0;j<3;j++)at(0,0,j*2*PI/3,()=>line(0,0,0,9,3,cyan))
   })
   o(x,-95+x*.07,4,4,ink,0)
  }
  p('M-36 -77L-29 -85L6 -82L13 -72Z',cloth,1)
 }
}
function cape(g,t,run){
 const {p,c,cloth,shade,light,collector}=g
 const tip=run?133:93
 c.save()
 c.scale((tip+6*sin(t*5))/93,run?.65:1)
 if(collector){
  for(let j=0;j<4;j++){
   const y=40+j*10+sin(t*4+j)*13
   for(const [w,col] of [[12,ink],[6,j%2?cloth:light]]){
    c.beginPath();c.moveTo(15,-74);c.bezierCurveTo(92,-83,43,y+50,110,y-16)
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
  }
 }else{
  p('M-12 -61Q37 -84 53 -28Q61 14 97 60Q63 53 46 80L-5 58Z',shade,4)
  p('M14 -60Q50 -53 49 -16L81 50L50 25L52 57L26 13Z',cloth,0)
  p('M39 -38Q50 3 72 35L51 9Z',light,0)
  p('M35 64Q55 55 84 51L88 56Q64 55 47 72Z',gold,1)
 }
 c.restore()
}
function emblem(g,x,y,drop){
 const {at,p,o,line}=g
 at(x,y,drop?-.86:.08,()=>{
  o(0,0,53,53,bronze,4)
  o(0,0,48,48,gold,1.5)
  o(0,0,42,42,'#125c54')
  for(let j=0;j<16;j++)at(0,0,j*PI/8,()=>p('M-3 -18L0 -38L3 -18Z',gold,1))
  o(0,0,15,15,bronze);o(-2,-3,12,12,gold,1)
  o(-6,-7,4,3,cream,0)
 },drop?.9:.86,drop?.54:1)
}
function standard(g,x,y,rest,t){
 const {line,at,p}=g
 at(x,y,rest?-.38:.08+.035*sin(t*4),()=>{
  line(0,-95,0,106,10,ink);line(0,-95,0,106,5,bronze)
  p('M0 -131L10 -88L0 -80L-10 -88Z','#c5ddff')
  p('M0 -123L0 -87L-6 -90Z',white,0)
  p('M3 -79L38 -75L34 -39L2 -46Z','#a71539')
  for(let i=0;i<3;i++)line(10+i*8,-69,10+i*8,-55,3,gold)
 })
}
function stamp(g,x,y){
 const {at,p}=g
 at(x,y,-.16,()=>{
  p('M-8 10V-37H8V10Z',gold)
  p('M-24 -30V-53H24V-30Z','#bd243c',3)
  p('M-30 -49V-61H30V-49Z',cream,3)
  p('M-20 -45H18V-40H-20Z','#ff7d53',0)
 })
}

const home={ANTÍOCO:'judea',PREFECTO:'roma',RELOJERO:'jerusalen',INSPECTORA:'presente',COLECCIONISTA:'grieta'}
const clamp=x=>max(0,min(1,x))
export function rival(c,a,t,flight=null){
 const age=identity(a)
 if(!paints[age])return false
 const boss=!!home[age],city=home[age]||age
 const [cloth,shade,light,steel,glint]=paints[age]
 const clock=age==='RELOJERO',collector=age==='COLECCIONISTA',lady=age==='INSPECTORA'
 const mech=clock||collector
 const g={...brush(c),age,boss,city,cloth,shade,light,steel,glint,clock,collector,lady,mech}
 const {at,p,o,line}=g
 const fall=a.dead>0?clamp((.76-a.dead)/.4):0
 const tired=a.tired>0||a.pause>0,hit=!!(a.stun||a.dead)
 const brace=a.charge?.phase==='warn'||a.wind>0||a.mark||a.stamp
 const charging=a.charge?.phase==='run'
 const moving=!!(a.walk||charging)&&!hit&&!tired&&!brace
 const air=flight!==null||a.y>.1||fall>0
 const cycle=t*(charging?19:10)+(a.i||0)*.7
 const step=moving?sin(cycle):0
 const sway=sin(t*4+(a.i||0))
 const punch=a.atk>0&&!hit?sin(PI*clamp(a.atk/.26)):0
 const recoil=hit?sin(clamp((a.stun||.18)/(a.hitDuration||.32))*PI*.78):0
 const drop=tired?21:brace?12:0
 const height=mech?75:92
 const hip=-height+drop+abs(step)*4+sway*1.7
 const lean=hit?.37*recoil:tired?-.39:charging?-.42:brace?.1:-.1-punch*.18
 const reach=air?35:moving?step*40:42
 const flying=flight!==null
 c.save()
 c.lineCap=c.lineJoin='round'
 if(flying){
  c.rotate(.65*sin(flight*PI*2))
  c.scale(2.55,2.55);c.translate(0,101)
 }else{
  c.scale(-a.dir,1)
  if(a.dead){
   c.globalAlpha*=clamp(a.dead/.14)
   c.translate(-62*fall,-42*fall)
   c.rotate(fall*1.52)
  }
 }
 const size=clock?.93:collector?.92:lady?.98:boss?1:.96
 c.scale(size,size)
 if(boss&&!clock&&!lady)at(0,hip,lean,()=>cape(g,t,moving||hit))
 for(const side of [-1,1]){
  const lift=air?(side===1?52:26):moving?max(0,side*cos(cycle))*25:0
  const ankle=side*reach+side*15
  const knee=side*24+side*reach*.42-9-lift*.46-drop*.52
  leg(g,side*16,hip,knee,(hip-13)*.5-lift*.65,ankle,-13-lift,side<0)
 }
 at(0,hip,lean,()=>{
  const handsDown=tired||hit
  const ready=!!brace&&!handsDown
  const raised=!!a.stamp&&!handsDown
  const hx=handsDown?-62:raised?-66:-65+step*14-punch*49
  const hy=handsDown?9:raised?-105:ready?-82:-54
  if(age==='PREFECTO'&&!hit)standard(g,hx,hy,tired,t)
  if(lady&&!hit&&!a.stuck)stamp(g,hx,hy)
  hand(g,-28,-48,-55,-24,hx,hy,true,flying?1+flight:1)
  if(mech)machine(g,t,tired)
  else{
   coat(g)
   at(-12,-85,hit?.25:tired?-.25:-lean*.4,()=>{
    if(city==='grieta')visor(g)
    else face(g)
   },lady?1.02:.94)
  }
  const strike=hit?0:punch
  const u=flying?68:handsDown?54:ready?56:4-strike*92-step*21
  const v=flying?-74:handsDown?21:ready?-54:-42-strike*20
  hand(g,mech?46:29,-49,handsDown?55:52-strike*74,-13-strike*35,u,v,false,flying?1+flight*1.8:1)
  if(age==='ANTÍOCO'&&!hit)emblem(g,tired?-68:charging?-72:-49,tired?57:-13,tired)
 })
 c.restore()
 return true
}
