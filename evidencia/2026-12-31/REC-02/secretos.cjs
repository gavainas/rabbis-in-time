// REC-02 · Secretos con herramientas que guardan un recuerdo.
// Los Olivos (zona 7): la soga baja algo colgado de la rama alta. La Ventana (zona 8): los lentes muestran
// un secreto en el muro. Se prueba con uno y dos jugadores, que la zona ofrezca la herramienta (acceso
// individual), que el recuerdo se guarde aparte de la partida y que repetirlo no duplique nada.
// Uso: python3 build.py && node evidencia/2026-12-31/REC-02/secretos.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get shots(){return shots},get tools(){return tools},get loot(){return loot},get score(){return score},get mode(){return leonMode},enter:i=>enterEgypt(i),cuenta:()=>cuentaRecuerdos()}
import {cuenta as cuentaRecuerdos} from './recuerdos.js'`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'rec02-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file);await p.waitForTimeout(900);await p.evaluate(()=>{localStorage.removeItem('rabbisLeonRecuerdos');__step(5)})
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(10))
  return {p,ctx,errs}
 }
 const T=(p)=>({
  tap:async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))},
  calm:n=>p.evaluate(n=>{for(let k=0;k<n;k++){for(const e of __G.foes){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(1)}},n),
  put:(j,x,z,dir=1)=>p.evaluate(([j,x,z,dir])=>{const h=__G.heroes[j];h.x=x;h.z=z;h.dir=dir;h.stun=0;h.hp=Math.max(h.hp,100);for(const o of __G.heroes)if(o!==h){o.x=-6;o.z=1.8};__step(1)},[j,x,z,dir]),
  pts:()=>p.evaluate(()=>__G.tools.points.map(q=>({...q}))),
  pick:(j,t)=>p.evaluate(([j,t])=>{const T=__G.tools;T.sel[j]=T.have.indexOf(t);T.rest[j]=0;T.lens[j]=0},[j,t]),
  rec:()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rabbisLeonRecuerdos')||'{"ids":{}}').ids),
  // Camina hasta la tarjeta y la junta.
  juntar:(j)=>p.evaluate(j=>{const o=__G.loot.find(o=>o.recuerdo);if(!o)return false;const h=__G.heroes[j];h.x=o.x;h.z=o.z;for(let k=0;k<6;k++)__step(1);return !__G.loot.includes(o)},j),
 })
 const zona=async(p,i)=>{await p.evaluate(i=>__G.enter(i),i);await T(p).calm(20)}
 // Toma la herramienta que la zona ofrece, pasando por encima.
 async function tomar(p,j,tool){const t=T(p);const g=(await t.pts()).find(q=>q.kind==='regalo'&&q.tool===tool);if(!g)return false
  await t.put(j,g.x,g.z);await t.calm(4);return p.evaluate(tool=>__G.tools.have.includes(tool),tool)}
 async function soga(p,j,key){
  const t=T(p),q=(await t.pts()).find(q=>q.recuerdo==='judea-olivos')
  await t.pick(j,'soga');await t.put(j,q.x-3,q.z,1);await t.tap(key);await t.calm(6)
  return {done:(await t.pts()).find(x=>x.key===q.key).done,card:await p.evaluate(()=>__G.loot.some(o=>o.recuerdo==='judea-olivos'))}
 }
 async function lentes(p,j,key,cap){
  const t=T(p),q=(await t.pts()).find(q=>q.recuerdo==='judea-ventana')
  await t.pick(j,'lentes');await t.put(j,q.x,q.z+.2,1)
  // Sin prender los lentes el secreto no se ve.
  const oculto=(await t.pts()).find(x=>x.key===q.key).show<=0
  await t.tap(key);await t.calm(20)
  if(cap)await p.screenshot({path:cap})
  const visto=(await t.pts()).find(x=>x.key===q.key).show>0
  await t.tap(key);await t.calm(6)
  return {oculto,visto,done:(await t.pts()).find(x=>x.key===q.key).done,card:await p.evaluate(()=>__G.loot.some(o=>o.recuerdo==='judea-ventana'))}
 }

 // ——— Un jugador, empezando sin herramientas (como desde el selector) ———
 let {p,ctx,errs}=await partida(false),t=T(p)
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[0,3]','el contador marca 0 / 3 (el de la vasija y dos secretos)')
 await p.evaluate(()=>{__G.tools.have.length=0});await zona(p,7)
 check(await tomar(p,0,'soga'),'Los Olivos: sin herramientas, la zona ofrece la soga y se toma')
 let s=await soga(p,0,'KeyS')
 check(s.done&&s.card,'Los Olivos: la soga baja el secreto y cae la tarjeta del recuerdo')
 check(await t.juntar(0)&&(await t.rec())['judea-olivos']?.era==='judea','juntarla guarda «La rama más alta» con su época')
 await zona(p,8)
 check(await tomar(p,0,'lentes'),'La Ventana: la zona ofrece los lentes y se toman')
 let l=await lentes(p,0,'KeyS',shots&&(fs.mkdirSync(shots,{recursive:true}),path.join(shots,'ventana-lentes.png')))
 check(l.oculto,'La Ventana: sin los lentes el secreto no se ve')
 check(l.visto&&l.done&&l.card,'La Ventana: con los lentes se ve, se abre y cae la tarjeta')
 if(shots){await t.put(0,-4,0);await p.screenshot({path:path.join(shots,'tarjeta.png')})}
 check(await t.juntar(0)&&(await t.rec())['judea-ventana'],'juntarla guarda «Detrás del revoque»')
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[2,3]','el contador pasa a 2 / 3')
 // Reintentar la zona devuelve sus premios (como el puntaje), pero el recuerdo ya está guardado.
 await zona(p,8)
 const s0=await p.evaluate(()=>__G.score);l=await lentes(p,0,'KeyS')
 check(l.done&&!l.card&&await p.evaluate(s0=>__G.score-s0>=500,s0),'al reintentar la zona, el secreto ya guardado da 500 puntos y no otra tarjeta')
 check(Object.keys(await t.rec()).length===2,'no hay duplicados')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Dos jugadores: J2 encuentra los dos secretos solo ———
 ;({p,ctx,errs}=await partida(true));t=T(p)
 await p.evaluate(()=>{__G.tools.have.length=0});await zona(p,7)
 check(await tomar(p,1,'soga'),'2J: J2 toma la soga')
 s=await soga(p,1,'KeyK')
 check(s.done&&s.card&&await t.juntar(1),'2J: J2 baja el secreto de la rama con su botón (K) y lo junta')
 await zona(p,8);await tomar(p,1,'lentes')
 l=await lentes(p,1,'KeyK',shots&&path.join(shots,'ventana-2j.png'))
 check(l.visto&&l.done&&l.card&&await t.juntar(1),'2J: J2 ve y abre el secreto del muro con los lentes')
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[2,3]','2J: quedan guardados los dos')
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
