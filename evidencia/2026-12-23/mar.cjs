// EG-11 · Cruce del Mar Rojo: apertura, camino y llegada, en individual y cooperativo.
// Uso: node mar.cjs <pagina.html> <carpeta>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
for(const coop of [false,true]){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(30))
 await p.evaluate(()=>{__G.enter(3);__G.heroes.forEach(a=>{a.hp=120;a.inv=99})})
 const seen=[],notes=[];let shot=0,bonus=0,last=await p.evaluate(()=>__G.score)
 await p.keyboard.down('ArrowRight');if(coop)await p.keyboard.down('KeyD')
 for(let k=0;k<420;k++){
  await p.evaluate(()=>__step(1))
  const s=await p.evaluate(()=>({ch:__G.chapter,score:__G.score,notice:__G.notice,mode:__G.mode,x:__G.heroes.map(a=>a.x)}))
  if(seen.at(-1)!==s.ch)seen.push(s.ch)
  if(s.notice&&notes.at(-1)!==s.notice)notes.push(s.notice)
  if(s.score-last>=2000)bonus++;last=s.score
  if(out&&k%10===0&&k>=60&&k<=200)await p.screenshot({path:`${out}/${coop?'coop':'solo'}-${String(shot++).padStart(2,'0')}.png`})
  if(s.ch>3&&k>200)break
 }
 console.log(coop?'cooperativo':'individual','capítulos',JSON.stringify(seen),'bonus del cruce',bonus,'avisos',JSON.stringify(notes))
 if(errs.length)console.log(errs)
 await p.close()
}
await b.close()})()
