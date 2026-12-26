// Cada época tiene dos encuentros de aproximación y una zona de jefe.
export const erasFinales=[
 {id:'roma',name:'ROMA',boss:'PREFECTO',areas:['VÍA APIA','LOS ARCOS','LA ARENA'],hue:320},
 {id:'jerusalen',name:'JERUSALÉN',boss:'RELOJERO',areas:['LA MURALLA','EL TALLER','TORRE DEL RELOJ'],hue:165},
 {id:'presente',name:'PRESENTE',boss:'INSPECTORA',areas:['MONTEVIDEO','LA TERMINAL','ANDÉN 04'],hue:220},
 {id:'grieta',name:'LA GRIETA',boss:'COLECCIONISTA',areas:['LOS RECUERDOS','LA VITRINA','EL LADO B'],hue:265}
]
export const first=10,last=first+erasFinales.length*3-1
export const eraAt=i=>erasFinales[Math.floor((i-first)/3)]
const sceneAt=i=>(i-first)%3
export function group(i,foes,players,wave){
 const era=eraAt(i),scene=sceneAt(i)
 for(const [j,e] of foes.entries()){
  e.uniform=era.hue
  e.evade=scene===1&&j%2===1
  if(scene===2&&wave===2&&j===0){
   e.leader=era.boss
   e.captain=true
   e.uniform=era.hue===320?220:320
   e.total=e.hp=(i===last?330:190)+60*(players-1)
   e.rest=.4
   e.memory=''
   e.phase=0
  }
 }
 return wave===1?era.name+'  ·  '+(scene+1)+' / 3':scene===2?'¡'+era.boss+'!':'¡LLEGA EL CAPITÁN!'
}
export function style(k,special){return special?'PODER':k===2?'PATADA':'PUÑO'}
export function moveBoss(a,target,dt,heroes,hit){
 if(!a.leader||a.leader==='INSPECTORA')return false
 const phase=a.leader==='COLECCIONISTA'?Math.min(3,1+Math.floor(3*(1-a.hp/a.total))):0
 const leap=a.leader==='RELOJERO'||phase===3
 if(!a.mark){
  if(phase!==a.phase){a.chain=0;a.rest=0}
  a.phase=phase
  if((a.rest-=dt)>0)return false
  a.wind=a.atk=a.vx=a.vy=a.stun=0
  a.walk=0
  a.dir=target.x>a.x?1:-1
  a.mark={leap,shadow:phase===1,x:target.x,z:target.z,fromX:a.x,fromZ:a.z,t:0,duration:leap?1.05:.78}
 }
 const m=a.mark,u=Math.min(1,(m.t+=dt)/m.duration)
 if(m.leap){
  a.x=m.fromX+(m.x-m.fromX)*u
  a.z=m.fromZ+(m.z-m.fromZ)*u
  a.y=3.1*Math.sin(Math.PI*u)
 }
 if(u<1)return true
 a.y=0
 a.x=m.x;a.z=m.z
 for(const h of heroes){
  if(h.hp>0&&h.y<.65&&Math.abs(h.x-m.x)<(m.leap?1.65:1.1)&&
     (!(m.leap||m.shadow)||Math.abs(h.z-m.z)<1.1))hit(h,15,h.x<a.x?-1:1,.75)
 }
 a.mark=null
 a.chain=m.leap||m.shadow?0:((a.chain||0)+1)%3
 a.rest=a.chain ? .13 : 2.4
 // JF-01: tras la III queda la lanza clavada y se lo puede combear (ver jefes.js).
 if(!a.chain&&a.actHp&&!(m.leap||m.shadow)){a.tired=2.4;a.rest=.6}
 a.cd=a.chain ? .25 : 1.4
 return true
}
export function marker(c,m){
 const x=640+m.x*74,y=539+m.z*31,w=m.leap?122:82,local=m.leap||m.shadow
 c.save()
 c.fillStyle=m.shadow?'#281439ba':'#ee284c75'
 c.strokeStyle='#ffe77b';c.lineWidth=4
 c.beginPath();c.rect(x-w,local?y-34:411,w*2,local?68:248)
 c.fill();c.stroke()
 c.beginPath();c.arc(x,y,30,-Math.PI/2,-Math.PI/2+Math.PI*2*m.t/m.duration);c.stroke()
 c.restore()
}
