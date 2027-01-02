// Pésaj · La salida apurada (DESAFIOS-TEMATICOS.md)
// Tres carros trabados en el callejón del mercado. Dibujo provisorio por código:
// las marcas de ruedas en el piso muestran por dónde puede ir cada carro.
const ink='#0b0e29',gold='#ffcc49',cream='#fff5df',wood='#9a5b2e',dark='#5e3518'
export const cell=(col,row)=>({x:.2+1.5*col,z:-1.8+1.2*row})
function box(c,X,Y,k,cart,time){
 const cells=[];for(let i=0;i<cart.len;i++)cells.push(cell(cart.axis==='x'?cart.show+i:cart.col,cart.axis==='z'?cart.show+i:cart.row))
 const xs=cells.map(X),ys=cells.map(Y)
 const l=Math.min(...xs)-50,r=Math.max(...xs)+50,b=Math.max(...ys),t=Math.min(...ys)
 const h=cart.id==='family'?78:cart.id==='big'?92:60
 c.fillStyle='#00000040';c.beginPath();c.ellipse((l+r)/2,b+4,(r-l)/2,10+(b-t)/2,0,0,7);c.fill()
 // Caja.
 c.fillStyle=cart.id==='family'?'#c98a4a':cart.id==='big'?wood:'#7d5a8a';c.strokeStyle=ink;c.lineWidth=3
 c.beginPath();c.moveTo(l,b-18);c.lineTo(r,b-18);c.lineTo(r-6,t-h);c.lineTo(l+6,t-h);c.closePath();c.fill();c.stroke()
 c.strokeStyle=dark;c.lineWidth=2
 for(let y=t-h+16;y<b-20;y+=16){c.beginPath();c.moveTo(l+8,y);c.lineTo(r-8,y);c.stroke()}
 // Ruedas.
 c.fillStyle=dark;c.strokeStyle=ink;c.lineWidth=3
 for(const wx of [l+20,r-20]){c.beginPath();c.arc(wx,b-12,13,0,7);c.fill();c.stroke()}
 // Carga: la masa sin leudar envuelta en el carro de la familia.
 if(cart.id==='family'){
  c.fillStyle=cream;for(let i=0;i<3;i++){c.beginPath();c.ellipse(l+30+i*((r-l-60)/2),t-h-6,24,9,0,0,7);c.fill();c.stroke()}
 }
 if(cart.id==='big'){c.fillStyle='#d9b26a';c.fillRect(l+12,t-h-26,r-l-24,22);c.strokeRect(l+12,t-h-26,r-l-24,22)}
 if(cart.bump>0){c.save();c.globalAlpha=cart.bump/.3;c.strokeStyle='#ff6a5a';c.lineWidth=5;c.strokeRect(l-4,t-h-4,r-l+8,b-t+h-10);c.restore()}
 return {cx:(l+r)/2,top:t-h}
}
// MG-03: un carro suelto en (x,z) del mundo, para el desafío de empujar (desafios.js).
export function dibujarCarro(c,X,Y,x,z,time){box(c,X,Y,null,{id:'family',axis:'x',len:2,row:(z+1.8)/1.2,show:(x-.95)/1.5,bump:0},time)}
export function drawCarts(c,k,time,X,Y,txt,near){
 if(!k)return
 // Marcas de ruedas: la franja por la que puede rodar cada carro.
 c.save();c.setLineDash([10,10]);c.lineWidth=4;c.strokeStyle='#5a3a2288'
 for(const cart of k.carts){
  const a=cell(cart.axis==='x'?cart.min:cart.col,cart.axis==='z'?cart.min:cart.row)
  const b=cell(cart.axis==='x'?cart.max+cart.len-1:cart.col,cart.axis==='z'?cart.max+cart.len-1:cart.row)
  for(const o of [-18,18]){c.beginPath();c.moveTo(X(a)+(cart.axis==='z'?o:0),Y(a)+(cart.axis==='x'?o/3:0));c.lineTo(X(b)+(cart.axis==='z'?o:0),Y(b)+(cart.axis==='x'?o/3:0));c.stroke()}
 }
 c.restore()
 // Cajones fijos.
 for(const w of k.walls){const p=cell(w.col,w.row),x=X(p),y=Y(p)
  c.fillStyle='#6b5040';c.strokeStyle=ink;c.lineWidth=3;c.fillRect(x-44,y-70,88,64);c.strokeRect(x-44,y-70,88,64)
  c.beginPath();c.moveTo(x-44,y-70);c.lineTo(x+44,y-6);c.moveTo(x+44,y-70);c.lineTo(x-44,y-6);c.stroke()}
 // Poste para deshacer.
 const u=k.undoAt,ux=X(u),uy=Y(u)
 c.fillStyle='#3a2a52';c.fillRect(ux-6,uy-120,12,120);c.fillStyle=gold;c.strokeStyle=ink;c.lineWidth=3
 c.beginPath();c.arc(ux,uy-130,18,0,7);c.fill();c.stroke()
 c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.arc(ux,uy-130,9,-.5,3.6);c.stroke()
 c.beginPath();c.moveTo(ux+4,uy-142);c.lineTo(ux+9,uy-132);c.lineTo(ux-1,uy-132);c.fillStyle=ink;c.fill()
 if(near==='undo'&&!k.done)txt('C · DESHACER',ux,uy-162,16,gold,'center','B',4)
 // Carros de atrás hacia adelante.
 const order=[...k.carts].sort((p,q)=>(p.row+(p.axis==='z'?p.len:1))-(q.row+(q.axis==='z'?q.len:1)))
 for(const cart of order){
  const o=box(c,X,Y,k,cart,time)
  if(near===cart.id&&!k.done)txt('C · MOVER',o.cx,o.top-40,16,gold,'center','B',4)
 }
}
