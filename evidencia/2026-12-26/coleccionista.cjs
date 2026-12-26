// JF-06 · El Coleccionista · La armadura vacía. Prueba de los tres actos y el remate
// en El lado B. Uso: node coleccionista.cjs <pagina con __G y __G.hit> [carpeta de capturas]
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
 await p.evaluate(()=>__G.enter(21))
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5;a.z=0});__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.leader==='COLECCIONISTA')})
  if(ok)break
 }
 await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(2)})
 return p
}
const R=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');return e&&{hp:e.hp,total:e.total,act:e.act,tired:e.tired,finale:e.finale,shadow:!!(e.mark&&e.mark.shadow),plan:e.mark&&e.mark.plan&&e.mark.plan.length,kind:e.clk&&e.clk.kind,masked:__G.foes.filter(f=>f.masked&&f.hp>0).length}})
async function until(p,cond,n=900,each){for(let i=0;i<n;i++){if(each)await each();await p.evaluate(()=>__step(1));const s=await R(p);if(s&&cond(s))return s}return R(p)}
const keep=p=>()=>p.evaluate(()=>{__G.heroes.forEach(h=>{if(h.hp<60)h.hp=120;h.glass=null})})
const next=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');e.tired=0;e.mark=null;e.clk=null;e.y=0;__G.hit(e,900,e.dir);for(let i=0;i<100;i++)__step(1)})
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await R(p)
 check(k&&k.total===780,`individual: tres actos de 260, la pelea más larga (${k&&k.total})`)
 // Acto 1: dobles enmascarados y dos sombras seguidas, después la ventana.
 k=await until(p,s=>s.shadow,900,keep(p))
 check(k.masked>=2,`individual: en el acto 1 entran los dobles enmascarados (${k.masked})`)
 if(out)await p.screenshot({path:`${out}/sombra.png`})
 const dmg=await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA'),h=__G.heroes[0];h.inv=0;h.hp=120;let lost=0;for(let i=0;i<60;i++){h.x=e.mark?e.mark.x:h.x;h.z=e.mark?e.mark.z:h.z;__step(1);if(h.hp<120){lost=120-h.hp;break}}h.inv=99;h.hp=120;return lost})
 check(dmg>0,`individual: la sombra pega a quien se queda encima (${dmg})`)
 k=await until(p,s=>s.tired>0,400,keep(p))
 check(k.tired>2.3,`individual: tras dos sombras queda expuesto ${k.tired&&k.tired.toFixed(2)} s`)
 // Acto 2: vitrinas; al que toca lo encierra; sale con cinco golpes.
 await next(p)
 k=await R(p)
 check(k.act===1&&k.hp===520,`individual: el acto 1 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.plan,900,keep(p))
 check(k.plan===3,'individual: en el acto 2 marca tres caídas, como el Prefecto')
 const glass=await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA'),h=__G.heroes[0];h.inv=0;for(let i=0;i<200&&!h.glass;i++){const d=e.mark&&e.mark.plan[e.mark.done];if(d){h.x=d.cols[0];h.z=0}__step(1)}return h.glass?h.glass.left:0})
 check(glass===5,`individual: la vitrina encierra al jugador (faltan ${glass} golpes)`)
 if(out){await p.evaluate(()=>__step(10));await p.screenshot({path:`${out}/vitrina.png`})}
 const safe=await p.evaluate(()=>{const h=__G.heroes[0],hp=h.hp;__G.hit(h,30,1);return h.hp===hp})
 check(safe,'individual: dentro del vidrio no recibe golpes')
 for(let i=0;i<4;i++){await p.keyboard.press('z');await p.evaluate(()=>__step(2))}
 check(await p.evaluate(()=>!!__G.heroes[0].glass),'individual: con cuatro golpes sigue encerrado')
 await p.keyboard.press('z');await p.evaluate(()=>__step(2))
 check(await p.evaluate(()=>!__G.heroes[0].glass),'individual: con el quinto golpe sale')
 await p.evaluate(()=>{__G.heroes[0].inv=99})
 // Acto 3: salto y aguja del Relojero.
 await next(p)
 k=await R(p)
 check(k.act===2&&k.hp===260,`individual: el acto 2 tiene tope (vida ${k.hp})`)
 const kinds=new Set
 for(let i=0;i<3000&&kinds.size<2;i++){const s=await R(p);if(s.kind)kinds.add(s.kind);await keep(p)();await p.evaluate(()=>__step(1))}
 check(kinds.has('leap')&&kinds.has('needle'),'individual: en el acto 3 encadena el salto y la aguja ('+[...kinds]+')')
 if(out){await until(p,s=>s.kind==='needle'&&false,80,keep(p));await p.screenshot({path:`${out}/aguja.png`})}
 // Remate: al vaciarse la barra queda tambaleando; dos golpes lo abren.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');e.tired=0;e.mark=null;e.clk=null;e.wave=null;e.y=0;e.inv=0;__G.hit(e,900,e.dir)})
 k=await R(p)
 check(k&&k.finale===0&&k.hp===1,'individual: al vaciarse la barra queda tambaleando con «¡DOS GOLPES!»')
 await p.evaluate(()=>__step(60))
 if(out)await p.screenshot({path:`${out}/remate.png`})
 k=await R(p)
 check(k&&k.hp===1&&!k.shadow&&!k.kind,'individual: tambaleando no ataca')
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');e.inv=0;__G.hit(e,20,e.dir)})
 k=await R(p)
 check(k&&k.finale===1&&k.hp===1,'individual: con un golpe sigue en pie')
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');for(let i=0;i<30;i++)__step(1);e.inv=0;__G.hit(e,20,e.dir)})
 const end=await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='COLECCIONISTA');return e?e.hp:0})
 check(end<=0,'individual: con el segundo golpe se abre')
 const mode=await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});for(let i=0;i<600&&__G.mode!=='finished';i++)__step(1);return __G.mode})
 check(mode==='finished','individual: termina la campaña ('+mode+')')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true)
 let k=await R(p)
 check(k&&k.total===1020,`cooperativo: tres actos de 340 (${k&&k.total})`)
 await next(p)
 k=await until(p,s=>s.plan,900,()=>p.evaluate(()=>{__G.heroes.forEach(h=>{if(h.hp<60)h.hp=120})}))
 // El compañero lo saca con un golpe de cerca.
 const freed=await p.evaluate(()=>{const [h,o]=__G.heroes;h.glass={left:5};o.x=h.x+1;o.z=h.z;return true})
 await p.evaluate(()=>{__G.heroes[1].stun=0});await p.keyboard.press('f');await p.evaluate(()=>__step(2))
 const out2=await p.evaluate(()=>{const [h,o]=__G.heroes;return {glass:!!h.glass,keys:true}})
 check(freed&&!out2.glass,'cooperativo: el compañero lo saca de la vitrina con un golpe')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
