// EG-09 · Paso entre zonas con los dos jugadores en extremos opuestos.
// Uso: node paso.cjs <pagina.html> <carpeta> [zona inicial ...]
// Vacía la zona, separa a los jugadores (J1 a la izquierda, J2 a la derecha), J2 avanza
// y se registra cuadro a cuadro la posición en pantalla de ambos durante el deslizamiento.
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out,...zs]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
for(const z of (zs.length?zs:['0','1']).map(Number)){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Digit2');await p.evaluate(()=>__step(30))
 await p.evaluate(z=>{__G.enter(z)},z);await p.evaluate(()=>__step(5))
 await p.evaluate(()=>{const G=__G;G.foes.forEach(e=>{e.hp=0;e.dead=.001;e.x=40});G.foes.length=0
  G.heroes.forEach(a=>{a.hp=120;a.inv=99});G.heroes[0].x=-6.8;G.heroes[1].x=6.8;G.heroes[0].z=2.4;G.heroes[1].z=-2.4})
 await p.evaluate(()=>{for(let i=0;i<4;i++){__G.foes.length=0;__step(1)}})
 const log=[];let shot=0,start=null
 await p.keyboard.down('KeyD')
 for(let k=0;k<160;k++){
  await p.evaluate(()=>{__G.foes.length=0;__step(1)})
  const s=await p.evaluate(()=>({ch:__G.chapter,x:__G.heroes.map(a=>a.x),view:__G.view??0}))
  if(start===null&&s.ch!==z)start=k
  log.push(s)
  if(out&&k%10===0)await p.screenshot({path:`${out}/z${z}-${String(shot++).padStart(2,'0')}.png`})
  if(start!==null&&k>start+40)break
 }
 await p.keyboard.up('KeyD')
 const px=x=>Math.round(640+74*x)
 let jumps=0,worst=0,prev=null
 for(const s of log){const xs=s.x.map(px);worst=Math.max(worst,...xs.map(v=>Math.max(0,60-v,v-1220)))
  if(prev&&s.ch===prev.ch)for(let j=0;j<2;j++){const dj=Math.abs(xs[j]-prev.xs[j]);if(dj>40)jumps++}
  prev={ch:s.ch,xs}}
 console.log(`zona ${z} → ${log.at(-1).ch}: cambio en cuadro ${start}, saltos >40 px ${jumps}, máximo fuera del margen ${worst} px`)
 console.log('  J1/J2 px al empezar',log[0].x.map(px),'al cambiar',start!=null&&log[start].x.map(px),'al final',log.at(-1).x.map(px))
 if(errs.length)console.log(errs)
 await p.close()
}
await b.close()})()
