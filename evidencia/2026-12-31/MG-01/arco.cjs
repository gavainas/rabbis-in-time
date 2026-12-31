// MG-01 · Prueba del arco del guardián (Leon.html#arco) con un jugador y con dos.
// Rebote, pateo, agarre y lanzamiento, atajada, guardián mareado, un punto por entrada, pelota trabada,
// pausa, reintento, guardias que siguen llegando y victoria.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-01/arco.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`
window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get arco(){return arco},get practice(){return practice}}
`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg01-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#arco');await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
  return {p,ctx,errs}
 }
 const tap=async(p,k)=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const ball=p=>p.evaluate(()=>({...__G.arco.pelota,mano:__G.arco.pelota.mano?__G.arco.pelota.mano.id:null,goles:__G.arco.goles}))
 // Sin guardias comunes cerca, para que no interrumpan la prueba (el guardián queda).
 const calma=p=>p.evaluate(()=>{for(const e of __G.foes)if(!e.arquero){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.arco.guardias=99;for(const h of __G.heroes){h.hp=120;h.stun=0}})
 const keeper=p=>p.evaluate(()=>{const k=__G.foes.find(e=>e.arquero);return k&&{x:k.x,z:k.z,mareo:k.mareo||0}})
 // Tanto con el guardián mareado: la pelota entra por la boca.
 const tanto=p=>p.evaluate(()=>{const k=__G.foes.find(e=>e.arquero);k.mareo=3;Object.assign(__G.arco.pelota,{mano:null,x:5,z:0,y:.4,vx:11,vz:0,vy:1,cuenta:false,reponer:0});__step(30)})

 // ——— Un jugador ———
 let {p,ctx,errs}=await partida(false)
 let s=await p.evaluate(()=>({mode:__G.mode,ch:__G.chapter,arco:!!__G.arco,keeper:__G.foes.filter(e=>e.arquero).length,guardias:__G.foes.filter(e=>!e.arquero&&e.hp>0).length,practice:__G.practice}))
 check(s.mode==='live'&&s.ch===12&&s.arco&&s.keeper===1&&s.guardias===1&&s.practice,`1J: #arco arranca en La Arena con guardián y un guardia (${JSON.stringify(s)})`)
 if(shots){fs.mkdirSync(shots,{recursive:true});await p.evaluate(()=>__step(30));await p.screenshot({path:path.join(shots,'arco-1j.png')})}
 await calma(p)
 // Rebote.
 await p.evaluate(()=>Object.assign(__G.arco.pelota,{x:-2,z:1,y:2.5,vx:0,vz:0,vy:0}))
 let subio=false;for(let k=0;k<60;k++){const q=await p.evaluate(()=>{__step(1);return __G.arco.pelota});if(q.vy>0&&q.y<.6)subio=true}
 check(subio,'la pelota rebota en el piso')
 await p.evaluate(()=>__step(240))
 s=await ball(p);check(s.y===0&&Math.abs(s.vx)<.2,'después de rebotar queda quieta en el piso')
 // Rebote en la pared de la izquierda.
 await p.evaluate(()=>Object.assign(__G.arco.pelota,{x:-6.5,z:0,y:.2,vx:-10,vz:0,vy:0}));await p.evaluate(()=>__step(10))
 check((await ball(p)).vx>0,'rebota en la pared')
 // Pateo con el golpe.
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[0];h.x=-3;h.z=0;h.dir=1;h.atk=0;Object.assign(__G.arco.pelota,{x:-2.3,z:0,y:0,vx:0,vz:0,vy:0});__step(2)})
 await tap(p,'KeyZ');await p.evaluate(()=>__step(3))
 s=await ball(p);check(s.vx>5,`Z patea la pelota (vx ${s.vx.toFixed(1)})`)
 // El guardián ataja si no está mareado.
 await calma(p);await p.evaluate(()=>{const k=__G.foes.find(e=>e.arquero);k.mareo=0;k.x=5.75;k.z=0;Object.assign(__G.arco.pelota,{mano:null,x:3.5,z:0,y:.4,vx:10,vz:0,vy:0});__step(40)})
 s=await ball(p);check(s.goles===0&&s.x<5.5,'el guardián ataja')
 // Un golpe lo marea.
 await p.evaluate(()=>{const h=__G.heroes[0],k=__G.foes.find(e=>e.arquero);h.x=k.x-1.1;h.z=k.z;h.dir=1;__step(1)})
 await tap(p,'KeyZ');await p.evaluate(()=>__step(12))
 check((await keeper(p)).mareo>0,'un golpe marea al guardián '+JSON.stringify(await p.evaluate(()=>{const k=__G.foes.find(e=>e.arquero),h=__G.heroes[0];return [k.x,k.z,k.hp,k.prev,k.stun,k.mareo,h.x,h.z,h.atk,h.dir]})))
 // Tanto: un solo punto por entrada.
 await calma(p);await tanto(p)
 check((await ball(p)).goles===1,'con el guardián mareado, la pelota entra: 1 tanto')
 await p.evaluate(()=>{Object.assign(__G.arco.pelota,{x:6.9,vx:3});__step(10)})
 check((await ball(p)).goles===1,'la misma entrada cuenta una sola vez')
 await p.evaluate(()=>__step(80))
 s=await ball(p);check(Math.abs(s.x+1)<.5&&!s.cuenta,'después del tanto la pelota vuelve al centro')
 // Agarrar y lanzar.
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[0];h.x=-1;h.z=.5;h.dir=1;Object.assign(__G.arco.pelota,{x:-.4,z:.5,y:0,vx:0,vz:0,vy:0});__step(2)})
 await tap(p,'KeyC');await p.evaluate(()=>__step(2))
 check((await ball(p)).mano===0,'C agarra la pelota')
 await p.evaluate(()=>{__G.heroes[0].x=1;__step(3)})
 s=await ball(p);check(Math.abs(s.x-1.55)<.2,'la pelota va en la mano del héroe')
 await tap(p,'KeyC');await p.evaluate(()=>__step(2))
 s=await ball(p);check(s.mano===null&&s.vx>8,'C otra vez la lanza')
 // Pelota trabada en el rincón del arco y lejos de todos.
 await calma(p);await p.evaluate(()=>{__G.heroes[0].x=-5;Object.assign(__G.arco.pelota,{x:6.8,z:2.4,y:0,vx:0,vz:0,vy:0,cuenta:false});__step(150)})
 s=await ball(p);check(Math.abs(s.x+1)<.5&&Math.abs(s.z)<.5,'trabada en un rincón, vuelve al centro')
 await p.evaluate(()=>{Object.assign(__G.arco.pelota,{x:-6.5,z:-2.8,y:0,vx:0,vz:0,vy:0});__step(400)})
 s=await ball(p);check(Math.abs(s.x+1)<.5,'quieta y lejos de todos, vuelve al centro')
 // Pausa: nada se mueve.
 await p.evaluate(()=>Object.assign(__G.arco.pelota,{x:-2,z:0,y:2,vx:4,vz:0,vy:0}))
 await tap(p,'Enter');const a1=await ball(p);await p.evaluate(()=>__step(120));const a2=await ball(p)
 check(await p.evaluate(()=>__G.mode)==='pause'&&a1.x===a2.x&&a1.y===a2.y,'en pausa la pelota queda quieta')
 await tap(p,'Enter')
 // Los guardias siguen llegando.
 await p.evaluate(()=>{for(const e of __G.foes)if(!e.arquero){e.hp=0;e.dead=.001};__G.arco.guardias=0;__step(30)})
 check(await p.evaluate(()=>__G.foes.some(e=>!e.arquero&&e.hp>0)),'llegan guardias nuevos para seguir peleando')
 // Reintento: perder vuelve a empezar el arco en cero.
 await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)})
 check(await p.evaluate(()=>__G.mode)==='lost','al perder aparece la derrota')
 await tap(p,'Enter');await p.evaluate(()=>__step(5))
 s=await p.evaluate(()=>({mode:__G.mode,ch:__G.chapter,goles:__G.arco&&__G.arco.goles}))
 check(s.mode==='live'&&s.ch===12&&s.goles===0,'reintentar vuelve al arco con 0 tantos')
 // Victoria: tres tantos.
 for(let k=0;k<3;k++){await calma(p);await tanto(p);await p.evaluate(()=>__step(70))}
 await p.evaluate(()=>__step(120))
 s=await p.evaluate(()=>({mode:__G.mode,goles:__G.arco.goles,saves:__saves}))
 check(s.goles===3&&s.mode==='finished','1J: tres tantos abren el paso')
 check(s.saves===0,'es práctica: no toca la partida guardada')
 if(shots)await p.screenshot({path:path.join(shots,'arco-fin.png')})
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Dos jugadores ———
 ;({p,ctx,errs}=await partida(true))
 s=await p.evaluate(()=>({n:__G.heroes.length,guardias:__G.foes.filter(e=>!e.arquero&&e.hp>0).length}))
 check(s.n===2&&s.guardias===2,'2J: arranca con dos héroes y dos guardias')
 await calma(p)
 await p.evaluate(()=>{const h=__G.heroes[1];h.x=-3;h.z=-1;h.dir=1;h.atk=0;Object.assign(__G.arco.pelota,{x:-2.3,z:-1,y:0,vx:0,vz:0,vy:0});__step(2)})
 await tap(p,'KeyF');await p.evaluate(()=>__step(3))
 check((await ball(p)).vx>5,'2J: J2 patea con F')
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[1];h.x=-1;h.z=-1;h.dir=1;Object.assign(__G.arco.pelota,{x:-.4,z:-1,y:0,vx:0,vz:0,vy:0});__step(2)})
 await tap(p,'KeyH');await p.evaluate(()=>__step(20))
 s=await ball(p);check(s.mano===1,'2J: J2 agarra con H '+JSON.stringify([s.x,s.z,s.y,await p.evaluate(()=>[__G.heroes[1].x,__G.heroes[1].z,__G.heroes[1].y,__G.heroes[1].stun,__G.heroes[1].grip&&1,__G.heroes[1].buffer])]))
 await tap(p,'KeyH');await p.evaluate(()=>__step(20))
 check((await ball(p)).mano===null,'2J: J2 lanza con H')
 for(let k=0;k<3;k++){await calma(p);await tanto(p);await p.evaluate(()=>__step(70))}
 await p.evaluate(()=>__step(120))
 check(await p.evaluate(()=>__G.mode)==='finished','2J: tres tantos abren el paso')
 if(shots){/* captura de 2J durante el juego */}
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
