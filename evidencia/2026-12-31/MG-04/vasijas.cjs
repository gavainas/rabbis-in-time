// MG-04 · Quinta variante: las vasijas del muelle (Leon.html#vasijas, muelle del Nilo).
// Usa el marco de MG-03. Se prueba que las vasijas aparezcan, que la dorada valga dos, que la del escorpión
// cuente una picadura, que nunca haya dos escorpiones a la vez, tres picaduras sin perder el nivel, y la
// partida jugada con teclas reales (ir a cada vasija buena y golpearla) en 1J y 2J.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-04/vasijas.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg04v-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const XS=[-3.2,0,3.2],ZS=[-2,1.3],lugar=k=>({x:XS[k%3],z:ZS[Math.floor(k/3)]})
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ'],['KeyA','KeyD','KeyW','KeyS','KeyF']]
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=7;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#vasijas');await p.waitForTimeout(900);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(85))
  return {p,ctx,errs}
 }
 const st=p=>p.evaluate(()=>{const D=__G.des;return {mode:__G.mode,chapter:__G.chapter,foes:__G.foes.length,
  d:D&&{tipo:D.tipo,fase:D.fase,puntos:D.puntos,errores:D.errores,logrado:D.logrado,v:D.vasijas.map(v=>v.tipo)},h:__G.heroes.map(h=>({x:h.x,z:h.z}))}})
 // Pone al héroe j junto a la vasija k y la golpea con su tecla real.
 async function golpear(p,j,k){await p.evaluate(([j,x,z])=>{const h=__G.heroes[j];h.x=x-.5;h.z=z;h.stun=0;for(const o of __G.heroes)if(o!==h){o.x=-6.5;o.z=2.4};__step(1)},[j,lugar(k).x,lugar(k).z]);await p.keyboard.press(K[j][4]);await p.evaluate(()=>__step(14))}
 // Jugador con teclas reales: camina hasta la vasija buena más cercana (dorada primero si está cerca) y la golpea.
 async function jugar(p,quien,cap){
  const down=new Set;let golpe=[0,0]
  for(let f=0;f<60*40;f+=2){
   const s=await st(p);if(!s.d||s.d.fase!=='juego')break
   if(cap&&f===120)await p.screenshot({path:cap})
   const want=new Set
   for(const j of quien){
    const h=s.h[j],[l,rr,u,dd,z]=K[j]
    const buenas=s.d.v.map((t,k)=>({t,k})).filter(o=>o.t==='barro'||o.t==='dorada')
    // Cada jugador va a una vasija distinta: J1 a la más cercana, J2 a la más cercana de las que quedan.
    buenas.sort((a,b2)=>Math.hypot(lugar(a.k).x-.5*(j?-1:1)-h.x,lugar(a.k).z-h.z)-(a.t==='dorada'?1.5:0)-(Math.hypot(lugar(b2.k).x-.5*(j?-1:1)-h.x,lugar(b2.k).z-h.z)-(b2.t==='dorada'?1.5:0)))
    const o=buenas[quien.length>1&&j===1&&buenas.length>1?1:0];if(!o)continue
    const tx=lugar(o.k).x-(j?-.6:.6),tz=lugar(o.k).z
    const lejos=Math.abs(tx-h.x)>.25||Math.abs(tz-h.z)>.3
    if(lejos){if(tx<h.x-.2)want.add(l);if(tx>h.x+.2)want.add(rr);if(tz<h.z-.2)want.add(u);if(tz>h.z+.2)want.add(dd)}
    else if(f-golpe[j]>16){golpe[j]=f;want.add(z)}
   }
   for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
   for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
   await p.evaluate(()=>__step(2))
  }
  for(const k of down)await p.keyboard.up(k)
  return st(p)
 }

 // ——— 1J ———
 let {p,ctx,errs}=await partida(false),s=await st(p)
 check(s.chapter===0&&s.d?.tipo==='vasijas'&&s.d.fase==='instrucciones'&&s.foes===0,'arranca en el muelle con las instrucciones y sin guardias')
 if(shots)await p.screenshot({path:path.join(shots,'vasijas-instrucciones.png')})
 await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(60));s=await st(p)
 check(s.d.fase==='juego'&&s.d.v.every(t=>t),'GOLPE empieza y aparecen las seis vasijas')
 if(shots)await p.screenshot({path:path.join(shots,'vasijas-juego.png')})
 // Nunca dos escorpiones a la vez, y aparecen doradas y escorpiones.
 const vistos=await p.evaluate(()=>{const D=__G.des;let dos=false,dor=0,esc=0;for(let n=0;n<400;n++){const v=D.vasijas[n%6];if(v.tipo){v.tipo='';v.vuelve=0}__step(1);const e=D.vasijas.filter(v=>v.tipo==='escorpion').length;if(e>1)dos=true;dor+=D.vasijas.filter(v=>v.tipo==='dorada').length?1:0;esc+=e?1:0};return {dos,dor,esc}})
 check(!vistos.dos,'nunca hay dos escorpiones a la vez')
 check(vistos.dor>0&&vistos.esc>0,'aparecen vasijas doradas y vasijas con escorpión')
 // Golpes puntuales: barro +1, dorada +2, escorpión = picadura.
 const pon=t=>p.evaluate(t=>{const D=__G.des;D.vasijas.forEach((v,k)=>{v.tipo=k===1?t:'';v.nace=0;v.vuelve=9})},t)
 await pon('barro');let a=(await st(p)).d.puntos;await golpear(p,0,1);s=await st(p)
 check(s.d.puntos===a+1&&!s.d.v[1],'romper una vasija de barro suma un punto')
 await pon('dorada');a=s.d.puntos;await golpear(p,0,1);s=await st(p)
 check(s.d.puntos===a+2,'la dorada suma dos')
 await pon('escorpion');a=s.d.puntos;await golpear(p,0,1);s=await st(p)
 check(s.d.errores===1&&s.d.puntos===a,'la del escorpión pica: cuenta un error y no suma')
 // Una vasija recién aparecida no se puede romper hasta que termina de crecer.
 await p.evaluate(()=>{const D=__G.des;D.vasijas.forEach((v,k)=>{v.tipo='';v.vuelve=k===1?0:9})});await p.evaluate(()=>__step(1))
 await p.evaluate(([x,z])=>{const h=__G.heroes[0];h.x=x-.5;h.z=z;h.stun=0},[lugar(1).x,lugar(1).z])
 a=(await st(p)).d;await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(2));s=await st(p)
 check(s.d.v[1]&&s.d.puntos===a.puntos&&s.d.errores===a.errores,'una vasija recién aparecida no se rompe hasta terminar de crecer')
 await p.evaluate(()=>__step(30))
 await p.evaluate(()=>{const D=__G.des;D.vasijas.forEach(v=>v.vuelve=0);__step(10)})
 if(shots){await p.evaluate(()=>{const D=__G.des;D.vasijas.forEach(v=>{v.nace=0;if(!v.tipo)v.tipo='barro'});D.vasijas[4].tipo='escorpion';D.vasijas[2].tipo='dorada';__G.heroes[0].x=-6.5;__G.heroes[0].z=2.4;__step(1)});await p.screenshot({path:path.join(shots,'vasijas-tipos.png')})}
 s=await jugar(p,[0],shots&&path.join(shots,'vasijas-1j.png'))
 check(s.d?.logrado===true,`1J: con teclas reales junta doce puntos esquivando escorpiones (picaduras ${s.d?.errores})`)
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live','después del resultado llega la oleada')
 for(let n=0;n<40;n++){await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=e.dead||.001};__step(30)});if(await p.evaluate(()=>__G.mode)!=='live')break}
 check(await p.evaluate(()=>__G.mode)==='finished','al limpiarla, la zona se supera')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Tres picaduras ———
 ;({p,ctx,errs}=await partida(false));await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(60))
 for(let e=0;e<3;e++){await p.evaluate(()=>{const D=__G.des;D.vasijas.forEach((v,k)=>{v.tipo=k===4?'escorpion':'';v.nace=0;v.vuelve=9})});await golpear(p,0,4)}
 s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'tres picaduras: termina sin premio')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.mode==='live'&&s.foes>0,'fallar no hace perder el nivel: sigue la oleada')
 await ctx.close()

 // ——— 2J ———
 ;({p,ctx,errs}=await partida(true));await p.keyboard.press('KeyF');await p.evaluate(()=>__step(60))
 s=await jugar(p,[0,1],shots&&path.join(shots,'vasijas-2j.png'))
 check(s.d?.logrado===true,`2J: los dos rompen vasijas para el mismo contador (picaduras ${s.d?.errores})`)
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
