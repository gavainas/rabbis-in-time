// Un visor compartido por los dos jugadores. La carga sólo afecta el muro.
export function nuevoVisor(){
 return {activo:false,mecha:0,abierto:false,onda:0}
}
export function cercaDelMuro(heroes){
 return heroes.some(a=>a.hp>0 && Math.abs(a.x)<1.35 && a.z<-1.65 && a.y<.2)
}
export function usarVisor(v,mercado,heroes){
 if(v.abierto||v.mecha)return
 if(mercado&&v.activo&&cercaDelMuro(heroes))v.mecha=.7
 else v.activo=!v.activo
}
export function avanzarVisor(v,d){
 v.onda=Math.max(0,v.onda-d)
 if(!v.mecha)return false
 v.mecha=Math.max(0,v.mecha-d)
 if(v.mecha)return false
 v.abierto=true
 v.activo=false
 v.onda=.65
 return true
}
export function muro(c,v,x,time){
 if(!v.activo&&!v.abierto)return
 c.save()
 c.translate(x,393)
 c.lineJoin='round'
 c.lineWidth=4
 c.strokeStyle='#fff6aa'
 c.shadowColor='#ff3400'
 c.shadowBlur=10
 if(v.abierto){
  const hueco=new Path2D('M-56 -22L-22 -30L-9 -24L38 -29L57 -10L49 11L56 22L17 27L-43 25L-59 8Z')
  c.fillStyle='#24152e'
  c.fill(hueco);c.stroke(hueco)
  // Casete del lado B.
  c.fillStyle='#ffbe52';c.fillRect(-25,-16,50,32)
  c.fillStyle='#341638';c.fillRect(-20,-9,40,13)
  c.fillStyle='#fffada'
  for(const i of [-12,12]){c.beginPath();c.arc(i,-3,4,0,7);c.fill()}
  if(v.onda){
   const t=1-v.onda/.65
   c.globalAlpha=1-t
   for(let j=0;j<15;j++){
    const a=j*2.4
    c.fillRect(Math.cos(a)*120*t,Math.sin(a)*90*t+100*t*t,10,8)
   }
  }
 }else{
  c.stroke(new Path2D('M-76 -20L-55 0L-44 -9L-18 4M-55 0L-62 21M17 0L40 15L56 -6L74 0M40 15L42 25'))
  c.beginPath();c.arc(0,0,23+3*Math.sin(time*7),0,7);c.stroke()
  if(v.mecha){
   c.fillStyle='#240d22';c.fillRect(-21,-13,42,26)
   c.fillStyle='#ffec69';c.fillRect(-18,-5,36*v.mecha/.7,10)
  }
 }
 c.restore()
}
export function filtro(c,v,real,X,Y){
 if(!v.activo)return
 c.save()
 c.fillStyle='#c300163d';c.fillRect(0,0,1280,670)
 const borde=c.createRadialGradient(640,340,212,640,340,730)
 borde.addColorStop(0,'#89001800');borde.addColorStop(1,'#610016c9')
 c.fillStyle=borde;c.fillRect(0,0,1280,670)
 if(real&&real.hp>0&&!real.fly&&!real.caught){
  c.translate(X(real),Y(real))
  c.strokeStyle='#fff8a8';c.lineWidth=5;c.shadowColor='#380d18';c.shadowBlur=6
  c.beginPath();c.ellipse(0,0,74,17,0,0,7);c.stroke()
  c.stroke(new Path2D('M-24 -12L0 9L24 -12'))
 }
 c.restore()
}
