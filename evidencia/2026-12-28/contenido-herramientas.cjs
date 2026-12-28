// HERR-02 · Contenido de las herramientas en Egipto y Shushán (visor de ChatGPT unificado con los lentes).
// Uso: node ../2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node contenido-herramientas.cjs <pagina.html> [carpeta-capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,shots]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const clock=()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});await ctx.addInitScript(clock)
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const tap=async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))}
 // Sin guardias, para mirar solo las herramientas.
 const enter=i=>p.evaluate(i=>{__G.enter(i);for(let k=0;k<30;k++){for(const e of __G.foes)if(!e.haman){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(1)}},i)
 // Avanza sin guardias que molesten (Hamán queda).
 const calm=n=>p.evaluate(n=>{for(let k=0;k<n;k++){for(const e of __G.foes)if(!e.haman){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(1)}},n)
 const put=(x,z,dir=1)=>p.evaluate(([x,z,dir])=>{const h=__G.heroes[0];h.x=x;h.z=z;h.dir=dir;h.stun=0;h.hp=Math.max(h.hp,100);__step(1)},[x,z,dir])
 const pts=()=>p.evaluate(()=>__G.tools.points.map(q=>({k:q.kind,t:q.tool,done:q.done})))

 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))

 // Muelle: soga y toldo.
 check((await pts()).some(q=>q.k==='regalo'&&q.t==='soga'),'el muelle tiene la soga')
 await put(-2.4,1.5);await p.evaluate(()=>__step(4))
 check(await p.evaluate(()=>__G.tools.have.join())==='soga','se junta la soga en el muelle')
 await put(.5,-2.2,1);await tap('KeyB')
 check((await pts()).find(q=>q.k==='gancho').done,'la soga baja el toldo del muelle')

 // Mercado: lentes, grieta y casete.
 await enter(1)
 await put(-2.6,1.4);await p.evaluate(()=>__step(4))
 check(await p.evaluate(()=>__G.tools.have.includes('lentes')),'se juntan los lentes en el mercado')
 await put(-4.2,-2);await tap('KeyB')
 check(await p.evaluate(()=>__G.tools.lens[0]>0),'B prende los lentes')
 await p.evaluate(()=>__step(30))
 check(await p.evaluate(()=>__G.tools.points.find(q=>q.look==='grieta').show>.9),'con los lentes aparece la grieta del muro')
 if(shots){await put(2.5,.8);await p.evaluate(()=>__step(1));await p.screenshot({path:shots+'/grieta.png'});await put(-4.2,-2)}
 const before=await p.evaluate(()=>({s:__G.score,mp:__G.heroes[0].mp}))
 await p.evaluate(()=>{__G.heroes[0].mp=0;__step(1)})
 await tap('KeyB');await p.evaluate(()=>__step(12))
 const after=await p.evaluate(()=>({s:__G.score,mp:__G.heroes[0].mp,done:__G.tools.points.find(q=>q.look==='grieta').done,n:__G.notice}))
 check(after.done&&after.s-before.s>=1000,'B abre la grieta y el casete suma 1000 puntos')
 check(after.mp>=100,'el casete llena el poder')
 check(/CASETE/.test(after.n),'aparece el aviso del casete')
 if(shots)await p.screenshot({path:shots+'/casete.png'})
 check(await p.evaluate(()=>__G.tools.points.every(q=>!q.bloquea)),'nada bloquea la salida del mercado')

 // Calles de Shushán: pañuelo y humo.
 await enter(4)
 await put(1.4,-1.3);await calm(1);const h0=await p.evaluate(()=>__G.heroes[0].hp)
 await calm(70)
 check(await p.evaluate(h0=>__G.heroes[0].hp<h0,h0),'el humo de los faroles resta vida sin pañuelo')
 await put(-3.6,1.5);await p.evaluate(()=>__step(4))
 check(await p.evaluate(()=>__G.tools.have.includes('panuelo')),'se junta el pañuelo en Shushán')
 check(await p.evaluate(()=>__G.tools.have[__G.tools.sel[0]]==='panuelo'),'el pañuelo queda elegido al juntarlo')
 await tap('KeyB');await put(1.4,-1.3);const h1=await p.evaluate(()=>__G.heroes[0].hp)
 await calm(70)
 check(await p.evaluate(h1=>__G.heroes[0].hp===h1,h1),'con el pañuelo el humo no resta vida')

 // Puerta del rey: estandarte con comida.
 await enter(5)
 const loot0=await p.evaluate(()=>__G.loot.length)
 await p.evaluate(()=>{const T=__G.tools;T.sel[0]=T.have.indexOf('soga')})
 await put(.5,-2.2,1);await tap('KeyB')
 check((await pts()).find(q=>q.k==='gancho').done&&await p.evaluate(l=>__G.loot.length>l,loot0),'la soga baja el estandarte y cae comida')

 // Patio de Hamán: los lentes ya no reaparecen y marcan al verdadero.
 await enter(6)
 check(!(await pts()).some(q=>q.k==='regalo'),'en el patio no reaparecen los lentes que ya tenés')
 check(await p.evaluate(()=>!!__G.corte&&__G.corte.real.hp>0),'Hamán llega al patio')
 await p.evaluate(()=>{const T=__G.tools;T.sel[0]=T.have.indexOf('lentes');T.rest[0]=0})
 await put(-5,1.8,1);await tap('KeyB');await p.evaluate(()=>__step(3))
 check(await p.evaluate(()=>__G.tools.lens[0]>0),'los lentes se prenden en el patio')
 if(shots)await p.screenshot({path:shots+'/haman.png'})
 check(!errs.length,'sin errores '+errs.join(' '))

 // «Solo jefes» o «Práctica» en el patio, sin lentes: se pueden juntar ahí.
 await p.evaluate(()=>{__G.tools.have.length=0;__G.enter(6);__step(2)})
 check((await pts()).some(q=>q.k==='regalo'&&q.t==='lentes'),'sin lentes, el patio los ofrece')

 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
