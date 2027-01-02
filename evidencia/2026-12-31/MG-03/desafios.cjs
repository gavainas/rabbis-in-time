// MG-03 · Desafíos breves: péndulo (Leon.html#pendulo, El Taller) y carro trabado (Leon.html#empujar, mercado).
// Instrucciones, reloj opcional, resultado, premio y vuelta al combate; fallar no hace perder el nivel.
// Jugado con teclas reales por un jugador automático, en 1J y 2J.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-03/desafios.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio},get score(){return score},get horde(){return horde}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg03-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const ATK=['KeyZ','KeyF'],DER=['ArrowRight','KeyD'],ABAJO=['ArrowDown','KeyS']
;(async()=>{const b=await chromium.launch()
 async function partida(hash,coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#'+hash);await p.waitForTimeout(900);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(5))
  return {p,ctx,errs}
 }
 const tap=async(p,k)=>{await p.keyboard.down(k);await p.evaluate(()=>__step(1));await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const st=p=>p.evaluate(()=>{const D=__G.des;return {mode:__G.mode,chapter:__G.chapter,foes:__G.foes.length,score:__G.score,
  d:D&&{fase:D.fase,reloj:D.reloj,queda:D.queda,aciertos:D.aciertos,fallos:D.fallos,angulo:D.angulo,fase0:D.fase0,x:D.x,logrado:D.logrado,premio:D.premio,tipo:D.tipo},
  h:__G.heroes.map(h=>({x:h.x,z:h.z,hp:h.hp,mp:h.mp}))}})
 const empezar=async(p,j=0)=>{await p.evaluate(()=>__step(80));await tap(p,ATK[j])}
 // Péndulo: golpea cuando el péndulo va a cruzar el centro (bien) o en un extremo (mal).
 async function pendulo(p,quien,bien){
  for(let k=0;k<600;k++){
   const s=await st(p);if(!s.d||s.d.fase!=='juego')return s
   const prox=Math.abs(Math.sin(s.d.fase0+0.06))
   if(bien?prox<.1:prox>.97){await p.keyboard.press(ATK[quien[(s.d.aciertos+s.d.fallos)%quien.length]]);await p.evaluate(()=>__step(24))}
   else await p.evaluate(()=>__step(1))
  }
  return st(p)
 }
 // Carro: camina detrás y golpea a un ritmo de r pulsaciones por segundo, con uno o dos héroes.
 async function empujar(p,quien,ritmo){
  const cada=Math.round(60/ritmo/quien.length)
  for(let k=0;k<1200;k++){
   const s=await st(p);if(!s.d||s.d.fase!=='juego')return s
   const j=quien[k%quien.length]
   await p.evaluate(([j,i])=>{const h=__G.heroes[j],D=__G.des;if(h.x>D.x-1||h.x<D.x-3.4||Math.abs(h.z)>1.2){h.x=D.x-1.9-i*.05;h.z=j?.6:-.6}},[j,quien.indexOf(j)])
   await p.keyboard.press(ATK[j]);await p.evaluate(n=>__step(n),cada)
  }
  return st(p)
 }
 // Vuelta al combate: llega la oleada; se la limpia y la práctica termina.
 async function combate(p){
  for(let k=0;k<40;k++){await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=e.dead||.001};__step(30)});if(await p.evaluate(()=>__G.mode)!=='live')break}
  return p.evaluate(()=>__G.mode)
 }

 // ——— Péndulo 1J ———
 let {p,ctx,errs}=await partida('pendulo',false),s=await st(p)
 check(s.mode==='live'&&s.chapter===14&&s.d?.tipo==='pendulo'&&s.d.fase==='instrucciones'&&s.foes===0,'péndulo: arranca en El Taller con las instrucciones y sin guardias')
 if(shots)await p.screenshot({path:path.join(shots,'instrucciones.png')})
 await tap(p,'KeyZ');s=await st(p)
 check(s.d.fase==='instrucciones','un golpe apurado no saltea las instrucciones')
 await p.evaluate(()=>__step(80));await tap(p,'ArrowDown');s=await st(p)
 check(!s.d.reloj,'ABAJO apaga el reloj');await tap(p,'ArrowDown')
 check((await st(p)).d.reloj,'ABAJO lo vuelve a prender')
 await tap(p,'KeyZ');s=await st(p);check(s.d.fase==='juego','GOLPE empieza')
 // Pausa.
 const q0=s.d.queda;await tap(p,'Enter');await p.evaluate(()=>__step(90));const q1=(await st(p)).d.queda
 check(Math.abs(q1-q0)<.1,'en pausa el reloj no corre');await tap(p,'Enter')
 await p.evaluate(()=>__step(10))
 s=await pendulo(p,[0],true)
 if(shots)await p.screenshot({path:path.join(shots,'pendulo-logrado.png')})
 check(s.d?.logrado===true&&s.d.premio>=500,`1J: tres aciertos logran el péndulo (premio ${s.d?.premio})`)
 check(s.h[0].mp===100,'el premio también llena el poder')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live','después del resultado vuelve el combate: llega la oleada')
 check(await combate(p)==='finished','al limpiar la oleada, la zona se supera')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Péndulo: fallar no hace perder el nivel ———
 ;({p,ctx,errs}=await partida('pendulo',false));await empezar(p)
 s=await pendulo(p,[0],false)
 check(s.d?.logrado===false&&s.d.fallos===6,'seis golpes a destiempo: «casi», sin premio')
 const sc=s.score;await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live'&&s.score===sc,'al fallar no se pierde el nivel: sigue la oleada, sin puntos de premio')
 await ctx.close()
 // Sin reloj no hay límite de tiempo.
 ;({p,ctx,errs}=await partida('pendulo',false));await p.evaluate(()=>__step(80));await tap(p,'ArrowDown');await tap(p,'KeyZ')
 await p.evaluate(()=>__step(60*40));s=await st(p)
 check(s.d?.fase==='juego'&&!s.d.reloj,'sin reloj, 40 s después el desafío sigue esperando')
 await ctx.close()
 // Con reloj, quedarse quieto termina en «casi» al acabarse el tiempo.
 ;({p,ctx,errs}=await partida('pendulo',false));await empezar(p);await p.evaluate(()=>__step(60*25));s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'con reloj, al acabarse el tiempo termina sin premio')
 await ctx.close()

 // ——— Péndulo 2J: comparten los intentos ———
 ;({p,ctx,errs}=await partida('pendulo',true));await empezar(p,1)
 s=await pendulo(p,[0,1],true)
 check(s.d?.logrado===true,'2J: J1 y J2 se turnan y logran el péndulo')
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Carro 1J ———
 ;({p,ctx,errs}=await partida('empujar',false));s=await st(p)
 check(s.chapter===1&&s.d?.tipo==='empujar'&&s.foes===0,'carro: arranca en el mercado, sin guardias')
 await empezar(p)
 // Lejos del carro, golpear no empuja.
 await p.evaluate(()=>{__G.heroes[0].x=5});const x0=(await st(p)).d.x;await tap(p,'KeyZ')
 check((await st(p)).d.x===x0,'lejos del carro, golpear no lo mueve')
 // Si nadie empuja, vuelve.
 await p.evaluate(()=>{__G.des.x=0});await p.evaluate(()=>__step(60));s=await st(p)
 check(s.d.x<-.5,'si nadie empuja, el carro vuelve para atrás')
 await p.evaluate(()=>{__G.des.x=-3.2})
 const t0=await p.evaluate(()=>__G.des.queda)
 s=await empujar(p,[0],5)
 if(shots)await p.screenshot({path:path.join(shots,'carro-1j.png')})
 check(s.d?.logrado===true,`1J: a 5 golpes por segundo llega a la marca (${(t0-s.d.queda).toFixed(1)} s)`)
 await p.evaluate(()=>__step(160));check(await combate(p)==='finished','1J: vuelve el combate y se supera la zona')
 check(!errs.length,'carro 1J: sin errores '+errs.join(' '))
 await ctx.close()
 // Despacio no alcanza: fallar sin perder el nivel.
 ;({p,ctx,errs}=await partida('empujar',false));await empezar(p)
 s=await empujar(p,[0],3)
 check(s.d?.logrado===false,'a 3 golpes por segundo el tiempo no alcanza: «casi»')
 await p.evaluate(()=>__step(160));s=await st(p);check(!s.d&&s.mode==='live'&&s.foes>0,'y la zona sigue con la oleada')
 await ctx.close()

 // ——— Carro 2J: empujan juntos ———
 ;({p,ctx,errs}=await partida('empujar',true));await empezar(p)
 const u0=await p.evaluate(()=>__G.des.queda)
 s=await empujar(p,[0,1],8)
 if(shots)await p.screenshot({path:path.join(shots,'carro-2j.png')})
 check(s.d?.logrado===true,`2J: empujando juntos llegan a la marca (${(u0-s.d.queda).toFixed(1)} s)`)
 check(!errs.length,'carro 2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
