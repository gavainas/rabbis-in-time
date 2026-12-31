// REC-01 · Prueba de la colección persistente: recuerdo dentro de una vasija del mercado de Egipto.
// Romper y juntar con teclas reales, guardado por id y época aparte de la partida, contador y tarjeta
// en el menú, recarga, partida nueva, duplicados y recuerdo juntado por J2.
// Uso: python3 build.py && node evidencia/2026-12-31/REC-01/recuerdos.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`import {cuenta as __cuenta} from './recuerdos.js'
window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get jars(){return jars},get loot(){return loot},get panel(){return panelRecuerdos},get notice(){return notice},enter:i=>enterEgypt(i),cuenta:()=>__cuenta()}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+'\n'+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'rec01-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const abrir=async()=>{await p.goto('file://'+file);await p.waitForTimeout(900);await p.evaluate(()=>__step(5))}
 const tap=async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const guardado=()=>p.evaluate(()=>({rec:localStorage.getItem('rabbisLeonRecuerdos'),partida:localStorage.getItem('rabbisLeonPartida')}))
 // Romper la vasija del recuerdo y juntar lo que cae, con el héroe j (teclas reales).
 async function romperYJuntar(j){
  const [z,der]=j?['KeyF','KeyD']:['KeyZ','ArrowRight']
  await p.evaluate(j=>{for(const e of __G.foes){e.hp=0;e.dead=.001};const v=__G.jars.find(v=>'recuerdo' in v),h=__G.heroes[j];h.x=v.x-1;h.z=v.z;h.dir=1;for(const o of __G.heroes)if(o!==h)o.x=4;__step(2)},j)
  // Lo que cae se mira cuadro por cuadro: el héroe puede juntarlo enseguida.
  await p.keyboard.down(z)
  const caida=await p.evaluate(()=>{const vistos=new Set,out=[];for(let k=0;k<22;k++){__step(1);for(const o of __G.loot)if(!vistos.has(o)){vistos.add(o);out.push({x:o.x,z:o.z,recuerdo:o.recuerdo||null})}};return out})
  await p.keyboard.up(z)
  await p.keyboard.down(der);await p.evaluate(()=>__step(14));await p.keyboard.up(der);await p.evaluate(()=>__step(10))
  return caida
 }

 await abrir();await p.evaluate(()=>{localStorage.clear()});await abrir()
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[0,3]','menú: sin recuerdos, el contador marca 0 / 3')
 await tap('KeyM')
 check(await p.evaluate(()=>__G.panel),'M abre el panel de recuerdos')
 if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,'panel-vacio.png')})}
 await tap('Enter')
 check(await p.evaluate(()=>!__G.panel&&__G.mode==='ready'),'Enter cierra el panel sin arrancar la partida')
 // Partida solo: el mercado tiene la vasija del recuerdo.
 await tap('Enter');await p.evaluate(()=>{__G.enter(1);__step(5)})
 check(await p.evaluate(()=>__G.jars.some(v=>v.recuerdo==='egipto-mercado')),'en el mercado hay una vasija con el recuerdo')
 let caida=await romperYJuntar(0)
 check(caida.some(o=>o.recuerdo==='egipto-mercado'),'romper la vasija suelta el recuerdo')
 let g=await guardado(),rec=JSON.parse(g.rec||'{}')
 check(rec.v===1&&rec.ids&&rec.ids['egipto-mercado']&&rec.ids['egipto-mercado'].era==='egipto','juntarlo lo guarda por id y época')
 check(await p.evaluate(()=>/RECUERDO/.test(__G.notice)),'aparece el cartel del recuerdo')
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[1,3]','el contador pasa a 1 / 3')
 check(!g.partida||!/egipto-mercado/.test(g.partida),'la partida guardada no lleva el recuerdo (va aparte)')
 if(shots)await p.screenshot({path:path.join(shots,'juntado.png')})
 // Duplicado: volver a entrar al mercado, la vasija da comida común y no suma otro.
 await p.evaluate(()=>{__G.enter(1);__step(5)})
 check(await p.evaluate(()=>__G.jars.some(v=>'recuerdo' in v&&v.recuerdo===null)),'ya encontrado, la vasija sigue pero sin recuerdo')
 caida=await romperYJuntar(0)
 check(caida.length&&caida.every(o=>!o.recuerdo),'romperla otra vez da comida común')
 rec=JSON.parse((await guardado()).rec)
 check(Object.keys(rec.ids).length===1&&JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[1,3]','no hay duplicados')
 // Recarga y partida nueva.
 await abrir()
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[1,3]','después de recargar sigue 1 / 3')
 await tap('KeyM');if(shots)await p.screenshot({path:path.join(shots,'panel-tarjeta.png')});await tap('KeyM')
 await p.evaluate(()=>localStorage.removeItem('rabbisLeonPartida'))
 await tap('Enter');await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)})
 await tap('KeyR');await p.evaluate(()=>__step(5))
 check(await p.evaluate(()=>__G.mode)==='ready'&&JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[1,3]','borrar la partida, perder y volver al menú no lo borra')
 // J2: lo junta el segundo jugador.
 await p.evaluate(()=>localStorage.removeItem('rabbisLeonRecuerdos'));await abrir()
 await tap('Digit2');await p.evaluate(()=>{__G.enter(1);__step(5)})
 caida=await romperYJuntar(1)
 check(caida.some(o=>o.recuerdo),'2J: J2 rompe la vasija y suelta el recuerdo')
 check(JSON.stringify(await p.evaluate(()=>__G.cuenta()))==='[1,3]','2J: J2 lo junta y cuenta para la colección')
 // Táctil: tocar el contador abre el panel y otro toque lo cierra.
 await abrir()
 const box=await p.evaluate(()=>{const r=document.querySelector('canvas:last-of-type')?.getBoundingClientRect();return r&&{x:r.x,y:r.y,w:r.width,h:r.height}})
 await p.mouse.click(box.x+(428+107)*box.w/1280,box.y+(552+17)*box.h/720);await p.evaluate(()=>__step(2))
 const abierto=await p.evaluate(()=>__G.panel)
 await p.mouse.click(box.x+640*box.w/1280,box.y+300*box.h/720);await p.evaluate(()=>__step(2))
 check(abierto&&await p.evaluate(()=>!__G.panel&&__G.mode==='ready'),'tocar el contador abre el panel y otro toque lo cierra')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
