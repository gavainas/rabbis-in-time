// HERR-05 · Herramientas con pausa, reintento y J2 (huecos que dejó QA-01).
// Uso: node evidencia/2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node pausa-j2.cjs <pagina.html>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const tap=async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))}
 const calm=n=>p.evaluate(n=>{for(let k=0;k<n;k++){for(const e of __G.foes){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(1)}},n)
 const put=(id,x,z,dir=1)=>p.evaluate(([id,x,z,dir])=>{const h=__G.heroes[id];h.x=x;h.z=z;h.dir=dir;h.stun=0;h.hp=Math.max(h.hp,100);__step(1)},[id,x,z,dir])
 const T=()=>p.evaluate(()=>{const t=__G.tools;return {have:[...t.have],sel:[...t.sel],lens:[...t.lens],scarf:[...t.scarf],points:t.points.map(q=>({k:q.kind,done:q.done,key:q.key}))}})

 // Cooperativo (tecla 2), con las tres herramientas.
 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Digit2');await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.heroes.length)===2,'arranca de a dos')
 await p.evaluate(()=>{for(const t of ['soga','lentes','panuelo'])if(!__G.tools.have.includes(t))__G.tools.have.push(t)})

 // J2 cambia con L y usa con K, sin tocar la elección de J1.
 await p.evaluate(()=>__G.enter(1));await calm(20)
 await tap('KeyL');await tap('KeyL')
 let t=await T()
 check(t.sel[1]===2&&t.sel[0]===0,'L cambia la herramienta de J2 sin tocar la de J1')
 await tap('KeyL');t=await T()
 check(t.sel[1]===0,'L vuelve a la primera después de la última '+JSON.stringify(t))
 await tap('KeyL')
 await put(1,-4.2,-2);await tap('KeyK')
 t=await T()
 check(t.lens[1]>0&&t.lens[0]===0,'K prende los lentes de J2 '+JSON.stringify(t))
 await calm(20)
 check(await p.evaluate(()=>__G.tools.points.find(q=>q.look==='grieta').show>.9),'con los lentes de J2 aparece la grieta para los dos')
 await tap('KeyK');await calm(4)
 check((await T()).points.find(q=>q.k==='oculto').done,'J2 abre la grieta con K')

 // Pausa: los lentes no se gastan mientras el juego está en pausa.
 await p.evaluate(()=>__G.enter(4));await calm(20)
 await p.evaluate(()=>{const t=__G.tools;t.sel[0]=t.have.indexOf('lentes');t.rest[0]=0})
 await put(0,-2,1);await tap('KeyB')
 const l0=(await T()).lens[0]
 await tap('Escape')
 check(await p.evaluate(()=>__G.mode)==='pause','Esc pone la pausa')
 await p.evaluate(()=>__step(120))
 const l1=(await T()).lens[0]
 check(l0>0&&Math.abs(l1-l0)<.1,`los lentes no se gastan en pausa (${l0.toFixed(2)} → ${l1.toFixed(2)})`)
 await tap('KeyB');await p.evaluate(()=>__step(3))
 check((await T()).lens[0]===l1,'B no hace nada durante la pausa')
 await tap('Escape');await p.evaluate(()=>__step(30))
 check((await T()).lens[0]<l1,'al volver de la pausa los lentes siguen corriendo')

 // Humo en pausa: no resta vida.
 await p.evaluate(()=>{const t=__G.tools;t.scarf[0]=false})
 await put(0,1.4,-1.3);await calm(1)
 await tap('Escape');const h0=await p.evaluate(()=>__G.heroes[0].hp);await p.evaluate(()=>__step(120))
 check(await p.evaluate(h0=>__G.heroes[0].hp===h0,h0),'el humo no resta vida en pausa')
 await tap('Escape')

 // Reintento: al perder y reintentar, las herramientas se conservan y la zona vuelve a empezar.
 await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)})
 const lost=await p.evaluate(()=>__G.mode)
 check(lost==='lost','perder los dos lleva a la pantalla de derrota')
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))
 t=await T()
 check(await p.evaluate(()=>__G.mode)==='live'&&await p.evaluate(()=>__G.chapter)===4,'Enter reintenta la misma zona')
 check(t.have.join()==='soga,lentes,panuelo','las herramientas se conservan al reintentar '+t.have.join())
 check(t.lens.every(v=>v===0)&&t.scarf.every(v=>!v),'al reintentar, los lentes y el pañuelo arrancan apagados')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
