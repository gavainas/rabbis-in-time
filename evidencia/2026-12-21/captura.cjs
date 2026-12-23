// EG-05 · Captura la salida de la patada del combo mantenido, con reloj controlado y azar con semilla.
// Uso: node captura.cjs <Leon.html> <carpeta> <personaje 0|1> <adelante|atras> <primer cuadro> <cuadros>
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,out,who='0',mode='adelante',from='40',count='30']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
const box=await p.evaluate(()=>{const u=[...document.querySelectorAll('canvas')].at(-1).getBoundingClientRect();return [u.left,u.top,u.width,u.height]})
await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(14))
await p.keyboard.down('KeyZ')
let n=0
for(let k=0;k<+from+ +count;k++){
 if(mode==='atras'&&k===2){await p.keyboard.up('ArrowRight');await p.keyboard.down('ArrowLeft')}
 await p.evaluate(()=>__step(1))
 if(k>=+from)await p.screenshot({path:`${out}/${String(n++).padStart(3,'0')}.png`,clip:{x:box[0],y:box[1],width:box[2],height:box[3]}})
}
console.log('ok',n);await b.close()})()
