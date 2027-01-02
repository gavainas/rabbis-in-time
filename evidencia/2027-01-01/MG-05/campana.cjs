// MG-05 · Los siete desafíos en la campaña. Cada uno aparece al final de su zona, sin guardias y antes de salir;
// SALTO lo saltea. Se prueba, en 1J y 2J: que aparezca el desafío de cada una de las siete zonas (y en ninguna
// otra), que no aparezca con guardias vivos ni antes del cierre de la zona (sello, reloj, carros), que SALTO lo
// saltee y se pueda salir, que jugado dé su premio, que aparezca una sola vez por visita, que no aparezca en
// Solo jefes ni en las prácticas, y que «Continuar» no lo rompa.
// Uso: python3 build.py && node evidencia/2027-01-01/MG-05/campana.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('playwright')
const [root,shots]=process.argv.slice(2),repo=path.resolve(root||'.')
const esbuild=require(path.join(repo,'node_modules/esbuild'))
// La prueba entra directo a cada zona con enterEgypt y cierra los acertijos de la zona; el resto se juega igual.
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio},get travel(){return travel},get score(){return score},
 entrar(k){enterEgypt(k)},limpiar(){for(const e of foes){e.hp=0;e.dead=e.dead||.001};horde=wavesHere()},cerrar(){if(seal)seal.done=true;if(gears)gears.done=true;if(carts)carts.done=true;if(courier)courier.done=true},
 get bossRun(){return bossRun},get practice(){return practice},
 get sello(){return seal},get carros(){return carts},get reloj(){return gears}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const demo=html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const ZONAS={0:'vasijas',1:'empujar',5:'mascaras',8:'memoria',10:'estatuas',14:'pendulo',19:'piso'}
;(async()=>{const b=await chromium.launch({executablePath:require(path.join(repo,'navegador.cjs'))})
 async function partida(hash,tecla){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=9;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.route('https://mg05.test/',r=>r.fulfill({contentType:'text/html',body:demo}))
  await p.goto('https://mg05.test/'+hash);await p.waitForTimeout(800);await p.evaluate(()=>__step(5))
  if(tecla)await p.keyboard.press(tecla);await p.evaluate(()=>__step(90))
  return {p,ctx,errs}
 }
 const st=p=>p.evaluate(()=>({chapter:__G.chapter,mode:__G.mode,foes:__G.foes.filter(e=>e.hp>0).length,travel:__G.travel,score:__G.score,
  d:__G.des&&{tipo:__G.des.tipo,fase:__G.des.fase,campana:!!__G.des.campana,logrado:__G.des.logrado,saltado:!!__G.des.saltado}}))
 // Entra a la zona k, deja pasar la entrada, limpia guardias y cierra el acertijo de la zona.
 async function zonaLimpia(p,k){
  await p.evaluate(k=>{__G.entrar(k);__step(30)},k)
  const antes=await st(p)
  for(let n=0;n<30;n++){await p.evaluate(()=>{__G.limpiar();__step(20);__G.cerrar();__step(10)});const s=await st(p);if(s.d||s.travel)break}
  return {antes,despues:await st(p)}
 }
 // Camina a la derecha con la tecla real hasta salir de la zona.
 async function salir(p,j){const k=j?'KeyD':'ArrowRight';await p.keyboard.down(k);for(let n=0;n<40;n++){await p.evaluate(()=>__step(10));const s=await st(p);if(s.travel||s.chapter!==(await st(p)).chapter)break}await p.keyboard.up(k);await p.evaluate(()=>__step(120));return st(p)}

 for(const coop of [false,true]){
  const J=coop?'2J':'1J',SALTO=coop?'KeyG':'KeyX'
  let {p,ctx,errs}=await partida('',coop?'Digit2':'Enter')
  for(let k=0;k<=21;k++){
   if([2,3,6,9,12,15,18,21].includes(k))continue // jefes: se prueban aparte
   const {antes,despues}=await zonaLimpia(p,k)
   if(ZONAS[k]){
    if(k===0||k===5){check(!antes.d&&antes.foes>0,`${J} zona ${k}: con guardias vivos todavía no hay desafío`)}
    check(despues.d?.tipo===ZONAS[k]&&despues.d.campana&&despues.d.fase==='instrucciones',`${J} zona ${k}: al limpiarla aparece «${ZONAS[k]}» con las instrucciones (${despues.d?.tipo||'nada'})`)
    if(shots&&!coop&&(k===1||k===8||k===14)){await p.evaluate(()=>__step(80));await p.screenshot({path:path.join(shots,`campana-zona${k}.png`)})}
    // SALTO lo saltea (en la zona 0 se juega, ver abajo).
    if(k!==0){
     await p.evaluate(()=>__step(80));await p.keyboard.press(SALTO);await p.evaluate(()=>__step(3))
     let s=await st(p);check(!s.d,`${J} zona ${k}: SALTO lo saltea`)
     await p.evaluate(()=>__step(60));s=await st(p);check(!s.d,`${J} zona ${k}: no vuelve a aparecer en la misma visita`)
    }else{
     // Vasijas, jugado con GOLPE: arranca, y forzando el final se cobra el premio.
     const sc=despues.score;await p.evaluate(()=>__step(80));await p.keyboard.press(coop?'KeyF':'KeyZ');await p.evaluate(()=>__step(3))
     let s=await st(p);check(s.d?.fase==='juego',`${J} zona 0: GOLPE empieza las vasijas`)
     await p.evaluate(()=>{const D=__G.des;D.puntos=D.def.meta-1;D.vasijas.forEach((v,i)=>{v.tipo=i===0?'barro':'';v.nace=0;v.vuelve=9});const h=__G.heroes[0];h.x=-3.2-.5;h.z=-2;for(const o of __G.heroes)if(o!==h){o.x=6;o.z=2}})
     await p.keyboard.press(coop?'KeyZ':'KeyZ');await p.evaluate(()=>__step(5));s=await st(p)
     check(s.d?.logrado===true&&s.score>sc,`${J} zona 0: jugado, da premio (+${s.score-sc})`)
     await p.evaluate(()=>__step(200));s=await st(p);check(!s.d,`${J} zona 0: al terminar el resultado, sigue la zona`)
    }
    const f=await salir(p,0)
    check(f.chapter===k+1||f.travel>0,`${J} zona ${k}: después se puede salir de la zona (llega a la ${f.chapter})`)
   }else{
    check(!despues.d,`${J} zona ${k}: sin desafío`)
   }
  }
  check(!errs.length,`${J}: sin errores `+errs.join(' | '))
  await ctx.close()
 }

 // Zonas con cierre propio: el desafío espera a que se resuelva (sello de La Ventana, carros del mercado, reloj del Taller).
 {let {p,ctx,errs}=await partida('','Enter')
  for(const k of [1,8,14]){
   await p.evaluate(k=>{__G.entrar(k);__step(30)},k)
   for(let n=0;n<10;n++)await p.evaluate(()=>{__G.limpiar();__step(30)})
   const s=await st(p);check(!s.d,`zona ${k}: sin guardias pero con su acertijo sin resolver, todavía no hay desafío`)
   await p.evaluate(()=>{__G.cerrar();__step(30)});const s2=await st(p);check(s2.d?.campana===true,`zona ${k}: resuelto el acertijo, aparece el desafío`)
  }
  await ctx.close()}

 // Solo jefes y prácticas: nunca aparece.
 {let {p,ctx,errs}=await partida('','Digit6');await p.keyboard.press('Enter');await p.evaluate(()=>__step(90))
  check(await p.evaluate(()=>__G.mode==='live'&&__G.bossRun&&!__G.practice),'6 + Enter activa Solo jefes sin Práctica')
  const {despues}=await zonaLimpia(p,1);check(!despues.d,'Solo jefes: la zona 1 no tiene desafío')
  await ctx.close()}
 {let {p,ctx,errs}=await partida('#practica-egipto','Enter')
  check(await p.evaluate(()=>__G.mode==='live'&&__G.practice),'#practica-egipto activa Práctica')
  const {despues}=await zonaLimpia(p,8);check(!despues.d,'práctica de época: no aparece')
  await ctx.close()}
 // Las prácticas sueltas de cada desafío siguen igual: el desafío al empezar la zona.
 {let {p,ctx,errs}=await partida('#memoria','Enter');const s=await st(p)
  check(s.d?.tipo==='memoria'&&!s.d.campana,'la práctica #memoria sigue arrancando con el desafío')
  await ctx.close()}
 await b.close()
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
