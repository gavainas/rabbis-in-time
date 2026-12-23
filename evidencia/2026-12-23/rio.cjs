// EG-10 · Sol y reflejo con el héroe en los dos extremos del muelle.
// Uso: node rio.cjs <pagina.html> <carpeta>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
await p.keyboard.press('Enter');await p.evaluate(()=>__step(30))
for(const x of [-7,0,7]){
 for(let k=0;k<90;k++)await p.evaluate(x=>{const G=__G;G.foes.forEach(e=>{e.x=40;e.cd=99});G.heroes[0].x=x;G.heroes[0].inv=99;__step(1)},x)
 await p.screenshot({path:`${out}/rio${x}.png`})
}
await b.close()})()
