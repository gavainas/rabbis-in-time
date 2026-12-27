// JF-03. Las casillas usan las mismas coordenadas para el aviso y el daño.
export const casilla=a=>(a.z>=0?3:0)+(a.x< -2.5?0:a.x<2.5?1:2)
export function suertes(random){
 const pool=[0,1,2,3,4,5]
 return Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
export function nuevaCorte(acto,grupo){
 const real=grupo.find(e=>e.haman)
 if(!real)return null
 const doble=grupo.filter(e=>e.double).sort((a,b)=>Math.abs(b.x-real.x)-Math.abs(a.x-real.x))[0]
 const cruce=acto===3&&doble?[real,doble].map(e=>({e,x:e.x,z:e.z})):null
 return {real,acto,cruce,edad:0,llamada:0,proxima:acto===2?5:2.3,
  dados:null,siguiente:2.1,sonaron:new Set(),mareo:0,papeles:[]}
}
function parar(e){
 e.wind=e.dash=e.atk=e.vx=e.walk=0
 e.pending=null
}
export function matraca(p,a,grupo){
 if(!p||p.real.hp<=0||p.llamada<=0||a.grip)return false
 if(p.sonaron.has(a.id))return true
 p.sonaron.add(a.id)
 p.mareo=p.sonaron.size===2?3.6:2.4
 p.real.revelado=p.mareo
 parar(p.real)
 for(const e of grupo)if(e.double&&!e.caught&&!e.fly&&e.hp>0){
  e.hp=0;e.dead=.18;e.disuelto=true
 }
 return true
}
export function turnoCorte(p,d,grupo,heroes,hit,random){
 p.edad+=d
 p.papeles=p.papeles.filter(o=>(o.t-=d)>0)
 const h=p.real
 if(h.hp<=0){p.dados=null;p.llamada=0;p.cruce=null;return}
 if(h.hp<h.total&&h.hp!==p.vida){
  h.revelado=2.4
  p.vida=h.hp
 }
 h.revelado=Math.max(0,(h.revelado||0)-d)
 p.mareo=Math.max(0,p.mareo-d)
 p.llamada=Math.max(0,p.llamada-d)
 for(const e of grupo)if(e.double&&e.hp<=0&&!e.disuelto){
  e.disuelto=true;p.papeles.push({x:e.x,z:e.z,t:.6})
  if(!p.dados)p.siguiente=Math.max(p.edad+.8,p.siguiente-.55)
  h.cd=Math.min(h.cd,.18)
 }
 if(p.cruce){
  const u=Math.min(1,p.edad/1.45),v=(1-Math.cos(u*Math.PI))/2
  for(const [i,o] of p.cruce.entries()){
   const dest=p.cruce[1-i]
   if(o.e.hp<=0||o.e.caught||o.e.fly){p.cruce=null;return}
   o.e.x=o.x+(dest.x-o.x)*v
   o.e.z=o.z+(dest.z-o.z)*v+(i?1:-1)*Math.sin(u*Math.PI)
  }
  if(u===1)p.cruce=null
  return
 }
 if(p.dados){
  if((p.dados.t-=d)<=0){
   for(const a of heroes)if(a.hp>0&&a.y<.52&&p.dados.rojas.includes(casilla(a)))hit(a,14,a.x<0?1:-1,.85)
   p.dados=null;p.mareo=2;p.siguiente=p.edad+7
  }
 }else if(!p.llamada&&!p.mareo){
  if(p.acto===2&&p.edad>=p.siguiente){
   p.dados={t:1.85,rojas:suertes(random)}
   grupo.forEach(parar)
  }else if(p.edad>=p.proxima){
   p.llamada=2;p.sonaron.clear();p.proxima=p.edad+6.5
  }
 }
}
export function pisoCorte(c,p,X,Y,txt){
 c.save()
 if(p.acto===3){
  const h=p.real
  c.translate(X(h),Y(h));c.scale(h.x>0?-1:1,1)
  c.fillStyle='#180e39bb'
  c.fill(new Path2D('M-28 2L39 -30 74 -32 99 -53 88 -60 93 -83 115 -73 134 -91 142 -74 171 -82 153 -56 127 -51 106 -35 53 1Z'))
 }else if(p.dados){
  const t=p.dados.t
  for(let i=0;i<6;i++){
   const x=85+i%3*370,y=i<3?433:539
   const riesgo=p.dados.rojas.includes(i)
   c.fillStyle=riesgo?'rgba(163,9,55,'+(.58+.12*Math.cos(11*t))+')':'#00636499'
   c.fillRect(x,y,370,106)
   c.strokeStyle=riesgo?'#ffdf80':'#83ffff';c.lineWidth=4
   c.setLineDash(riesgo&&t>.3?[14,8]:[])
   c.strokeRect(x+3,y+3,364,100)
   txt(riesgo?'×':'✓',x+185,y+52,46,'white','center','sans-serif',5)
  }
 }
 c.restore()
}
export function cartelCorte(c,p,X,Y,txt,touch){
 const h=p.real
 if(h.hp<=0)return
 if(p.mareo>0){
  for(let i=0;i<3;i++){
   const a=p.edad*5+i*2.094
   txt('✦',X(h)+48*Math.cos(a),Y(h)-267+11*Math.sin(a),26,'#ffdb69','center','sans-serif',3)
  }
 }
 for(const o of p.papeles)for(let i=0;i<16;i++){
  c.fillStyle=['#ffcc36','#00eeed','#ff5770'][i%3]
  c.fillRect(X(o)+Math.sin(i*7)*220*(.6-o.t),Y(o)-100-135*Math.sin(o.t*5)*(i%5)/5,7,11)
 }
 const aviso=p.llamada&&!p.sonaron.size
 const titulo=aviso?'¡HAMÁN!':p.sonaron.size&&p.mareo?(p.sonaron.size===2?'¡DOBLE MATRACA!':'¡MATRACA!'):p.dados?'¡SUERTES!':null
 if(!titulo)return
 c.save();c.fillStyle='#160e2deb';c.fillRect(410,161,460,101)
 txt(titulo,640,194,40,'#ffdc64')
 txt(p.dados?'BUSCÁ UNA CASILLA CON TILDE':aviso||p.llamada&&p.sonaron.size===1&&p.duo?
  (touch?'AGARRAR   ·   HACÉ RUIDO':p.duo?'C   /   H   ·   HACÉ RUIDO':'C   ·   HACÉ RUIDO'):'¡AHORA, PEGÁ!',640,239,23,'white','center','B')
 c.restore()
}
