// HERR-01 · Herramientas: soga, lentes y pañuelo, en la sala de prueba (Leon.html#herramientas).
// Uso: node build-herramientas.cjs <repo> <pagina.html> && node herramientas.cjs <pagina.html> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const clock=()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});await ctx.addInitScript(clock)
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const tap=async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))}
 const put=(x,z,dir=1)=>p.evaluate(([x,z,dir])=>{const h=__G.heroes[0];h.x=x;h.z=z;h.dir=dir;h.stun=0;__step(1)},[x,z,dir])

 // Partida normal: sin herramientas.
 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.tools.have.length===0&&__G.tools.points.some(q=>q.kind==='regalo'&&q.tool==='soga')),'la partida normal arranca sin herramientas y con la soga en el muelle (HERR-02)')

 // Sala de prueba.
 await p.goto('file://'+file+'#herramientas');await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 const room=await p.evaluate(()=>({ch:__G.chapter,foes:__G.foes.filter(e=>e.hp>0).length,pts:__G.tools.points.map(q=>q.kind).join(',')}))
 check(room.ch===0&&room.foes===0,'la sala de prueba arranca en el muelle sin guardias')
 check(await p.evaluate(()=>__G.tools.have.length===0),'al arrancar todavía no tiene ninguna herramienta')
 check(room.pts==='regalo,regalo,regalo,gancho,oculto,humo','tiene un punto de cada tipo')

 // Humo sin herramientas: resta vida.
 await p.evaluate(()=>{__G.heroes[0].hp=120})
 await p.evaluate(()=>{const h=__G.heroes[0];for(let i=0;i<120;i++){h.x=3.6;h.z=0;__step(1)}})
 const smoked=await p.evaluate(()=>120-__G.heroes[0].hp)
 check(smoked>=6,`el humo resta vida sin pañuelo (${smoked})`)

 // Juntar las tres herramientas.
 for(const [x,z] of [[-1.6,1.8],[-.4,-1.8],[.8,1.8]]){await put(x,z);await p.evaluate(()=>__step(6))}
 check(await p.evaluate(()=>__G.tools.have.join(','))==='soga,lentes,panuelo','al pasar por encima se juntan la soga, los lentes y el pañuelo')

 // Pañuelo (es la última elegida): con él puesto el humo no lastima.
 await tap('KeyB')
 await p.evaluate(()=>{__G.heroes[0].hp=120;const h=__G.heroes[0];for(let i=0;i<120;i++){h.x=3.6;h.z=0;__step(1)}})
 check(await p.evaluate(()=>__G.heroes[0].hp)===120,'con el pañuelo puesto el humo no lastima')

 // La salida está bloqueada por la puerta escondida.
 await p.keyboard.down('ArrowRight');await p.evaluate(()=>{for(let i=0;i<240;i++)__step(1)});await p.keyboard.up('ArrowRight')
 const locked=await p.evaluate(()=>({ch:__G.chapter,travel:__G.travel,msg:__G.msg}))
 check(locked.ch===0&&!locked.travel,'no se puede salir sin resolver la puerta escondida')
 check(/lentes/.test(locked.msg),`un cartel avisa qué falta: «${locked.msg}»`)

 // Sin lentes, B cerca de la puerta no la abre; con N se eligen los lentes y B los prende.
 await put(5.4,1.2);await tap('KeyB')
 check(await p.evaluate(()=>!__G.tools.points.find(q=>q.kind==='oculto').done),'sin los lentes puestos la puerta no aparece')
 await tap('KeyN');await tap('KeyN')
 check(await p.evaluate(()=>__G.tools.have[__G.tools.sel[0]])==='lentes','con N se cambia a los lentes')
 await tap('KeyB');await p.evaluate(()=>__step(20))
 const lens=await p.evaluate(()=>({on:__G.tools.lens[0],show:__G.tools.points.find(q=>q.kind==='oculto').show}))
 check(lens.on>0&&lens.show>.9,'los lentes muestran la puerta escondida')
 if(out)await p.screenshot({path:`${out}/lentes.png`})
 const loot0=await p.evaluate(()=>__G.loot.length)
 await tap('KeyB')
 const open=await p.evaluate(()=>({done:__G.tools.points.find(q=>q.kind==='oculto').done,notice:__G.notice}))
 check(open.done&&/PUERTA/.test(open.notice),`con los lentes y B se abre: «${open.notice}»`)
 check(await p.evaluate(n=>__G.loot.length>n,loot0),'adentro hay un premio')
 await p.evaluate(()=>{for(let i=0;i<400;i++)__step(1)})
 check(await p.evaluate(()=>__G.tools.lens[0]===0),'los lentes se apagan solos a los 6 segundos')

 // Soga: el gancho se resuelve de lejos, eligiendo sola la soga aunque esté elegido otro.
 await put(-1.8,-2,1);await tap('KeyB')
 if(out){await p.evaluate(()=>__step(3));await p.screenshot({path:`${out}/soga.png`})}
 check(await p.evaluate(()=>__G.tools.points.find(q=>q.kind==='gancho').done),'con B la soga tira del gancho desde lejos')

 // Soga contra un guardia.
 const pull=await p.evaluate(()=>{const e=__G.spawn();const h=__G.heroes[0];e.hp=72;e.x=h.x+4;e.z=h.z;e.stun=0;e.cd=9;h.dir=1;__G.tools.sel[0]=0;return e.x-h.x})
 await tap('KeyB');await p.evaluate(()=>__step(20))
 const after=await p.evaluate(()=>{const h=__G.heroes[0],e=__G.foes.at(-1);return {d:e.x-h.x,stun:e.stun}})
 check(after.d<pull-1.5,`la soga atrae al guardia (${pull.toFixed(1)} → ${after.d.toFixed(1)})`)
 await p.evaluate(()=>{const e=__G.foes.at(-1);e.hp=0;e.dead=.001;__step(5)})

 // Resuelto todo, se sale a la zona siguiente.
 await p.keyboard.down('ArrowRight');await p.evaluate(()=>{for(let i=0;i<400&&__G.chapter===0;i++)__step(1)});await p.keyboard.up('ArrowRight')
 check(await p.evaluate(()=>__G.chapter)===1,'con la puerta abierta se sigue al mercado')
 check(await p.evaluate(()=>__G.tools.have.length===3),'las herramientas se conservan en la zona siguiente')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
