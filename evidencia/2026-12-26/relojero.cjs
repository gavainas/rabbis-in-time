// JF-04 · Relojero · La cuerda. Prueba de los tres actos en la Torre del reloj.
// Uso: node relojero.cjs <pagina con __G y __G.hit> [carpeta de capturas]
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
 await p.evaluate(()=>__G.enter(15))
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5;a.z=0});__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.leader==='RELOJERO')})
  if(ok)break
 }
 await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(2)})
 return p
}
const R=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO');return e&&{hp:e.hp,total:e.total,act:e.act,spring:e.spring,tired:e.tired,pause:e.pause,x:e.x,z:e.z,dir:e.dir,kind:e.clk&&e.clk.kind,t:e.clk&&e.clk.t,wave:e.wave&&e.wave.r,ghost:e.clk&&e.clk.ghost}})
const H=p=>p.evaluate(()=>__G.heroes.map(h=>h.hp))
async function until(p,cond,n=900,each){for(let i=0;i<n;i++){if(each)await each();await p.evaluate(()=>__step(1));const s=await R(p);if(cond(s))return s}return R(p)}
const keep=p=>()=>p.evaluate(()=>{__G.heroes.forEach(h=>{if(h.hp<60)h.hp=120})})
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await R(p)
 check(k&&k.total===660&&k.spring===4,`individual: tres actos de 220 y cuatro muescas de cuerda (${k&&k.total}, ${k&&k.spring})`)
 // Acto 1: el salto deja una onda; quien está en el piso la recibe, quien salta no.
 k=await until(p,s=>s.wave>0,900,keep(p))
 check(k.wave>0,'individual: al caer suelta una onda')
 if(out)await p.screenshot({path:`${out}/onda.png`})
 const hit=await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO'),w=e.wave,h=__G.heroes[0];w.hit.clear();h.inv=0;h.hp=120;h.y=0;h.vy=0;h.x=w.x+w.r+.5;h.z=w.z;for(let i=0;i<12;i++)__step(1);return 120-h.hp})
 check(hit>0,`individual: la onda alcanza a quien está en el piso (${hit})`)
 await p.evaluate(()=>{__G.heroes[0].inv=99;__G.heroes[0].hp=120})
 // Cada ataque gasta una muesca; sin cuerda se frena.
 k=await until(p,s=>s.tired>0,3000,keep(p))
 check(k.tired>2&&k.spring===4,`individual: tras cuatro ataques se queda sin cuerda (${k.tired&&k.tired.toFixed(2)} s) y se le recarga`)
 if(out)await p.screenshot({path:`${out}/sin-cuerda.png`})
 // Golpe en la llave (por la espalda) alarga la ventana a 3 s; de frente no.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO');e.tired=2;__G.hit(e,15,-e.dir)})
 check((await R(p)).tired<=2.01,'individual: de frente no toca la llave')
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO');__G.hit(e,15,e.dir)})
 check((await R(p)).tired>=2.99,'individual: por la espalda, la llave alarga la ventana a 3 s')
 // Acto 2: la aguja barre en redondo; saltando se esquiva.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO');e.tired=0;e.clk=null;e.mark=null;e.y=0;__G.hit(e,500,e.dir)})
 k=await R(p)
 check(k.act===1&&k.hp===440,`individual: el acto 1 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.kind==='needle',3000,keep(p))
 check(k.kind==='needle','individual: en el acto 2 aparece la aguja')
 const close=async jump=>p.evaluate(jump=>{const e=__G.foes.find(e=>e.leader==='RELOJERO'),h=__G.heroes[0];h.inv=0;h.hp=120;h.x=e.x+1.5;h.z=e.z;let lost=0;for(let i=0;i<150;i++){if(jump){h.y=1;h.vy=0}__step(1);if(h.hp<120){lost=120-h.hp;break}}h.y=0;h.inv=99;return lost},jump)
 const dmg=await close(false)
 check(dmg>0,`individual: la aguja alcanza a quien queda en el círculo (${dmg})`)
 k=await until(p,s=>s.kind==='needle'&&s.t<.2,3000,keep(p))
 if(out){await p.evaluate(()=>__step(70));await p.screenshot({path:`${out}/aguja.png`})}
 k=await until(p,s=>s.kind==='needle'&&s.t<.2,3000,keep(p))
 check(await close(true)===0,'individual: saltando, la aguja no alcanza')
 // Acto 3: rebobinar deja una silueta y vuelve ahí.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='RELOJERO');e.tired=0;e.clk=null;e.mark=null;e.y=0;__G.hit(e,500,e.dir)})
 k=await R(p)
 check(k.act===2&&k.hp===220,`individual: el acto 2 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.kind==='rewind',4000,keep(p))
 check(k.kind==='rewind'&&k.ghost,'individual: en el acto 3 rebobina y deja una silueta')
 const ghost=k.ghost
 if(out){await p.evaluate(()=>__step(40));await p.screenshot({path:`${out}/rebobinar.png`})}
 k=await until(p,s=>s.kind!=='rewind',200,keep(p))
 // La separación entre cuerpos puede correrlo un poco al llegar.
 check(Math.hypot(k.x-ghost.x,k.z-ghost.z)<.7,'individual: vuelve a donde estaba la silueta')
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
