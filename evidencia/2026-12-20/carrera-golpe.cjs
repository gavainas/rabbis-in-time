// EG-04 · Carrera a combo: corre hacia la derecha y pulsa Z sin soltar la flecha.
// Reloj controlado (1/60 s por paso) para comparar cuadro a cuadro.
// Uso: node carrera-golpe.cjs <Leon.html> <carpeta> [personaje 0|1] [cuadros de carrera] [cuadros tras Z] [mantener|soltar]
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,out,who='0',runN='22',afterN='30',mode='mantener']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
const box=await p.evaluate(()=>{const u=[...document.querySelectorAll('canvas')].at(-1).getBoundingClientRect();return [u.left,u.top,u.width,u.height]})
await p.keyboard.down('ArrowRight');await p.evaluate(n=>__step(n),+runN)
for(let k=-4;k<+afterN;k++){
 if(k===0){
  if(mode==='soltar')await p.keyboard.up('ArrowRight')
  await p.keyboard.press('KeyZ')
 }
 await p.evaluate(()=>__step(1))
 await p.screenshot({path:`${out}/${String(k+4).padStart(3,'0')}.png`,clip:{x:box[0],y:box[1],width:box[2],height:box[3]}})
}
await p.keyboard.up('ArrowRight')
console.log(errs.length?errs:'sin errores');await b.close()})()
