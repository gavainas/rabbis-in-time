// RUTA-02 · Prueba de la persecución (Leon.html#persecucion) con uno y dos jugadores.
// Avance automático, avisos antes de cada obstáculo, salto de valija, esquive de carro, golpe y empujón,
// pausa, reinicio local, recuperación de J2 rezagado y el tramo jugado con teclas reales.
// Uso: python3 build.py && node evidencia/2026-12-31/RUTA-02/persecucion.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get perse(){return perse}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'ruta02-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyX'],['KeyA','KeyD','KeyW','KeyS','KeyG']]
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#persecucion');await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(5))
  return {p,ctx,errs}
 }
 const tap=async(p,k)=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const st=p=>p.evaluate(()=>{const P=__G.perse;return {mode:__G.mode,rec:P&&P.recorrido,golpes:P&&P.golpes,rescates:P&&P.rescates,saltos:P&&P.saltos,esquives:P&&P.esquives,
  obs:P?P.obs.map(o=>({tipo:o.tipo,x:o.x,z:o.z,aviso:o.aviso})):[],h:__G.heroes.map(h=>({x:h.x,z:h.z,y:h.y,hp:h.hp,inv:h.inv}))}})
 // Jugador automático con teclas reales: sostiene a la derecha, salta valijas y cambia de fila con carros.
 async function jugar(p,max=60*30,soloJ1=false,cap){
  const down=new Set;let f=0
  while(f<max){
   const s=await st(p);if(s.mode!=='live')break
   if(cap&&f===60*6)await p.screenshot({path:cap})
   const want=new Set,taps=[]
   s.h.forEach((h,j)=>{
    if(h.hp<=0||(soloJ1&&j===1))return
    const [l,rr,u,d,x]=K[j]
    if(h.x<1.2)want.add(rr)
    for(const o of s.obs){
     const medio=o.tipo==='carro'?1.05:.55,cerca=o.x-h.x,enFila=Math.abs(h.z-o.z)<medio+.35
     if(o.tipo==='carro'&&enFila&&(o.aviso>0||cerca>-.5&&cerca<5)){want.add(o.z>-.4?u:d);want.delete(o.z>-.4?d:u)}
     if(o.tipo==='valija'&&o.aviso<=0&&enFila&&cerca>.5&&cerca<1.35&&h.y===0)taps.push(x)
    }
   })
   for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
   for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
   for(const k of taps)await p.keyboard.press(k)
   await p.evaluate(()=>__step(2));f+=2
  }
  for(const k of down)await p.keyboard.up(k)
  return f
 }

 // ——— Un jugador ———
 let {p,ctx,errs}=await partida(false)
 let s=await st(p)
 check(s.mode==='live'&&await p.evaluate(()=>__G.chapter)===17&&s.rec<1&&(await p.evaluate(()=>__G.foes.length))===0,'1J: #persecucion arranca en La Terminal, sin guardias')
 // Avance automático y deriva.
 const x0=s.h[0].x;await p.evaluate(()=>__step(60));s=await st(p)
 check(s.rec>2.8&&s.h[0].x<x0-1,`el tramo avanza solo y el héroe quieto se queda atrás (recorrido ${s.rec.toFixed(1)}, x ${x0.toFixed(1)} → ${s.h[0].x.toFixed(1)})`)
 // Aviso antes del primer obstáculo.
 await p.evaluate(()=>__step(40));s=await st(p)
 check(s.obs.length&&s.obs[0].aviso>0&&s.obs[0].tipo==='valija','la primera valija se anuncia antes de entrar')
 if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,'aviso.png')})}
 // Golpe de valija sin saltar.
 await p.evaluate(()=>{const h=__G.heroes[0];h.x=0;h.z=0;h.inv=0;h.hp=120})
 await p.evaluate(()=>__step(200))
 s=await st(p)
 check(s.golpes>=1&&s.h[0].hp<120,'quedarse en la fila de la valija sin saltar duele')
 // Pausa.
 await tap(p,'Enter');const a1=await st(p);await p.evaluate(()=>__step(90));const a2=await st(p)
 check(a1.mode==='pause'&&a1.rec===a2.rec,'en pausa el tramo no avanza');await tap(p,'Enter')
 // Reinicio local: caer reinicia el tramo desde el principio.
 await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)})
 check(await p.evaluate(()=>__G.mode)==='lost','al caer aparece la derrota')
 await tap(p,'Enter');await p.evaluate(()=>__step(3));s=await st(p)
 check(s.mode==='live'&&s.rec<.5&&s.golpes===0&&s.obs.length===0,'reintentar vuelve al principio del tramo')
 // Jugado con teclas reales.
 const f1=await jugar(p,60*40,false,shots&&path.join(shots,'persecucion-1j.png'))
 await p.evaluate(()=>__step(120));s=await st(p)
 check(s.mode==='finished',`1J: se llega al andén con teclas reales (${(f1/60).toFixed(1)} s, golpes ${s.golpes}, saltos ${s.saltos}, esquives ${s.esquives})`)
 check(s.saltos>=1&&s.esquives>=1,'1J: hubo saltos y esquives')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Dos jugadores ———
 ;({p,ctx,errs}=await partida(true))
 // J2 rezagado: J1 avanza y J2 se queda quieto hasta el borde.
 await p.evaluate(()=>{__G.heroes[0].x=2;__G.heroes[1].x=-6.6;__G.heroes[1].inv=0})
 await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(40));await p.keyboard.up('ArrowRight')
 s=await st(p)
 check(s.rescates>=1&&s.h[1].x>-3&&s.h[1].inv>0,`2J: J2 rezagado reaparece junto a J1 (J1 ${s.h[0].x.toFixed(1)}, J2 ${s.h[1].x.toFixed(1)})`)
 // Con J2 caído, J1 sigue solo y no vuelve a empezar.
 await p.evaluate(()=>{__G.heroes[1].hp=0;__step(5)})
 check(await p.evaluate(()=>__G.mode)==='live','2J: si cae uno, el otro sigue')
 const f2=await jugar(p,60*40,true,shots&&path.join(shots,'persecucion-2j.png'))
 await p.evaluate(()=>__step(120))
 check(await p.evaluate(()=>__G.mode)==='finished',`2J: J1 llega solo al andén (${(f2/60).toFixed(1)} s)`)
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 // Dos jugadores completos, jugando los dos.
 ;({p,ctx,errs}=await partida(true))
 await jugar(p,60*40);await p.evaluate(()=>__step(120))
 s=await st(p);check(s.mode==='finished',`2J: los dos llegan al andén (golpes ${s.golpes})`)
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
