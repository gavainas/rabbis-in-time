// Recorre las 22 zonas de León de Judá y guarda una captura de cada una con combate.
// Uso: node zonas.cjs <pagina.html> <carpeta>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
await p.keyboard.press('Digit2');await p.evaluate(()=>__step(30))
const names=await p.evaluate(()=>__G.places)
for(let i=0;i<names.length;i++){
 await p.evaluate(i=>{__G.enter(i);__G.heroes.forEach(a=>{a.hp=120;a.inv=99})},i)
 await p.evaluate(()=>__step(110))
 await p.screenshot({path:`${out}/z${String(i).padStart(2,'0')}.png`})
 console.log(i,names[i])
}
if(errs.length)console.log(errs)
await b.close()})()
