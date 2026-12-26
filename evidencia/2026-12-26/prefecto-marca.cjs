// JF-01 · Prefecto, acto 3: la marca sigue a un jugador. De a dos, el compañero que lo
// toca la toma en su lugar; solo, se agota tras la tercera serie de caídas.
// Uso: node prefecto-marca.cjs <pagina con __G y __G.hit> [carpeta de capturas]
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
 await p.evaluate(()=>__G.enter(12))
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5;a.z=0});__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});__step(1);return __G.foes.some(e=>e.leader==='PREFECTO')})
  if(ok)break
 }
 // Directo al acto 3.
 await p.evaluate(()=>{__G.foes.forEach(e=>{if(!e.leader){e.hp=0;e.dead=.001}});const e=__G.foes.find(e=>e.leader==='PREFECTO')
  for(let n=0;n<2;n++){e.pause=0;e.tired=0;e.mark=null;__G.hit(e,900,e.dir);for(let i=0;i<100;i++)__step(1)}})
 return p
}
const P=p=>p.evaluate(()=>{const e=__G.foes.find(e=>e.leader==='PREFECTO');return e&&{act:e.act,tag:e.tag,plan:e.mark&&e.mark.plan&&e.mark.plan.map(d=>d.cols),done:e.mark&&e.mark.done}})
// Mantiene a los héroes quietos donde se los pone, con vida.
const hold=(p,pos)=>p.evaluate(pos=>{__G.heroes.forEach((h,i)=>{h.hp=120;h.inv=99;h.x=pos[i][0];h.z=pos[i][1];h.vx=0});__step(1)},pos)
async function nextPlan(p,pos){for(let i=0;i<900;i++){await hold(p,pos);const s=await P(p);if(s.plan&&s.done===0)return s}return P(p)}
async function endPlan(p,pos){for(let i=0;i<900;i++){await hold(p,pos);const s=await P(p);if(!s.plan)return s}return P(p)}
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,true)
 const far=[[-4,0],[4,0]]
 let s=await nextPlan(p,far)
 check(s.act===2&&s.tag!=null,`cooperativo: en el acto 3 marca a un jugador (${s.tag})`)
 const first=s.tag,x=far[first][0]
 check(s.plan[0].some(c=>Math.abs(c-x)<2.2),'cooperativo: las caídas siguen al jugador marcado')
 await endPlan(p,far)
 // El compañero lo toca: toma la marca.
 const other=1-first,near=far.map(v=>[...v]);near[other]=[far[first][0]+.6,far[first][1]]
 for(let i=0;i<5;i++)await hold(p,near)
 s=await P(p)
 check(s.tag===other,`cooperativo: el compañero que lo toca toma la marca (${first} → ${s.tag})`)
 if(out)await p.screenshot({path:`${out}/marca.png`})
 // Ya separados, las caídas siguen al nuevo marcado.
 const apart=[[-4,0],[4,0]]
 s=await nextPlan(p,apart)
 check(s.tag===other&&s.plan[0].some(c=>Math.abs(c-apart[other][0])<2.2),'cooperativo: después siguen al nuevo marcado')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,false)
 const pos=[[-3,0]]
 let s=await nextPlan(p,pos)
 check(s.tag===0,'individual: en el acto 3 lo marca')
 for(let n=0;n<3;n++){await endPlan(p,pos);if(n<2)await nextPlan(p,pos)}
 s=await P(p)
 check(s.tag==null,'individual: la marca se agota tras la tercera serie')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
