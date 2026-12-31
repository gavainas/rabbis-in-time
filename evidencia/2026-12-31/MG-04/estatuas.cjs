// MG-04 · Tercera variante: la estatua del camino (Leon.html#estatuas, Vía Apia de Roma).
// Usa el marco de MG-03. Se prueba el ciclo espalda → aviso → mira, que moverse mientras mira devuelva a la
// salida, que quedarse quieto no cuente, tres errores sin perder el nivel, el reloj, y la partida jugada con
// teclas reales (avanzar de espaldas, frenar con el aviso) en 1J y 2J.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-04/estatuas.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg04e-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const DER=['ArrowRight','KeyD']
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=11;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#estatuas');await p.waitForTimeout(900);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(85))
  return {p,ctx,errs}
 }
 const st=p=>p.evaluate(()=>{const D=__G.des;return {mode:__G.mode,chapter:__G.chapter,foes:__G.foes.length,
  d:D&&{tipo:D.tipo,fase:D.fase,estatua:D.estatua,queda2:D.queda2,errores:D.errores,queda:D.queda,logrado:D.logrado},h:__G.heroes.map(h=>({x:h.x,z:h.z}))}})
 const hasta=(p,e)=>p.evaluate(e=>{for(let k=0;k<600&&__G.des&&__G.des.fase==='juego'&&__G.des.estatua!==e;k++)__step(1)},e)
 // Jugador con teclas reales: sostiene a la derecha solo mientras la estatua da la espalda.
 async function jugar(p,quien,cap){
  const down=new Set
  for(let f=0;f<60*40;f+=2){
   const s=await st(p);if(!s.d||s.d.fase!=='juego')break
   if(cap&&f===(quien.length>1?60:60*3))await p.screenshot({path:cap})
   const want=new Set(s.d.estatua==='espalda'?quien.map(j=>DER[j]):[])
   for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
   for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
   await p.evaluate(()=>__step(2))
  }
  for(const k of down)await p.keyboard.up(k)
  return st(p)
 }

 // ——— 1J ———
 let {p,ctx,errs}=await partida(false),s=await st(p)
 check(s.chapter===10&&s.d?.tipo==='estatuas'&&s.d.fase==='instrucciones'&&s.foes===0,'arranca en la Vía Apia con las instrucciones y sin guardias')
 if(shots)await p.screenshot({path:path.join(shots,'estatua-instrucciones.png')})
 await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(3));s=await st(p)
 check(s.d.fase==='juego'&&s.d.estatua==='espalda'&&s.h[0].x<-5,'GOLPE empieza: el héroe va a la salida y la estatua da la espalda')
 // El ciclo pasa por el aviso antes de mirar.
 const ciclo=await p.evaluate(()=>{const v=[];let a='';for(let k=0;k<400;k++){__step(1);if(__G.des.estatua!==a){a=__G.des.estatua;v.push(a)}};return v})
 check(ciclo.join('>').includes('aviso>mira'),'la estatua siempre avisa antes de mirar ('+ciclo.slice(0,4).join(' > ')+')')
 // Quieto mientras mira: no cuenta.
 await hasta(p,'mira');await p.evaluate(()=>__step(40));s=await st(p)
 check(s.d.errores===0,'quedarse quieto mientras mira no cuenta')
 if(shots)await p.screenshot({path:path.join(shots,'estatua-mira.png')})
 // Moverse mientras mira: vuelve a la salida.
 await hasta(p,'espalda');await p.evaluate(()=>{__G.heroes[0].x=0});await hasta(p,'mira');await p.evaluate(()=>__step(12))
 await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(20));await p.keyboard.up('ArrowRight');s=await st(p)
 // Estaba en x 0: vuelve a la salida (-5,6); con la tecla todavía apretada camina un poco desde ahí.
 check(s.d.errores===1&&s.h[0].x<-3.5,'moverse mientras mira cuenta un error y devuelve a la salida')
 await p.evaluate(()=>__step(30))
 s=await jugar(p,[0],shots&&path.join(shots,'estatua-1j.png'))
 check(s.d?.logrado===true,`1J: avanzando de espaldas y frenando con el aviso llega a la corona (errores ${s.d?.errores})`)
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live','después del resultado llega la oleada')
 for(let k=0;k<40;k++){await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=e.dead||.001};__step(30)});if(await p.evaluate(()=>__G.mode)!=='live')break}
 check(await p.evaluate(()=>__G.mode)==='finished','al limpiarla, la zona se supera')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Tres errores ———
 ;({p,ctx,errs}=await partida(false));await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(3))
 for(let e=0;e<3;e++){await hasta(p,'mira');await p.evaluate(()=>__step(12));await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(20));await p.keyboard.up('ArrowRight');await p.evaluate(()=>__step(5))}
 s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'tres veces visto: termina sin premio')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.mode==='live'&&s.foes>0,'fallar no hace perder el nivel: sigue la oleada')
 await ctx.close()
 // Reloj: quieto todo el tiempo, se acaba.
 ;({p,ctx,errs}=await partida(false));await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(60*26));s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'con reloj, sin llegar en 25 s termina sin premio')
 await ctx.close()

 // ——— 2J ———
 ;({p,ctx,errs}=await partida(true));await p.keyboard.press('KeyF');await p.evaluate(()=>__step(3))
 s=await jugar(p,[0,1],shots&&path.join(shots,'estatua-2j.png'))
 check(s.d?.logrado===true,'2J: los dos avanzan y el primero que llega a la corona gana para los dos')
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
