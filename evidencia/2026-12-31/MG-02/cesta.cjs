// MG-02 · Prueba de la cesta (Leon.html#cesta) con uno y dos jugadores.
// Tiro en salto con teclas reales, solo cuenta la bajada por el aro, una vez por tiro, tablero, borde,
// tapón del defensor, defensor mareado, tiro desde el piso que no encesta, pausa, reintento y victoria.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-02/cesta.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get arco(){return arco}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg02-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const K=[{z:'KeyZ',x:'KeyX',c:'KeyC',r:'ArrowRight'},{z:'KeyF',x:'KeyG',c:'KeyH',r:'KeyD'}]
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=3;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#cesta');await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
  return {p,ctx,errs}
 }
 const tap=async(p,k,n=2)=>{await p.keyboard.down(k);await p.evaluate(n=>__step(n),n);await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const ball=p=>p.evaluate(()=>({...__G.arco.pelota,mano:__G.arco.pelota.mano?__G.arco.pelota.mano.id:null,goles:__G.arco.goles}))
 const calma=p=>p.evaluate(()=>{for(const e of __G.foes)if(!e.arquero){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.arco.guardias=99;for(const h of __G.heroes){h.hp=120;h.stun=0}})
 const marear=p=>p.evaluate(()=>{__G.foes.find(e=>e.arquero).mareo=5})
 // Tiro en salto con teclas reales: la pelota en la mano del héroe j, a distancia dx del aro.
 async function tiro(p,j,x=2.4){
  await calma(p);await p.evaluate(([j,x])=>{const h=__G.heroes[j];h.x=x;h.z=0;h.dir=1;h.vy=0;h.y=0;for(const o of __G.heroes)if(o!==h)o.x=-5;Object.assign(__G.arco.pelota,{mano:h,cuenta:false,reponer:0});__step(2)},[j,x])
  await tap(p,K[j].x,2);await p.evaluate(()=>__step(10));await tap(p,K[j].c,1)
  let max=0,vio=false;for(let k=0;k<70;k++){const q=await p.evaluate(()=>{__step(1);const b=__G.arco.pelota;return {y:b.y,goles:__G.arco.goles}});max=Math.max(max,q.y)}
  return max
 }

 // ——— Un jugador ———
 let {p,ctx,errs}=await partida(false)
 let s=await p.evaluate(()=>({mode:__G.mode,ch:__G.chapter,tipo:__G.arco&&__G.arco.tipo,def:__G.foes.filter(e=>e.arquero).length}))
 check(s.mode==='live'&&s.ch===11&&s.tipo==='cesta'&&s.def===1,`1J: #cesta arranca en Los Arcos con aro y defensor (${JSON.stringify(s)})`)
 if(shots){fs.mkdirSync(shots,{recursive:true});await p.evaluate(()=>__step(30));await p.screenshot({path:path.join(shots,'cesta-1j.png')})}
 // Agarrar.
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[0];h.x=-1;h.z=0;h.dir=1;Object.assign(__G.arco.pelota,{x:-.4,z:0,y:0,vx:0,vz:0,vy:0,mano:null});__step(2)})
 await tap(p,'KeyC');check((await ball(p)).mano===0,'C agarra la pelota')
 // Tiro desde el piso: pase recto, no encesta.
 await calma(p);await p.evaluate(()=>{__G.heroes[0].x=2.4;__G.heroes[0].z=0;__step(1)});await marear(p);await tap(p,'KeyC');await p.evaluate(()=>__step(80))
 check((await ball(p)).goles===0,'lanzar desde el piso no encesta')
 // Tiro en salto con el defensor atento: tapón.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.arquero);e.mareo=0;e.x=4.9;e.z=0})
 let alto=await tiro(p,0)
 s=await ball(p);check(s.goles===0,'el defensor atento tapa el tiro')
 // Un golpe marea al defensor.
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[0],k=__G.foes.find(e=>e.arquero);k.mareo=0;h.x=k.x-1.4;h.z=k.z;h.dir=1;__step(1)})
 await tap(p,'KeyZ');await p.evaluate(()=>__step(12))
 check(await p.evaluate(()=>__G.foes.find(e=>e.arquero).mareo>0),'un golpe marea al defensor')
 // Tiro en salto con el defensor mareado: cesta.
 await marear(p);alto=await tiro(p,0)
 s=await ball(p);check(s.goles===1&&alto>2.7,`saltar y lanzar con el defensor mareado: cesta (altura ${alto.toFixed(1)})`)
 if(shots)await p.screenshot({path:path.join(shots,'cesta-tanto.png')})
 await p.evaluate(()=>__step(90))
 s=await ball(p);check(!s.cuenta&&s.goles===1,'después de la cesta la pelota vuelve al centro')
 // Solo cuenta la bajada: una pelota que sube por el aro no suma.
 await calma(p);await p.evaluate(()=>{Object.assign(__G.arco.pelota,{mano:null,x:5.9,z:0,y:2.2,vx:0,vz:0,vy:6,cuenta:false,reponer:0});__step(9)})
 s=await ball(p);check(s.goles===1&&s.y>2.7,'subir por el aro no cuenta')
 // ...pero al bajar por el mismo aro sí (una vez).
 await p.evaluate(()=>__step(40))
 s=await ball(p);check(s.goles===2,'al bajar por el aro cuenta')
 await p.evaluate(()=>{Object.assign(__G.arco.pelota,{x:5.9,z:0,y:3.2,vy:-1,vx:0,vz:0});__step(10)})
 check((await ball(p)).goles===2,'el mismo tiro cuenta una sola vez')
 // Tablero y borde.
 await p.evaluate(()=>__step(80));await calma(p)
 await p.evaluate(()=>{Object.assign(__G.arco.pelota,{mano:null,x:6.2,z:1.5,y:2.6,vx:6,vz:0,vy:1,cuenta:false,reponer:0});__step(8)})
 check((await ball(p)).vx<0,'el tablero devuelve la pelota')
 await p.evaluate(()=>{Object.assign(__G.arco.pelota,{x:5.9+.6,z:0,y:2.9,vx:0,vz:0,vy:-2,cuenta:false});__step(4)})
 s=await ball(p);check(s.goles===2&&(s.vy>0||s.y>2.4),'pegar en el borde del aro rebota y no cuenta')
 // Pausa.
 await p.evaluate(()=>Object.assign(__G.arco.pelota,{x:0,z:0,y:2,vx:3,vz:0,vy:0,mano:null}))
 await tap(p,'Enter');const a1=await ball(p);await p.evaluate(()=>__step(60));const a2=await ball(p)
 check(await p.evaluate(()=>__G.mode)==='pause'&&a1.x===a2.x,'en pausa la pelota queda quieta');await tap(p,'Enter')
 // Reintento.
 await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)});await tap(p,'Enter');await p.evaluate(()=>__step(5))
 s=await p.evaluate(()=>({mode:__G.mode,ch:__G.chapter,goles:__G.arco.goles,tipo:__G.arco.tipo}))
 check(s.mode==='live'&&s.ch===11&&s.goles===0&&s.tipo==='cesta','reintentar vuelve a la cesta con 0')
 // Victoria.
 for(let k=0;k<3;k++){await marear(p);await tiro(p,0);await p.evaluate(()=>__step(80))}
 await p.evaluate(()=>__step(120))
 s=await p.evaluate(()=>({mode:__G.mode,goles:__G.arco.goles,saves:__saves}))
 check(s.goles===3&&s.mode==='finished','1J: tres cestas abren el paso')
 check(s.saves===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Dos jugadores ———
 ;({p,ctx,errs}=await partida(true))
 check(await p.evaluate(()=>__G.heroes.length===2&&__G.arco.tipo==='cesta'),'2J: dos héroes en la cesta')
 // J1 distrae (marea con un golpe) y J2 encesta.
 await calma(p);await p.evaluate(()=>{const h=__G.heroes[0],k=__G.foes.find(e=>e.arquero);k.mareo=0;h.x=k.x-1.4;h.z=k.z;h.dir=1;__step(1)})
 await tap(p,'KeyZ');await p.evaluate(()=>__step(10))
 const mareado=await p.evaluate(()=>__G.foes.find(e=>e.arquero).mareo>0)
 await p.evaluate(()=>{const h=__G.heroes[1];h.x=2.4;h.z=-.2;h.dir=1;Object.assign(__G.arco.pelota,{mano:h,cuenta:false,reponer:0});__G.heroes[0].x=4.2;__G.heroes[0].z=1.2;__step(2)})
 await tap(p,'KeyG',2);await p.evaluate(()=>__step(10));await tap(p,'KeyH',1);await p.evaluate(()=>__step(70))
 check(mareado&&(await ball(p)).goles===1,'2J: J1 marea al defensor y J2 encesta en salto')
 // Y al revés: J2 distrae y J1 encesta.
 await p.evaluate(()=>__step(80));await calma(p)
 await p.evaluate(()=>{const h=__G.heroes[1],k=__G.foes.find(e=>e.arquero);k.mareo=0;h.x=k.x-1.4;h.z=k.z;h.dir=1;__step(1)})
 await tap(p,'KeyF');await p.evaluate(()=>__step(10))
 await p.evaluate(()=>{const h=__G.heroes[0];h.x=2.4;h.z=.2;h.dir=1;Object.assign(__G.arco.pelota,{mano:h,cuenta:false,reponer:0});__G.heroes[1].x=4.2;__G.heroes[1].z=1.2;__step(2)})
 await tap(p,'KeyX',2);await p.evaluate(()=>__step(10));await tap(p,'KeyC',1);await p.evaluate(()=>__step(70))
 check((await ball(p)).goles===2,'2J: J2 marea al defensor y J1 encesta en salto')
 await p.evaluate(()=>__step(80));await marear(p);await tiro(p,1);await p.evaluate(()=>__step(160))
 check(await p.evaluate(()=>__G.mode)==='finished','2J: tres cestas abren el paso')
 if(shots)await p.screenshot({path:path.join(shots,'cesta-fin.png')})
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
