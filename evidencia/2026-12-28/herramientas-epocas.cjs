// PROG-06 · Herramientas de Judea a La Grieta: cada punto se resuelve, la ruta sin herramientas
// sigue abierta, el premio es único y se recuerda al continuar.
// Uso: node ../2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node herramientas-epocas.cjs <pagina.html> [carpeta-capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,shots]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const clock=()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}}
const ZONES={7:'LOS OLIVOS',8:'LA VENTANA',10:'VÍA APIA',11:'LOS ARCOS',13:'LA MURALLA',14:'EL TALLER',16:'MONTEVIDEO',17:'LA TERMINAL',19:'LOS RECUERDOS',20:'LA VITRINA'}
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});await ctx.addInitScript(clock)
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 const tap=async k=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(2))}
 const calm=n=>p.evaluate(n=>{for(let k=0;k<n;k++){for(const e of __G.foes){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__G.saltarDesafio();__step(1)}},n) // MG-05: el desafío de la campaña se saltea, como con SALTO
 const enter=async i=>{await p.evaluate(i=>__G.enter(i),i);await calm(20)}
 const put=(x,z,dir=1)=>p.evaluate(([x,z,dir])=>{const h=__G.heroes[0];h.x=x;h.z=z;h.dir=dir;h.stun=0;h.hp=Math.max(h.hp,100);__step(1)},[x,z,dir])
 const pts=()=>p.evaluate(()=>__G.tools.points.map(q=>({...q})))
 const pick=t=>p.evaluate(t=>{const T=__G.tools;T.sel[0]=T.have.indexOf(t);T.rest[0]=0;T.lens[0]=0},t)

 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))

 // Empezar Judea sin herramientas (como desde el selector): Los Olivos ofrece la soga.
 await p.evaluate(()=>{__G.tools.have.length=0});await enter(7)
 check((await pts()).some(q=>q.kind==='regalo'&&q.tool==='soga'),'sin herramientas, Los Olivos ofrece la soga')
 // Con todas las herramientas no aparece ningún regalo en ninguna zona.
 await p.evaluate(()=>{__G.tools.have.splice(0,9,'soga','lentes','panuelo')})
 let regalos=0,bloquea=0
 for(const z of Object.keys(ZONES)){await enter(+z);const q=await pts();regalos+=q.filter(x=>x.kind==='regalo').length;bloquea+=q.filter(x=>x.bloquea).length}
 check(regalos===0,'con las tres herramientas no reaparece ningún regalo')
 check(bloquea===0,'ningún punto bloquea la salida de su zona')
 // Sin matar a los jefes (el último terminaría la partida).
 for(const z of [9,12,15,18,21]){await p.evaluate(z=>{__G.enter(z);__step(1)},z);check((await pts()).length===0,'la zona de jefe '+z+' no tiene puntos')}

 // Resolver cada punto de cada zona.
 for(const [z,name] of Object.entries(ZONES)){
  await enter(+z)
  for(const q of await pts()){
   if(q.kind==='gancho'){
    await pick('soga');await put(q.x-3,q.z,1);await tap('KeyB')
    check((await pts()).find(x=>x.key===q.key).done,name+': la soga resuelve el gancho')
   }else if(q.kind==='oculto'){
    await pick('lentes');await put(q.x,q.z+(q.z<0?.2:-.2),1);await tap('KeyB');await calm(20)
    const s0=await p.evaluate(()=>__G.score)
    await tap('KeyB');await calm(4)
    const ok=(await pts()).find(x=>x.key===q.key).done
    check(ok,name+': los lentes muestran y abren lo oculto')
    if(q.premio==='casete')check(await p.evaluate(s0=>__G.score-s0>=1000,s0),name+': el casete suma 1000 puntos')
    if(shots&&z==='16'){await put(0,1.5);await p.screenshot({path:shots+'/montevideo.png'})}
   }else if(q.kind==='humo'){
    await pick('panuelo');const on=await p.evaluate(()=>__G.tools.scarf[0]);if(on)await tap('KeyB')
    await put(q.x,q.z);await calm(1);const h0=await p.evaluate(()=>__G.heroes[0].hp);await calm(70)
    const lost=await p.evaluate(h0=>__G.heroes[0].hp<h0,h0)
    await put(q.x-3,q.z);await tap('KeyB');await put(q.x,q.z);const h1=await p.evaluate(()=>__G.heroes[0].hp);await calm(70)
    check(lost&&await p.evaluate(h1=>__G.heroes[0].hp===h1,h1),name+': el humo resta vida sin pañuelo y no con él')
    await tap('KeyB')
   }
  }
 }

 // Premio único: al pasar de zona el casete de Montevideo ya no vuelve; al reintentar la misma zona, sí.
 await p.evaluate(()=>{const T=__G.tools;T.got.length=0;T.pending.length=0;T.zone=-1})
 await enter(16);const k16=(await pts()).find(q=>q.premio==='casete').key
 await pick('lentes');await put(3.8,-2);await tap('KeyB');await calm(20);await tap('KeyB');await calm(4)
 await enter(16)
 check(!(await pts()).find(q=>q.key===k16).done,'al reintentar la misma zona el casete vuelve (el puntaje también vuelve atrás)')
 await pick('lentes');await put(3.8,-2);await tap('KeyB');await calm(20);await tap('KeyB');await calm(4)
 check((await pts()).find(q=>q.key===k16).done,'en el reintento se puede volver a abrir')
 await enter(17);await enter(16)
 check((await pts()).find(q=>q.key===k16).done,'después de pasar de zona el casete ya no vuelve')

 // Continuar: el premio juntado se recuerda.
 await enter(17)
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('rabbisLeonPartida')))
 check(saved&&saved.toolsGot&&saved.toolsGot.includes(k16),'«Continuar» guarda los premios juntados')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
