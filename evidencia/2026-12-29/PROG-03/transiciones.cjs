// PROG-03 · Prueba del reproductor de transiciones (Mar Rojo → Shushán).
// Cada ruta (terminar sola, Enter, toque, golpe, pérdida de foco, pausa y recurso ausente) tiene que avanzar
// exactamente una zona, sin daño y con un solo guardado.
// Uso: python3 build.py && node evidencia/2026-12-29/PROG-03/transiciones.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`
window.__G={get heroes(){return heroes},get chapter(){return chapter},get mode(){return leonMode},get mar(){return mar},get travel(){return travel},get tr(){return transicion},enter:i=>enterEgypt(i)}
`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'prog03-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 async function ruta(nombre,{coop=false,quitar=[],accion}){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file);await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Digit1');await p.evaluate(()=>__step(10))
  // Recurso ausente: la imagen queda en el documento (el juego la usa para dibujar el mar) pero figura sin cargar.
  await p.evaluate(ids=>{for(const id of ids){const el=document.getElementById(id);if(el)Object.defineProperty(el,'naturalWidth',{get:()=>0})}},quitar)
  // Al Mar Rojo, con el mar abierto y los héroes en la otra orilla.
  await p.evaluate(()=>{__G.enter(3);__G.mar.fase='orilla';__G.mar.apertura=1;__step(2);window.__saves=0})
  for(let k=0;k<200&&await p.evaluate(()=>__G.mode==='live'&&__G.chapter===3);k++)
   await p.evaluate(()=>{for(const h of __G.heroes){h.x=Math.max(h.x,5.4);h.hp=120;h.inv=9}__step(3)})
  const st=()=>p.evaluate(()=>({mode:__G.mode,chapter:__G.chapter,saves:__saves,hp:__G.heroes.map(h=>h.hp),tr:__G.tr&&{n:__G.tr.cuadros.length,i:__G.tr.i,t:+__G.tr.t.toFixed(2),pausa:__G.tr.pausa,destino:__G.tr.destino}}))
  await p.evaluate(()=>{for(const h of __G.heroes){h.hp=100;h.inv=0}})
  const antes=await st()
  await accion(p,st,antes)
  for(let k=0;k<400&&(await st()).chapter===3;k++)await p.evaluate(()=>__step(1))
  const fin=await st()
  check(fin.chapter===4&&fin.mode==='live',`${nombre}: llega a la zona 4 (Shushán) y sigue el juego`)
  check(fin.saves===1,`${nombre}: guarda una sola vez (${fin.saves})`)
  check(fin.hp.every(v=>v===100),`${nombre}: sin daño al llegar (${fin.hp})`)
  check(!errs.length,`${nombre}: sin errores ${errs.join(' ')}`)
  await ctx.close()
  return antes
 }
 const enTrans=(nombre,a,n=2)=>{check(a.mode==='trans'&&a.tr&&a.tr.n===n&&a.tr.destino===4,`${nombre}: arranca la transición con ${n} cuadros hacia la zona 4`)}

 await ruta('termina sola',{accion:async(p,st,a)=>{
  enTrans('termina sola',a)
  if(shots){fs.mkdirSync(shots,{recursive:true})
   await p.evaluate(()=>__step(60));await p.screenshot({path:path.join(shots,'cuadro-mar.png')})
   await p.evaluate(()=>__step(120));await p.screenshot({path:path.join(shots,'cuadro-shushan.png')})}
  await p.evaluate(()=>__step(60))
  const m=await st();check(m.mode==='trans'||m.chapter===4,'termina sola: corre sin tocar nada')
 }})
 await ruta('Enter',{coop:true,accion:async(p,st,a)=>{
  enTrans('Enter',a)
  await p.evaluate(()=>__step(30));await p.keyboard.press('Enter');await p.evaluate(()=>__step(2))
  const m=await st();check(m.mode==='live'&&m.chapter===4,'Enter: saltea en el acto')
 }})
 await ruta('toque',{accion:async(p,st,a)=>{
  await p.evaluate(()=>__step(20));await p.mouse.click(640,360);await p.evaluate(()=>__step(2))
  const m=await st();check(m.mode==='live'&&m.chapter===4,'toque: saltea en el acto')
 }})
 await ruta('golpe de J2',{coop:true,accion:async(p,st,a)=>{
  await p.evaluate(()=>__step(20));await p.keyboard.press('KeyF');await p.evaluate(()=>__step(2))
  const m=await st();check(m.mode==='live'&&m.chapter===4,'golpe de J2 (F): saltea')
 }})
 await ruta('pérdida de foco',{accion:async(p,st,a)=>{
  await p.evaluate(()=>__step(30));await p.evaluate(()=>window.onblur())
  const x=await st();await p.evaluate(()=>__step(600));const y=await st()
  check(x.tr.pausa&&y.mode==='trans'&&y.tr.t===x.tr.t&&y.tr.i===x.tr.i,`pérdida de foco: queda en pausa y no corre (${x.tr.t} → ${y.tr.t})`)
  if(shots)await p.screenshot({path:path.join(shots,'pausa.png')})
  await p.keyboard.press('KeyF');await p.evaluate(()=>__step(5))
  check((await st()).mode==='trans','pérdida de foco: en pausa un golpe no saltea')
  await p.keyboard.press('Enter');await p.evaluate(()=>__step(5))
  const z=await st();check(z.mode==='trans'&&!z.tr.pausa&&z.tr.t>y.tr.t,'pérdida de foco: Enter la reanuda')
 }})
 await ruta('pausa con Esc',{accion:async(p,st,a)=>{
  await p.evaluate(()=>__step(30));await p.keyboard.press('Escape')
  const x=await st();await p.evaluate(()=>__step(300));const y=await st()
  check(x.tr.pausa&&y.tr.t===x.tr.t,'Esc: congela la transición')
  await p.keyboard.press('Escape');await p.evaluate(()=>__step(5))
  check(!(await st()).tr.pausa,'Esc otra vez: la reanuda')
 }})
 await ruta('falta una imagen',{quitar:['fondo4'],accion:async(p,st,a)=>{enTrans('falta una imagen',a,1)}})
 await ruta('faltan todas',{quitar:['fondo4','mar'],accion:async(p,st,a)=>{
  check(a.mode==='live'&&a.chapter===4,'faltan todas: pasa directo a la zona 4, sin transición')
 }})
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
