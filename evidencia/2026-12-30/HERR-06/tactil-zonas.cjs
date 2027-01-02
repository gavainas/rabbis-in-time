// HERR-06 · Herramientas con pantalla táctil en zonas reales (hueco de QA-01).
// Muelle: soga y gancho. Mercado: lentes y grieta. Shushán: pañuelo, y con «Cambiar» se vuelve a los lentes.
// Uso: node evidencia/2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node tactil-zonas.cjs <pagina.html> [captura.png]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,shot]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const boton=nombre=>p.evaluate(nombre=>{const btn=[...document.querySelectorAll('#pad button')].find(x=>x.textContent===nombre);if(!btn||btn.hidden)return null;const r=btn.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}},nombre)
 const tocar=async nombre=>{const q=await boton(nombre);if(q){await p.touchscreen.tap(q.x,q.y);await p.evaluate(()=>__step(4))}return !!q}
 const calm=n=>p.evaluate(n=>{for(let k=0;k<n;k++){for(const e of __G.foes)if(!e.haman){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(1)}},n)
 const put=(x,z,dir=1)=>p.evaluate(([x,z,dir])=>{const h=__G.heroes[0];h.x=x;h.z=z;h.dir=dir;h.stun=0;h.hp=120;__step(2)},[x,z,dir])
 const T=()=>p.evaluate(()=>({have:[...__G.tools.have],sel:__G.tools.sel[0],lens:__G.tools.lens[0],scarf:__G.tools.scarf[0],points:__G.tools.points.map(q=>({k:q.kind,done:!!q.done,tool:q.tool}))}))

 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 // El arranque táctil desde el selector lo cubre la prueba EG-01; acá se arranca con Enter.
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 check(await p.evaluate(()=>__G.mode)==='live'&&await p.evaluate(()=>__G.chapter)===0,'arranca la campaña en el muelle')
 check(!(await boton('Objeto'))&&!(await boton('Cambiar')),'sin herramientas no se ven «Objeto» ni «Cambiar»')

 // Muelle: juntar la soga y bajar el toldo.
 await calm(5);await put(-2.4,1.5);await calm(4)
 check((await T()).have.join()==='soga','muelle: se junta la soga')
 check(!!(await boton('Objeto'))&&!(await boton('Cambiar')),'con una herramienta aparece «Objeto» y no «Cambiar»')
 await put(4.2-1.4,-2.2);await tocar('Objeto');await calm(4)
 check((await T()).points.find(q=>q.k==='gancho').done,'muelle: tocar «Objeto» baja el toldo con la soga')

 // Mercado: juntar los lentes, prenderlos y abrir la grieta.
 await p.evaluate(()=>__G.enter(1));await calm(10)
 await put(-2.6,1.4);await calm(4)
 let t=await T()
 check(t.have.join()==='soga,lentes'&&t.have[t.sel]==='lentes','mercado: se juntan los lentes y quedan elegidos')
 check(!!(await boton('Cambiar')),'con dos herramientas aparece «Cambiar»')
 await put(-4.2,-2.2);await tocar('Objeto');await calm(30)
 check((await T()).lens>0,'mercado: tocar «Objeto» prende los lentes')
 await tocar('Objeto');await calm(4)
 check((await T()).points.find(q=>q.k==='oculto').done,'mercado: tocar «Objeto» otra vez abre la grieta')

 // Shushán: el pañuelo queda elegido; con «Cambiar» se vuelve a los lentes.
 await p.evaluate(()=>__G.enter(4));await calm(10)
 await put(-3.6,1.5);await calm(4)
 t=await T()
 check(t.have.length===3&&t.have[t.sel]==='panuelo','Shushán: se junta el pañuelo y queda elegido')
 await tocar('Objeto');await calm(2)
 check((await T()).scarf,'Shushán: tocar «Objeto» se pone el pañuelo')
 await tocar('Cambiar');t=await T()
 check(t.have[t.sel]==='soga','«Cambiar» pasa a la herramienta siguiente (soga)')
 await tocar('Cambiar');t=await T()
 check(t.have[t.sel]==='lentes','«Cambiar» otra vez llega a los lentes')
 await p.evaluate(()=>{__G.tools.rest[0]=0});await tocar('Objeto');await calm(2)
 check((await T()).lens>0,'Shushán: con los lentes elegidos, «Objeto» los prende')
 if(shot)await p.screenshot({path:shot})
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
