// EG-05 · Patada en el aire y aterrizaje. Salta (X), patea (Z) N cuadros después y registra cada cuadro.
// Uso: node salto.cjs <medir.html> <personaje 0|1> <cuadros hasta Z> <adelante|nada> [carpeta para capturas]
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,who='0',delay='20',mode='nada',shots]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
const box=await p.evaluate(()=>{const u=[...document.querySelectorAll('canvas')].at(-1).getBoundingClientRect();return [u.left,u.top,u.width,u.height]})
if(mode==='adelante')await p.keyboard.down('ArrowRight')
await p.keyboard.press('KeyX')
let x0=null,n=0
for(let k=0;k<+delay+40;k++){
 if(k===+delay)await p.keyboard.press('KeyZ')
 await p.evaluate(()=>__step(1))
 const h=(await p.evaluate(()=>__h()))[0]
 if(x0===null)x0=h.x
 console.log([k,'y',h.y.toFixed(2),'x',(h.x-x0).toFixed(3),'atk',h.atk.toFixed(3),'kind',h.kind,h.pending?'antes':'después','aterriza',(h.landed||0).toFixed(2)].join('\t'))
 if(shots&&k>=+delay-2)await p.screenshot({path:`${shots}/${String(n++).padStart(3,'0')}.png`,clip:{x:box[0],y:box[1],width:box[2],height:box[3]}})
}
await p.keyboard.up('ArrowRight')
console.log(errs.length?errs:'sin errores');await b.close()})()
