// PROG-03 · Reproductor de transiciones entre zonas.
// Una transición es una lista de cuadros con imagen fija local (un <img> del documento) y un cartel.
// - Omisión: Enter, toque o un golpe la terminan de inmediato.
// - Pausa: Esc o perder el foco la congelan; no corre el tiempo ni pasa nada en la zona.
// - Recurso ausente: un cuadro cuya imagen falta o no cargó se saltea; si no queda ninguno, la transición
//   termina sola en el primer cuadro y el juego sigue a la zona siguiente sin trabarse.
// - Retorno seguro: al terminar devuelve la zona de destino una sola vez (hecho pasa a true y no vuelve).
// El juego entra a esa zona con su función de siempre, así que el guardado ocurre una sola vez.

const FUNDIDO=.45   // segundos de fundido a negro al principio y al final de cada cuadro

export function imagenLista(id){
 const img=typeof document!=='undefined'&&document.getElementById(id)
 return img&&img.complete&&img.naturalWidth>0?img:null
}

export function nuevaTransicion(cuadros,destino,hay=imagenLista){
 const validos=cuadros.filter(q=>hay(q.img))
 return {cuadros:validos,faltan:cuadros.length-validos.length,i:0,t:0,destino,pausa:false,hecho:false,entregado:false}
}

export function omitir(tr){if(tr)tr.hecho=true}
export function pausar(tr,v=!tr.pausa){if(tr&&!tr.hecho)tr.pausa=v}

// Avanza el reloj. Devuelve la zona de destino exactamente una vez, cuando termina; si no, null.
export function moverTransicion(tr,d){
 if(!tr||tr.entregado)return null
 if(!tr.hecho&&!tr.pausa){
  const q=tr.cuadros[tr.i]
  if(!q)tr.hecho=true
  else{tr.t+=d;if(tr.t>=q.dur){tr.i++;tr.t=0;if(tr.i>=tr.cuadros.length)tr.hecho=true}}
 }
 if(!tr.hecho)return null
 tr.entregado=true
 return tr.destino
}

export function dibujarTransicion(c,tr,W,H,txt,tocar,hay=imagenLista){
 c.save()
 c.fillStyle='#000';c.fillRect(0,0,W,H)
 const q=tr.cuadros[Math.min(tr.i,tr.cuadros.length-1)],img=q&&hay(q.img)
 if(img){
  const u=Math.min(1,tr.t/q.dur)
  // Imagen fija con un acercamiento lento, recortada para cubrir la pantalla.
  const k=Math.max(W/img.naturalWidth,H/img.naturalHeight)*(1.04+.05*u)
  const w=img.naturalWidth*k,h=img.naturalHeight*k
  c.globalAlpha=Math.min(1,tr.t/FUNDIDO,(q.dur-tr.t)/FUNDIDO)
  c.drawImage(img,(W-w)/2-(q.paneo||0)*u*40,(H-h)/2,w,h)
  c.globalAlpha=1
  // Bandas de cine y cartel.
  c.fillStyle='#000';c.fillRect(0,0,W,58);c.fillRect(0,H-92,W,92)
  if(q.texto)txt(q.texto,W/2,H-38,34,'#ffd24a','center','A',6)
 }
 txt((tocar?'TOCÁ':'ENTER')+'   SALTEAR',W-36,36,20,'#ffffffb0','right','B')
 if(tr.pausa){
  c.fillStyle='#09061cb8';c.fillRect(0,0,W,H)
  txt('PAUSA',W/2,H/2,58,'#fff','center','A',6)
  txt('Esc  /  ENTER   CONTINUAR',W/2,H/2+52,22,'#fff','center','B')
 }
 c.restore()
}
