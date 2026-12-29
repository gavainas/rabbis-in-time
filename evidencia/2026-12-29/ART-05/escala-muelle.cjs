// ART-05 · Captura de escala en el muelle: Bórem, Shlomi, guardia y los cuatro enemigos de ENE-02
// parados en la misma línea de piso, quietos.
// Uso: node evidencia/2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node escala-muelle.cjs <pagina.html> <salida.png>
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
 const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Digit2');await p.evaluate(()=>__step(10))
 const info=await p.evaluate(()=>{
  for(const e of __G.foes){e.hp=0;e.dead=.001}
  for(let i=0;i<30;i++){for(const e of __G.foes){e.hp=0;e.dead=.001};__step(1)}
  const z=.6,row=[]
  const [b0,b1]=__G.heroes;b0.x=-6;b1.x=-4.3;for(const h of __G.heroes){h.z=z;h.dir=1;h.walk=0;h.atk=0;h.stun=0}
  const kinds=[['guardia',1],['grandote',1.3],['ligero',.78],['escudero',1.05],['hondero',.92]]
  kinds.forEach(([t,s],i)=>{const e=__G.spawn();e.x=-2.2+i*1.9;e.z=z;e.dir=-1;e.cd=99;e.stun=0;e.walk=0;e.atk=0;e.wind=0;e.hp=999;e.dead=0
   if(t!=='guardia'){e.troop=t;e.size=s}row.push(t)})
  for(let i=0;i<3;i++){for(const e of __G.foes){e.cd=99;e.walk=0;e.vx=0;e.atk=0;e.wind=0};for(const h of __G.heroes){h.walk=0};__step(1)}
  return {row,heroes:__G.heroes.map(h=>[h.x,h.z]),foes:__G.foes.filter(e=>e.hp>0).map(e=>[e.troop||'guardia',+e.x.toFixed(2),e.size||1])}
 })
 await p.screenshot({path:out})
 console.log(JSON.stringify(info),errs.length?'ERRORES '+errs.join(' '):'sin errores')
 await b.close()})()
