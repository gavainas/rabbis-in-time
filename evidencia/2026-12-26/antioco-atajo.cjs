// JF-02 · Atajo contra Antíoco: un guardia lanzado de frente (C y después Z, «bolos»)
// le baja el escudo y lo deja 2,4 s expuesto.
// Uso: node antioco-atajo.cjs <pagina con __G y __G.hit>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=5;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>__G.enter(9))
 // Hasta que llegue Antíoco: se limpian las oleadas previas.
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-5.5;a.z=0});if(!__G.foes.some(e=>e.antiochus))__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1);return __G.foes.some(e=>e.antiochus)})
  if(ok)break
 }
 // Escena: héroe, un guardia de su escolta pegado al héroe y Antíoco de frente.
 const ready=await p.evaluate(()=>{
  const e=__G.foes.find(e=>e.antiochus),g=__G.foes.find(f=>!f.antiochus&&f.hp>0&&!f.captain),h=__G.heroes[0]
  if(!e||!g)return false
  for(const f of __G.foes)if(f!==e&&f!==g){f.hp=0;f.dead=.001}
  __step(100)
  e.pause=0;e.tired=0;e.charge=null;e.rest=9;e.x=1.5;e.z=0;e.dir=-1;e.vx=0
  h.x=-1.2;h.z=0;h.dir=1;h.stun=0;h.atk=0;g.x=-.2;g.z=0;g.stun=0;g.cd=9;g.vx=0;g.hp=Math.max(g.hp,60)
  return true})
 check(ready,'hay un guardia de la escolta para lanzar')
 await p.keyboard.press('KeyC');await p.evaluate(()=>__step(2))
 const held=await p.evaluate(()=>!!__G.heroes[0].grip)
 check(held,'el héroe agarra al guardia')
 const before=await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);e.x=2.5;e.z=0;e.rest=9;return e.hp})
 await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(2))
 const s=await p.evaluate(()=>{const e=__G.foes.find(e=>e.antiochus);return {tired:e.tired,hp:e.hp}})
 check(s.tired>2,`el guardia lanzado de frente le baja el escudo (${s.tired&&s.tired.toFixed(2)} s)`)
 check(s.hp<before,`y además le pega (${before} → ${s.hp})`)
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
