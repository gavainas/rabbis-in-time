// MG-04 · Segunda variante: seguir las máscaras (Leon.html#mascaras, Puerta del Rey de Shushán).
// Usa el marco de MG-03. Se prueba que la mezcla mantenga el anillo bajo la misma máscara, que solo se pueda
// elegir al terminar de mezclar, el reloj que no corre mientras se mira, el acierto y el error, tres errores
// sin perder el nivel, y la partida jugada con teclas reales en 1J y 2J.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-04/mascaras.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio}}
import {posMascara as __pos} from './desafios.js';window.__pos=__pos`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg04m-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const ATK=['KeyZ','KeyF']
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#mascaras');await p.waitForTimeout(900);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(85))
  return {p,ctx,errs}
 }
 const st=p=>p.evaluate(()=>{const D=__G.des;return {mode:__G.mode,chapter:__G.chapter,foes:__G.foes.length,
  d:D&&{tipo:D.tipo,fase:D.fase,etapa:D.etapa,ronda:D.ronda,errores:D.errores,anillo:D.anillo,lugar:D.lugar.slice(),queda:D.queda,logrado:D.logrado,
   pos:[0,1,2].map(i=>__pos(D,i))}}})
 const hastaElegir=p=>p.evaluate(()=>{for(let k=0;k<900&&__G.des&&__G.des.fase==='juego'&&__G.des.etapa!=='elige';k++)__step(1)})
 // Se para frente a la máscara k (donde esté ahora) y la golpea con su tecla real.
 async function golpear(p,j,k){await p.evaluate(([j,k])=>{const h=__G.heroes[j],q=__pos(__G.des,k);h.x=q.x-.2;h.z=-1.3;h.stun=0;for(const o of __G.heroes)if(o!==h){o.x=-6;o.z=1.6};__step(1)},[j,k]);await p.keyboard.press(ATK[j]);await p.evaluate(()=>__step(4))}
 async function jugar(p,quien,cap){
  for(let g=0;g<12;g++){
   await hastaElegir(p);const s=await st(p);if(!s.d||s.d.fase!=='juego')return s
   await golpear(p,quien[g%quien.length],s.d.anillo)
   if(cap&&g===1)await p.screenshot({path:cap})
   await p.evaluate(()=>__step(70))
  }
  return st(p)
 }

 // ——— 1J ———
 let {p,ctx,errs}=await partida(false),s=await st(p)
 check(s.chapter===5&&s.d?.tipo==='mascaras'&&s.d.fase==='instrucciones'&&s.foes===0,'arranca en la Puerta del Rey con las instrucciones y sin guardias')
 await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(10));s=await st(p)
 check(s.d.fase==='juego'&&s.d.etapa==='muestra','GOLPE empieza: se muestra dónde está el anillo')
 if(shots)await p.screenshot({path:path.join(shots,'mascaras-muestra.png')})
 const anillo=s.d.anillo,q0=s.d.queda
 // Durante la muestra y la mezcla, golpear una máscara no cuenta.
 await golpear(p,0,anillo);s=await st(p)
 check(s.d.ronda===0&&s.d.errores===0,'antes de terminar de mezclar, golpear no cuenta')
 // La mezcla mueve las máscaras pero el anillo sigue bajo la misma.
 let movio=false
 const vistas=await p.evaluate(()=>{const v=[];for(let k=0;k<400&&__G.des.etapa!=='elige';k++){__step(1);v.push(__G.des.lugar.join(''))};return v})
 movio=new Set(vistas).size>1
 if(shots){/* captura a mitad de una mezcla en otra partida, más abajo */}
 s=await st(p)
 check(movio&&s.d.etapa==='elige'&&s.d.anillo===anillo,'la mezcla cambia de lugar las máscaras y el anillo sigue bajo la misma')
 check(Math.abs(s.d.queda-q0)<.05,'mientras se muestra y se mezcla el reloj no corre')
 // Error: otra máscara.
 const mal=[0,1,2].find(k=>k!==anillo);await golpear(p,0,mal);s=await st(p)
 check(s.d.errores===1&&s.d.etapa==='revela'&&s.d.ronda===0,'golpear otra máscara cuenta un error y muestra dónde estaba')
 if(shots)await p.screenshot({path:path.join(shots,'mascaras-error.png')})
 await p.evaluate(()=>__step(80));s=await st(p)
 check(s.d.etapa==='muestra'||s.d.etapa==='mezcla','después del error se repite la ronda con una mezcla nueva')
 s=await jugar(p,[0],shots&&path.join(shots,'mascaras-1j.png'))
 check(s.d?.logrado===true&&s.d.ronda===3,'1J: tres aciertos logran el desafío')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live','después del resultado llega la oleada')
 for(let k=0;k<40;k++){await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=e.dead||.001};__step(30)});if(await p.evaluate(()=>__G.mode)!=='live')break}
 check(await p.evaluate(()=>__G.mode)==='finished','al limpiarla, la zona se supera')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Tres errores ———
 ;({p,ctx,errs}=await partida(false));await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(3))
 for(let e=0;e<3;e++){await hastaElegir(p);const q=await st(p);if(q.d.etapa!=='elige')break;await golpear(p,0,[0,1,2].find(k=>k!==q.d.anillo));await p.evaluate(()=>__step(80))}
 s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'tres errores: termina sin premio')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.mode==='live'&&s.foes>0,'fallar no hace perder el nivel: sigue la oleada')
 await ctx.close()

 // ——— 2J ———
 ;({p,ctx,errs}=await partida(true));await p.keyboard.press('KeyF');await p.evaluate(()=>__step(3))
 if(shots){await p.evaluate(()=>{for(let k=0;k<300&&!__G.des.cambio;k++)__step(1);__step(14)});await p.screenshot({path:path.join(shots,'mascaras-mezcla.png')})}
 s=await jugar(p,[1,0],shots&&path.join(shots,'mascaras-2j.png'))
 check(s.d?.logrado===true,'2J: J2 y J1 se turnan para elegir y lo logran')
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
