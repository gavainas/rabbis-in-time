// En coordenadas del contacto. El sentido pertenece al golpe, incluso en dúo.
export function impacto(c,b){
 const age=.6-b.t,kick=b.kind===2,cross=b.kind===1
 const u=age/(kick?.26:.18)
 if(u>=1)return
 c.save()
 c.globalAlpha*=Math.min(1,(1-u)*2)
 c.scale(b.dir,1)
 c.rotate(kick?-.31:cross?.13:-.09)
 const size=(kick?1.24:cross?1:.8)*(.8+.3*Math.sin(Math.PI*u))
 c.scale(size,size)
 const tone=b.actor===1?'#54fff3':b.s==='¡OY!'?'#ff7363':'#ffda47'
 const edge=b.actor===1?'#065183':'#b13021'
 function paint(d,color,w=0){
  const p=new Path2D(d)
  if(w){c.lineJoin='round';c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
  c.fillStyle=color;c.fill(p)
 }
 if(kick){
  paint('M-88 15Q-18 52 39 0Q12 65 -88 15',tone,3)
  paint('M-68 25Q-15 48 30 12Q-5 53 -68 25','#fff')
 }
 for(let i=-2;i<=2;i++){
  c.save()
  c.rotate(i*.58)
  c.translate(19+u*(i%2?48:64),0)
  paint('M0 0L16 -3L25 0L14 3Z',i%2?tone:'#fff',2)
  c.restore()
 }
 c.scale(1-u*.73,1-u*.73)
 paint('M-52 1L-15 -9L-24 -32L-5 -17L9 -52L13 -14L48 -27L22 -4L55 7L14 10L23 35L0 18L-21 44L-15 12Z',tone,4)
 paint('M-30 0L-6 -6L5 -25L8 -5L31 2L6 6L-9 24L-6 6Z','#fff')
 c.restore()
}
