// GUARDA-01 · Seguir donde quedaste. Guarda la última zona y la retoma con C o tocando
// «Continuar»; si el navegador no deja guardar, el juego sigue igual.
// Uso: node continuar.cjs <pagina con __G> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const clock=()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}}
async function load(p){await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))}
const state=p=>p.evaluate(()=>({mode:__G.mode,chapter:__G.chapter,players:__G.heroes.length,who:__G.heroes.map(h=>h.i),score:__G.score}))
;(async()=>{const b=await chromium.launch()
{
 // Mismo contexto: el guardado sobrevive a recargar la página.
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(clock)
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await load(p)
 let s=await state(p)
 check(s.mode==='ready','sin partida guardada arranca en el selector')
 check(await p.evaluate(()=>!localStorage.getItem('rabbisLeonPartida')),'al principio no hay nada guardado')
 // Cooperativo con Shlomi como J1, hasta La arena.
 await p.keyboard.press('ArrowRight');await p.keyboard.press('Digit2');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(12);__step(5)})
 const before=await state(p)
 await load(p)
 if(out)await p.screenshot({path:`${out}/continuar.png`})
 check((await state(p)).mode==='ready','al recargar vuelve al selector')
 await p.keyboard.press('KeyC');await p.evaluate(()=>__step(10))
 s=await state(p)
 check(s.mode==='live'&&s.chapter===12,`con C retoma la zona guardada (${s.chapter})`)
 check(s.players===2&&JSON.stringify(s.who)===JSON.stringify(before.who),`con el mismo modo y los mismos personajes (${s.players}, ${s.who})`)
 // Tocar el botón también continúa.
 await load(p)
 await p.mouse.click(640,527);await p.evaluate(()=>__step(10))
 s=await state(p)
 check(s.mode==='live'&&s.chapter===12,'tocando «Continuar» también retoma')
 // «Jugar» arranca de cero y pisa el guardado al avanzar.
 await load(p)
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))
 s=await state(p)
 check(s.chapter===0&&s.players===1,'«Jugar solo» empieza una partida nueva')
 // Al terminar la campaña se borra.
 await p.evaluate(()=>{__G.enter(21);__G.foes.forEach(e=>{e.hp=0;e.dead=.001})})
 const fin=await p.evaluate(()=>{for(let i=0;i<3000&&__G.mode!=='finished';i++){__G.heroes.forEach(h=>{h.hp=120;h.inv=99});for(const e of __G.foes){if(e.hp<=0)continue;if(e.actHp||e.leader){e.pause=0;e.tired=0;e.mark=null;e.clk=null;e.inv=0;e.y=0;__G.hit(e,9999,e.dir)}else{e.hp=0;e.dead=.001}}__step(1)}return __G.mode})
 check(fin==='finished','termina la campaña')
 check(await p.evaluate(()=>!localStorage.getItem('rabbisLeonPartida')),'al terminar se borra el guardado')
 check(!errs.length,'sin errores '+errs.join(' '))
 await ctx.close()
}
{
 // Navegador que no deja guardar.
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(clock)
 await ctx.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('bloqueado')};Storage.prototype.getItem=()=>{throw new Error('bloqueado')}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await load(p)
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))
 await p.evaluate(()=>{__G.enter(5);__step(20)})
 const s=await state(p)
 check(s.mode==='live'&&s.chapter===5,'sin permiso para guardar, el juego sigue igual')
 await load(p)
 await p.keyboard.press('KeyC');await p.evaluate(()=>__step(5))
 check((await state(p)).mode==='ready','y C no hace nada')
 check(!errs.length,'sin errores '+errs.join(' '))
 await ctx.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
