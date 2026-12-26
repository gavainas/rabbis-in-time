// EG-15 · Aviso de victoria al final de la campaña, con pantalla táctil y con teclado.
// Uso: node victoria.cjs <pagina con __G> [captura.jpg]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,shot]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
for(const touch of [true,false]){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,hasTouch:touch})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
  const draw=CanvasRenderingContext2D.prototype.fillText;window.labels=new Set()
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){window.labels.add(t);return draw.call(this,t,...a)}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 const box=await p.locator('canvas').last().boundingBox()
 const tap=(x,y)=>p.touchscreen.tap(box.x+box.width*x/1280,box.y+box.height*y/720)
 // v0.12: el menú nuevo se recorre con Enter también en la página táctil.
 await p.keyboard.press('Enter')
 await p.evaluate(()=>__step(20))
 const last=await p.evaluate(()=>__G.places.length-1)
 await p.evaluate(last=>{__G.enter(last)},last)
 let mode
 for(let k=0;k<3000;k++){
  await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1)})
  mode=await p.evaluate(()=>__G.mode);if(mode==='finished')break
 }
 await p.evaluate(()=>{window.labels.clear();__step(30)})
 const labels=await p.evaluate(()=>[...window.labels])
 const label=touch?'TOCÁ':'ENTER'
 check(mode==='finished',`${touch?'táctil':'teclado'}: la campaña termina en «finished»`)
 check(labels.includes('¡VOLVIMOS A CASA!')&&labels.includes('VOLVER AL MENÚ'),`${touch?'táctil':'teclado'}: aparece «¡VOLVIMOS A CASA!»`)
 check(labels.includes('TOCÁ')||labels.includes('ENTER'),`${touch?'táctil':'teclado'}: el botón indica cómo confirmar (TOCÁ o ENTER)`)
 check(!labels.some(l=>l.startsWith('AVANZÁ')),`${touch?'táctil':'teclado'}: la pantalla final no pide avanzar`)
 if(shot&&touch)await p.screenshot({path:shot,quality:85})
 await p.keyboard.press('Enter')
 await p.evaluate(()=>{window.labels.clear();__step(30)})
 check(await p.evaluate(()=>__G.mode)==='ready',`${touch?'táctil':'teclado'}: ${touch?'tocar':'Enter'} vuelve al selector`)
 check(!errs.length,`${touch?'táctil':'teclado'}: sin errores ${errs.join(' ')}`)
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
