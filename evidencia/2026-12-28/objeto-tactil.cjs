// HERR-03 · En táctil, el botón «Objeto» aparece recién con una herramienta.
// Uso: node ../2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node objeto-tactil.cjs <pagina.html>
const {chromium,devices}=require('/opt/node-tools/node_modules/playwright')
const [file]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const visible=()=>p.evaluate(()=>{const btn=[...document.querySelectorAll('#pad button')].find(x=>x.textContent==='Objeto');return !!btn&&!btn.hidden})
 await p.goto('file://'+file+'#herramientas');await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 check(!(await visible()),'sin herramientas el botón «Objeto» no se ve')
 await p.evaluate(()=>{const h=__G.heroes[0];h.x=-1.6;h.z=1.8;__step(8)})
 check(await p.evaluate(()=>__G.tools.have.length)===1,'se junta la soga')
 check(await visible(),'con una herramienta aparece el botón «Objeto»')
 const box=await p.evaluate(()=>{const btn=[...document.querySelectorAll('#pad button')].find(x=>x.textContent==='Objeto');const r=btn.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})
 await p.evaluate(()=>{const h=__G.heroes[0];h.x=-1.8;h.z=-2;h.dir=1})
 await p.touchscreen.tap(box.x,box.y);await p.evaluate(()=>__step(6))
 check(await p.evaluate(()=>__G.tools.points.find(q=>q.kind==='gancho').done),'tocarlo usa la soga contra el gancho')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
