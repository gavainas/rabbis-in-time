// JF-05 · Inspectora · El sello. Prueba de los tres actos en el Andén 04.
// Uso: node inspectora.cjs <pagina con __G y __G.hit> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=4;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>__G.enter(18))
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5;a.z=0});__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.leader==='INSPECTORA')})
  if(ok)break
 }
 await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(2)})
 return p
}
const R=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='INSPECTORA');return e&&{hp:e.hp,total:e.total,act:e.act,tired:e.tired,x:e.x,z:e.z,dir:e.dir,stamp:e.stamp&&{t:e.stamp.t,done:e.stamp.done,n:e.stamp.at.length},bag:e.bag&&{t:e.bag.t,z:e.bag.z,x:e.bag.x,dir:e.bag.dir},escort:__G.foes.filter(f=>!f.leader&&f.hp>0).length}})
async function until(p,cond,n=900,each){for(let i=0;i<n;i++){if(each)await each();await p.evaluate(()=>__step(1));const s=await R(p);if(cond(s))return s}return R(p)}
const keep=p=>()=>p.evaluate(()=>{__G.heroes.forEach(h=>{if(h.hp<60)h.hp=120})})
// Prepara un sellazo con el jugador delante (dentro) o en otra fila (fuera) y mide el daño.
const slam=(p,inside)=>p.evaluate(inside=>{
 const e=__G.foes.find(e=>e.leader==='INSPECTORA'),h=__G.heroes[0]
 h.inv=0;h.hp=120;h.y=0;h.vy=0
 let lost=0
 for(let i=0;i<90&&e.stamp;i++){h.x=e.x+e.dir*1.7;h.z=inside?e.z:e.z+(e.z>0?-2:2);h.vx=0;__step(1);if(h.hp<120){lost=120-h.hp;break}}
 h.inv=99;return lost},inside)
const next=(p,act)=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='INSPECTORA');e.tired=0;e.stamp=null;e.bag=null;__G.hit(e,500,e.dir)})
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await R(p)
 check(k&&k.total===660,`individual: tres actos de 220 (${k&&k.total})`)
 // Acto 1: un sellazo delante; pega dentro, no fuera; después queda pegado.
 k=await until(p,s=>s.stamp,900,keep(p))
 check(k.stamp&&k.stamp.n===1,'individual: en el acto 1 marca un solo sellazo')
 if(out){await p.evaluate(()=>__step(30));await p.screenshot({path:`${out}/sellazo.png`})}
 const inside=await slam(p,true)
 check(inside>0,`individual: el sellazo pega a quien está en el recuadro (${inside})`)
 k=await until(p,s=>s.tired>0,300,keep(p))
 check(k.tired>2.3,`individual: el sello queda pegado ${k.tired&&k.tired.toFixed(2)} s`)
 if(out)await p.screenshot({path:`${out}/pegado.png`})
 k=await until(p,s=>s.stamp,900,keep(p))
 check(await slam(p,false)===0,'individual: en otra fila el sellazo no pega')
 // El bloqueo del golpe repetido sigue: dos puñetazos iguales, el segundo rebota.
 // Acto 2: tres sellazos y entran inspectores.
 await next(p)
 k=await R(p)
 check(k.act===1&&k.hp===440,`individual: el acto 1 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.stamp,900,keep(p))
 check(k.stamp&&k.stamp.n===3,'individual: en el acto 2 son tres sellazos seguidos')
 check(k.escort>=1,`individual: en el acto 2 entra un inspector (de a dos, entran dos) (${k.escort})`)
 const x0=k.x
 k=await until(p,s=>s.tired>0,400,keep(p))
 check(Math.abs(k.x-x0)>1,`individual: avanza entre sellazo y sellazo (${(k.x-x0).toFixed(2)})`)
 // Acto 3: valijas por una fila anunciada; voltean a la escolta.
 await next(p)
 k=await R(p)
 check(k.act===2&&k.hp===220,`individual: el acto 2 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.bag,900,keep(p))
 check(k.bag&&k.bag.t<.1,'individual: en el acto 3 se anuncia la fila de las valijas')
 if(out){await p.evaluate(()=>__step(30));await p.screenshot({path:`${out}/valijas.png`})}
 const res=await p.evaluate(()=>{
  const e=__G.foes.find(e=>e.leader==='INSPECTORA'),g=e.bag,h=__G.heroes[0]
  // Un inspector en la fila: la valija lo voltea. El jugador, fuera de la fila, no recibe.
  const f=__G.foes.find(f=>!f.leader&&f.hp>0)
  if(f){f.inv=0;f.x=0;f.z=g.z;f.vx=0}
  h.inv=0;h.hp=120;h.x=0;h.z=g.z>0?g.z-2:g.z+2
  const before=f?f.hp:0
  for(let i=0;i<150&&e.bag;i++){if(f){f.x=0;f.z=g.z}h.x=0;h.z=g.z>0?g.z-2:g.z+2;__step(1)}
  h.inv=99;return {hero:120-h.hp,escort:f?before-f.hp:-1}})
 check(res.escort>0,`individual: la valija voltea a la escolta (${res.escort})`)
 check(res.hero===0,'individual: fuera de la fila, la valija no pega')
 k=await until(p,s=>s.bag,900,keep(p))
 const lost=await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='INSPECTORA'),g=e.bag,h=__G.heroes[0];h.inv=0;h.hp=120;for(let i=0;i<150&&e.bag;i++){h.x=0;h.z=g.z;h.y=0;__step(1);if(h.hp<120)break}h.inv=99;return 120-h.hp})
 check(lost>0,`individual: en la fila, la valija pega (${lost})`)
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true)
 const k=await R(p)
 check(k&&k.total===900,`cooperativo: tres actos de 300 (${k&&k.total})`)
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
