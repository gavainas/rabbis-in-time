// JF-01 · Base común de los jefes, probada con el Prefecto (La arena).
// Uso: node jefes.cjs <pagina con __G> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=3;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>__G.enter(12))
 // Despejar la primera oleada hasta que llegue el Prefecto; los héroes no reciben daño.
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-6;a.z=0});__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.leader==='PREFECTO')})
  if(ok)break
 }
 return p
}
const B=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader);return e&&{hp:e.hp,total:e.total,actHp:e.actHp,act:e.act,pause:e.pause,tired:e.tired,mark:e.mark&&{plan:e.mark.plan&&e.mark.plan.map(d=>d.cols.length),done:e.mark.done,leap:e.mark.leap},chain:e.chain}})
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await B(p)
 check(k&&k.actHp===220&&k.total===660&&k.act===0,`individual: el Prefecto tiene tres actos de 220 (${k&&k.total})`)
 // Tope: un golpe enorme no pasa del acto.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader);e.mark=null;e.inv=0;__G.hit(e,500,1)})
 k=await B(p)
 check(k.hp===440&&k.act===1&&k.pause>1.4,`individual: 500 de daño vacían solo el acto 1 y empieza la pausa (vida ${k.hp})`)
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader);__G.hit(e,15,1)})
 check((await B(p)).hp===440,'individual: durante la pausa entre actos no recibe daño')
 // La escolta no ataca mientras el jefe marca el piso: aparece un guardia y lo comprobamos en el acto 2.
 await p.evaluate(()=>{__G.heroes.forEach(a=>{a.x=0;a.z=0});__step(100)})
 let seen=null
 for(let i=0;i<300&&!seen;i++){await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__step(1)});const s=await B(p);if(s.mark&&s.mark.plan)seen=s.mark}
 check(seen&&seen.plan.join('')==='111',`individual: en el acto 2 muestra tres caídas de a una (${seen&&seen.plan})`)
 if(out){await p.evaluate(()=>__step(20));await p.screenshot({path:`${out}/acto2.png`})}
 let tired=0
 for(let i=0;i<300&&!tired;i++){await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__step(1)});tired=(await B(p)).tired}
 check(tired>2,`individual: tras la última caída queda clavado (${tired&&tired.toFixed(2)} s)`)
 if(out)await p.screenshot({path:`${out}/ventana.png`})
 // Durante la ventana no ataca ni se mueve.
 const x0=await p.evaluate(()=>__G.foes.find(e=>e.leader).x)
 await p.evaluate(()=>__step(60))
 const x1=await p.evaluate(()=>__G.foes.find(e=>e.leader).x)
 check(Math.abs(x1-x0)<.01,'individual: durante la ventana se queda quieto')
 // Acto 3: caídas de a dos.
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader);e.mark=null;e.tired=0;e.pause=0;__G.hit(e,500,1)})
 k=await B(p)
 check(k.act===2&&k.hp===220,`individual: el acto 2 también tiene tope (vida ${k.hp})`)
 await p.evaluate(()=>__step(100))
 seen=null
 for(let i=0;i<300&&!seen;i++){await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__step(1)});const s=await B(p);if(s.mark&&s.mark.plan)seen=s.mark}
 check(seen&&seen.plan.join('')==='222',`individual: en el acto 3 caen de a dos (${seen&&seen.plan})`)
 if(out){await p.evaluate(()=>__step(30));await p.screenshot({path:`${out}/acto3.png`})}
 await p.evaluate(()=>{const e=__G.foes.find(e=>e.leader);e.mark=null;e.tired=0;__G.hit(e,500,1)})
 k=await B(p)
 check(!k||k.hp<=0,'individual: en el acto 3 el daño lo vence')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true)
 const k=await B(p)
 check(k&&k.actHp===300&&k.total===900,`cooperativo: tres actos de 300 (${k&&k.total})`)
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
// Escolta: con el Prefecto marcando, ningún guardia empieza a atacar.
{
 const p=await open(b,false)
 await p.evaluate(()=>{__G.heroes.forEach(a=>{a.x=0;a.z=0})})
 let started=0,marked=0
 for(let i=0;i<900;i++){
  const r=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});const boss=__G.foes.find(e=>e.leader);const before=__G.foes.filter(e=>!e.leader&&e.hp>0).map(e=>e.wind>0);__step(1);const m=!!(boss&&boss.mark);const after=__G.foes.filter(e=>!e.leader&&e.hp>0).map(e=>e.wind>0);return {m,start:after.some((w,j)=>w&&!before[j])}})
  if(r.m){marked++;if(r.start)started++}
 }
 check(marked>30&&started===0,`escolta: mientras marca el piso (${marked} cuadros) ningún guardia empieza un ataque (${started})`)
 check(!p.errs.length,'escolta: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
