// FI-01 · El faraón baja del trono y pelea mano a mano, con el afikomán en la mano.
// Es la pelea corta del palacio; la batalla final es en el mar (mar.js).
// Empieza después del tercer guardia lanzado. Un solo acto: camina, pega de cerca y,
// cada tanto, embiste por una fila marcada. Si se lo esquiva, queda mareado.
import {royal} from './egipto.js'
import {EDGE,WINDOW} from './jefes.js'
export const BAJADA=1.25,HUIDA=1.9
export const VIDA=[340,560]
const aviso=a=>a.hp<a.total/2?.8:1
export function coronar(a,players){
 // act=2: un solo acto, sin pausas (ver capDamage y afterDamage en jefes.js).
 Object.assign(a,{leader:'FARAÓN',captain:true,act:2,pause:0,tired:0,rest:1,cd:.6,x:0,z:0,y:0,dir:-1,flank:false,evade:false,size:0})
 a.actHp=a.total=a.hp=VIDA[players-1]
}
export function moverFaraon(a,target,dt,heroes,hit){
 if(!a.charge){
  if((a.rest-=dt)>0||a.wind>0||a.atk>0)return false
  const dir=target.x>a.x?1:-1
  a.vx=a.stun=0;a.walk=0;a.dir=dir
  // El reloj arranca adelantado con menos vida: el aviso dura .8 s en lugar de 1.
  a.charge={phase:'warn',t:1-aviso(a),dir,lanes:[target.z],fromZ:a.z,from:1-aviso(a)}
 }
 const k=a.charge
 k.t+=dt;a.stun=a.vx=0
 if(k.phase==='warn'){
  a.z=k.fromZ+(k.lanes[0]-k.fromZ)*Math.min(1,(k.t-k.from)/.4);a.walk=0
  if(k.t<1)return true
  k.phase='run';k.t=0;return 'corre'
 }
 a.x+=k.dir*10.5*dt;a.walk=Math.sin(k.t*22)
 for(const h of heroes)if(h.hp>0&&h.y<.72&&Math.abs(h.x-a.x)<1.9&&Math.abs(h.z-a.z)<.8){
  hit(h,15,k.dir,1);a.charge=null;a.rest=descanso(a);a.cd=1.1;return 'pega'
 }
 if(k.dir>0?a.x<EDGE:a.x>-EDGE)return true
 a.x=k.dir*EDGE;a.charge=null;a.tired=WINDOW;a.rest=descanso(a);a.cd=.8
 return 'choca'
}
const descanso=a=>a.hp<a.total/2?1.1:1.9
// El afikomán: media matzá envuelta en una servilleta.
export function afikoman(c,x,y,s=1,brillo=0){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round'
 if(brillo){
  const g=c.createRadialGradient(0,0,10,0,0,95);g.addColorStop(0,'#fff6bbd0');g.addColorStop(1,'#ffcc4900')
  c.globalAlpha=brillo;c.fillStyle=g;c.fillRect(-95,-95,190,190);c.globalAlpha=1
 }
 c.rotate(-.12);c.strokeStyle='#160e2d';c.lineWidth=4
 c.fillStyle='#efcf8d';let p=new Path2D('M-21 4L-24 -25 -9 -29 4 -25 19 -28 24 4Z');c.fill(p);c.stroke(p)
 c.fillStyle='#a0642c';for(let i=0;i<9;i++)c.fillRect(-17+i%5*8,-22+(i>4?9:0),3,3)
 c.fillStyle='#fffaf0';p=new Path2D('M-31 -7L-10 2 0 -5 12 2 32 -8 27 23 -25 24Z');c.fill(p);c.stroke(p)
 c.strokeStyle='#2a77bd';c.lineWidth=3;c.stroke(new Path2D('M-25 16L26 15'))
 c.restore()
}
// Usa las tres poses de arte/rey.png, que miran a la izquierda. Provisorio hasta tener
// las hojas de caminar, pegar y escapar.
export function faraon(c,a,t,h=225){
 const mareado=a.tired>0,corre=a.charge?.phase==='run',avisa=a.charge?.phase==='warn'||a.wind>0
 const golpea=a.atk>0,dolor=a.stun>0
 const pose=mareado||dolor?2:avisa||golpea||corre?1:0
 c.save();c.scale(-a.dir,1)
 if(mareado)c.rotate(.05*Math.sin(t*5))
 else if(corre)c.rotate(-.2)
 else if(golpea)c.translate(-34,0)
 else if(avisa)c.translate(9+2*Math.sin(t*40),0)
 const paso=Math.abs(a.walk||0)*(corre?9:6)
 c.rotate(!pose?.035*(a.walk||0):0)
 royal(c,pose,0,-paso,h+(pose?0:2*Math.sin(t*4)))
 // Lo lleva en el puño de atrás; mareado, colgando.
 const [x,y]=pose===2?[84,-108]:pose===1?[88,-112]:[-2,-112]
 afikoman(c,x,y-paso,.72)
 c.restore()
 if(mareado){
  c.font='26px sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#160e2d';c.fillStyle='#ffdb69'
  for(let i=0;i<3;i++){const u=t*5+i*2.094,x=46*Math.cos(u),y=-h-4+10*Math.sin(u);c.strokeText('✦',x,y);c.fillText('✦',x,y)}
 }
}
// Salto del trono al piso: del dibujo del fondo a la arena, en pantalla.
export function bajada(c,t,sombra){
 const u=Math.min(1,Math.max(0,(t-.45)/(BAJADA-.45))),y=385+(539-385)*u-150*Math.sin(Math.PI*u)
 if(u)sombra(640,539,70*u)
 royal(c,u&&u<1?1:0,640,y,250+15*u)
 if(!u)afikoman(c,640,262,.95,.8)
 else afikoman(c,734,y-128,.85)
}
// Vencido en el palacio: se agacha, salta y se escapa con el afikomán hacia el mar.
export function huida(c,d,x,y){
 const u=Math.min(1,Math.max(0,(d.t-.7)/.9)),k=Math.min(1,d.t/.3)*(1-Math.min(1,u*6))
 c.save();c.translate(x+(1480-x)*u*u,y-190*Math.sin(Math.PI*Math.min(1,u*1.1)));c.scale(u?-1:-d.dir,1)
 c.rotate(u?-.16:.1*k);c.scale(1,1-.18*k);royal(c,u?1:2,0,0,265);afikoman(c,u?100:96,-126,.8);c.restore()
}
