// JF-02 · Antíoco · El escudo. Prueba de los tres actos en el Atrio de Judea.
// Uso: node antioco.cjs <pagina con __G y __G.hit> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=5;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>__G.enter(9))
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5.5;a.z=0});__G.foes.forEach(e=>{if(!e.antiochus){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.antiochus)})
  if(ok)break
 }
 await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.antiochus){e.hp=0;e.dead=.001}});__step(2)})
 return p
}
const A=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);return e&&{hp:e.hp,total:e.total,actHp:e.actHp,act:e.act,pause:e.pause,tired:e.tired,x:e.x,charge:e.charge&&{phase:e.charge.phase,lanes:e.charge.lanes,gap:e.charge.gap,passes:e.charge.passes,max:e.charge.max,dir:e.charge.dir}}})
// Espera hasta que se cumpla cond o pasen n cuadros; el héroe sigue invulnerable pero sí puede ser alcanzado (inv lo bloquea).
async function until(p,cond,n=600,each){for(let i=0;i<n;i++){if(each)await each();await p.evaluate(()=>__step(1));const s=await A(p);if(cond(s))return s}return A(p)}
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await A(p)
 check(k&&k.actHp===220&&k.total===660,`individual: Antíoco tiene tres actos de 220 (${k&&k.total})`)
 // Acto 1: marca la fila del jugador y la corre entera; si se lo esquiva, choca.
 k=await until(p,s=>s.charge&&s.charge.phase==='warn')
 check(k.charge&&k.charge.lanes.length===1&&k.charge.max===1,'individual: acto 1, marca una sola fila')
 if(out)await p.screenshot({path:`${out}/antioco-1.png`})
 const lane=k.charge.lanes[0]
 await p.evaluate(z=>{__G.heroes[0].z=z>0?z-2.5:z+2.5},lane)  // esquiva cambiando de fila
 k=await until(p,s=>s.tired>0,400,()=>p.evaluate(z=>{__G.heroes[0].z=z>0?z-2.5:z+2.5;__G.heroes[0].hp=120},lane))
 check(k.tired>2&&Math.abs(Math.abs(k.x)-6)<.01,`individual: esquivado, choca contra la columna y queda expuesto (${k.tired&&k.tired.toFixed(2)} s)`)
 if(out){await p.evaluate(()=>__step(10));await p.screenshot({path:`${out}/antioco-choque.png`})}
 // Sin escudo se le puede pegar de frente.
 const hp0=k.hp
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);__G.hit(e,15,-e.dir)})
 check((await A(p)).hp===hp0-15,'individual: sin escudo, el golpe de frente entra')
 // Si alcanza al jugador, no choca.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.tired=0;e.rest=0})
 k=await until(p,s=>s.charge&&s.charge.phase==='run',300)
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus),h=__G.heroes[0];h.inv=0;h.z=e.z;h.x=e.x+e.charge.dir*2;h.hp=120})
 await p.evaluate(()=>__step(20))
 k=await A(p)
 check(!k.charge&&!(k.tired>0),'individual: si alcanza al jugador, sigue con escudo y no queda expuesto')
 // De frente durante la embestida rebota.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.rest=0;__G.heroes[0].inv=99;__G.heroes[0].x=-5.5})
 k=await until(p,s=>s.charge,300)
 const hp1=k.hp
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);__G.hit(e,15,-e.dir)})
 check((await A(p)).hp===hp1,'individual: de frente durante la embestida, rebota en el escudo')
 // Acto 2: ida y vuelta.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.charge=null;__G.hit(e,500,e.dir)})
 k=await A(p)
 check(k.act===1&&k.hp===440,`individual: el acto 1 tiene tope (vida ${k.hp})`)
 k=await until(p,s=>s.charge&&s.charge.phase==='warn',400,()=>p.evaluate(()=>{__G.heroes[0].hp=120}))
 check(k.charge&&k.charge.max===2,'individual: acto 2, ida y vuelta')
 k=await until(p,s=>s.charge&&s.charge.passes===1,400,()=>p.evaluate(()=>{const h=__G.heroes[0],e=__G.foes.find(e=>e.antiochus);h.hp=120;if(e.charge&&e.charge.passes===0){const z=e.charge.lanes[0];h.z=z>0?z-2.5:z+2.5}}))
 check(k.charge&&k.charge.phase==='warn'&&!(k.tired>0),'individual: en la primera pasada rebota sin chocar')
 k=await until(p,s=>s.tired>0,400,()=>p.evaluate(()=>{const h=__G.heroes[0],e=__G.foes.find(e=>e.antiochus);h.hp=120;if(e.charge){const z=e.charge.lanes[0];h.z=z>0?z-2.5:z+2.5}}))
 check(k.tired>2,'individual: choca en la segunda pasada')
 // Acto 3: falange.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.tired=0;e.charge=null;__G.hit(e,500,e.dir)})
 k=await A(p)
 check(k.act===2&&k.hp===220,`individual: el acto 2 tiene tope (vida ${k.hp})`)
 const gaps=[]
 for(let n=0;n<3;n++){
  k=await until(p,s=>s.charge&&s.charge.phase==='warn',600,()=>p.evaluate(()=>{__G.heroes[0].hp=120}))
  gaps.push(k.charge.gap)
  if(n===0){check(k.charge.lanes.length===2&&k.charge.gap!=null&&!k.charge.lanes.includes(k.charge.gap),`individual: acto 3, cubren dos filas y dejan un hueco (${k.charge.lanes} · hueco ${k.charge.gap})`);if(out){await p.evaluate(()=>__step(20));await p.screenshot({path:`${out}/antioco-falange.png`})}}
  const gap=k.charge.gap
  k=await until(p,s=>s.tired>0,400,()=>p.evaluate(z=>{__G.heroes[0].z=z;__G.heroes[0].hp=120},gap))
  check(k.tired>0,`individual: en el hueco (${gap}) no lo alcanzan y choca`)
  await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.tired=0;e.rest=0})
 }
 check(new Set(gaps).size>1,`individual: el hueco cambia (${gaps})`)
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true)
 const k=await A(p)
 check(k&&k.total===900,`cooperativo: tres actos de 300 (${k&&k.total})`)
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
