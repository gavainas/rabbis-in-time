// Teclado de J1 jugando solo (pedido de Gabriel, 30/12): flechas, Z golpe, X salto, C agarre, A poder, S objeto,
// D cambiar y Enter pausa. De a dos, A S D siguen moviendo a J2.
// Uso: node evidencia/2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node teclas-solo.cjs <pagina.html>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
  await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=.001};__step(2)})
  return {p,ctx,errs}
 }
 const tap=async(p,k)=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))}

 // Solo.
 let {p,ctx,errs}=await partida(false)
 check(await p.evaluate(()=>__G.heroes.length===1&&__G.mode==='live'),'solo: arranca con Enter en el muelle')
 // A: poder.
 await p.evaluate(()=>{const h=__G.heroes[0];h.mp=100;h.x=0;h.z=0})
 await tap(p,'KeyA');await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.heroes[0].mp<100),'solo: A usa el poder')
 const x0=await p.evaluate(()=>__G.heroes[0].x);await tap(p,'KeyD')
 check(Math.abs(await p.evaluate(()=>__G.heroes[0].x)-x0)<.05,'solo: D no mueve al personaje')
 // S y D: objeto y cambiar.
 await p.evaluate(()=>{for(const t of ['soga','lentes'])if(!__G.tools.have.includes(t))__G.tools.have.push(t);__G.tools.sel[0]=1;__G.tools.rest[0]=0;const h=__G.heroes[0];h.x=0;h.z=1;__step(2)})
 await tap(p,'KeyS')
 check(await p.evaluate(()=>__G.tools.lens[0]>0),'solo: S usa el objeto (prende los lentes)')
 await tap(p,'KeyD')
 check(await p.evaluate(()=>__G.tools.sel[0]===0),'solo: D cambia de objeto')
 check(await p.evaluate(()=>__G.tools.useKey)==='S','solo: los carteles de objeto dicen S')
 // Enter: pausa y sigue.
 await tap(p,'Enter')
 check(await p.evaluate(()=>__G.mode)==='pause','solo: Enter pausa')
 await tap(p,'Enter')
 check(await p.evaluate(()=>__G.mode)==='live','solo: Enter otra vez sigue')
 await tap(p,'Escape');check(await p.evaluate(()=>__G.mode)==='pause','solo: Esc también pausa');await tap(p,'Escape')
 // Las teclas de antes siguen andando.
 await p.evaluate(()=>{__G.heroes[0].mp=100})
 await tap(p,'KeyV');await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.heroes[0].mp<100),'solo: V sigue usando el poder')
 check(!errs.length,'solo: sin errores '+errs.join(' '))
 await ctx.close()

 // De a dos: A S D mueven a J2 y no usan nada de J1.
 ;({p,ctx,errs}=await partida(true))
 check(await p.evaluate(()=>__G.heroes.length===2),'de a dos: arranca con dos jugadores')
 await p.evaluate(()=>{const [a,b]=__G.heroes;a.mp=100;b.x=0;b.z=0;__step(2)})
 const bx=await p.evaluate(()=>__G.heroes[1].x)
 await p.keyboard.down('KeyA');await p.evaluate(()=>__step(20));await p.keyboard.up('KeyA');await p.evaluate(()=>__step(2))
 check(await p.evaluate(bx=>__G.heroes[1].x<bx-.3,bx),'de a dos: A mueve a J2 a la izquierda')
 check(await p.evaluate(()=>__G.heroes[0].mp===100),'de a dos: A no usa el poder de J1')
 check(await p.evaluate(()=>__G.tools.useKey)==='B / K','de a dos: los carteles de objeto dicen B / K')
 await tap(p,'Enter');check(await p.evaluate(()=>__G.mode)==='pause','de a dos: Enter pausa')
 check(!errs.length,'de a dos: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
