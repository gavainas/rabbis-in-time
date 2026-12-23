// EG-07 · Agarre y lanzamiento a cámara contra el faraón.
// Uso: node lanzar.cjs <pagina.html> [carpeta de capturas]
// Casos: individual en tres profundidades, con C y con el botón táctil; cooperativo con
// los dos jugadores lanzando a la vez y con 3 cuadros de diferencia; última vida con dos
// lanzamientos juntos (el paso al mar debe ocurrir una sola vez).
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,shots]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop,touch){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1,hasTouch:!!touch})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(30))
 await p.evaluate(()=>{__G.enter(2)});await p.evaluate(()=>__step(10))
 return p
}
const step=(p,n=1)=>p.evaluate(n=>__step(n),n)
async function tap(p,key){await p.keyboard.down(key);await step(p);await p.keyboard.up(key)}
// Deja al héroe h frente a un guardia en profundidad z, sin escudo, sin plagas y sin otros guardias cerca.
async function stage(p,list){
 await p.evaluate(list=>{const G=__G;G.ward=0;G.curse=99
  const free=G.foes.filter(e=>e.hp>0&&!e.captain)
  G.foes.forEach(e=>{e.x=e.x>0?9:-9;e.cd=9;e.wind=0})
  list.forEach(([h,z],j)=>{const a=G.heroes[h];a.x=-3+j*.2;a.z=z;a.hp=120;a.inv=99;a.dir=1
   const e=free[j];e.x=a.x+1.5;e.z=z;e.cd=9;e.wind=0;e.stun=0;e.flank=false;e.evade=false})},list)
}
const state=p=>p.evaluate(()=>({crown:__G.crown,ward:__G.ward,chapter:__G.chapter,score:__G.score,notice:__G.notice,
 fly:__G.foes.filter(e=>e.fly>0).length,grip:__G.heroes.map(a=>!!a.grip)}))
async function waitLand(p,max=80){let n=0;for(;n<max;n++){await step(p);if(!(await state(p)).fly)break}return n}
;(async()=>{const b=await chromium.launch()
// 1 · Individual, tres profundidades, con C.
for(const z of [-2.6,0,2.6]){
 const p=await open(b,false)
 await stage(p,[[0,z]])
 const s0=await state(p)
 await tap(p,'KeyC');await step(p,3)
 const g=await state(p)
 await tap(p,'KeyC');await step(p)
 const f=await state(p)
 let shot=0
 if(shots){for(let k=0;k<41;k+=8){await p.screenshot({path:`${shots}/solo-z${z}-${String(shot++).padStart(2,'0')}.png`});await step(p,8)}}
 const n=await waitLand(p)
 await step(p,3)
 const s1=await state(p)
 check(g.grip[0],`individual z=${z}: C agarra al guardia`)
 check(f.fly===1,`individual z=${z}: el segundo C lo lanza a cámara`)
 check(s0.crown-s1.crown===1&&/LE DISTE/.test(s1.notice),`individual z=${z}: «${s1.notice}», corona ${s0.crown} → ${s1.crown}, vuelo ${(n+1+(shots?48:0))} cuadros`)
 check(!p.errs.length,`individual z=${z}: sin errores ${p.errs.join(' ')}`)
 await p.close()
}
// 2 · Individual con el botón táctil.
{
 const p=await open(b,false,true)
 await stage(p,[[0,0]])
 const s0=await state(p)
 const btn=p.locator('#pad button',{hasText:'Agarrar'})
 const box=await btn.boundingBox()
 await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await step(p,4)
 const g=await state(p)
 const label=await p.locator('#pad section:nth-child(2) button:nth-child(2)').textContent()
 await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await step(p)
 const f=await state(p)
 await waitLand(p);await step(p,3)
 const s1=await state(p)
 check(g.grip[0],'táctil: Agarrar agarra al guardia')
 check(label==='Lanzar',`táctil: el botón cambia a «${label}»`)
 check(f.fly===1,'táctil: Lanzar lo lanza a cámara')
 check(s0.crown-s1.crown===1,`táctil: corona ${s0.crown} → ${s1.crown}`)
 await p.close()
}
// 3 · Cooperativo: los dos lanzan en el mismo cuadro y con 3 cuadros de diferencia.
for(const gap of [0,3]){
 const p=await open(b,true)
 await stage(p,[[0,-1.2],[1,1.2]])
 const s0=await state(p)
 await p.keyboard.down('KeyC');await p.keyboard.down('KeyH');await step(p);await p.keyboard.up('KeyC');await p.keyboard.up('KeyH');await step(p,3)
 const g=await state(p)
 await tap(p,'KeyC');await step(p,gap);await tap(p,'KeyH')
 const f=await state(p)
 if(shots&&gap===0){let shot=0;for(let k=0;k<41;k+=8){await p.screenshot({path:`${shots}/coop-${String(shot++).padStart(2,'0')}.png`});await step(p,8)}}
 await waitLand(p);await step(p,3)
 const s1=await state(p)
 check(g.grip[0]&&g.grip[1],`cooperativo ${gap} cuadros: los dos agarran`)
 check(f.fly===2,`cooperativo ${gap} cuadros: los dos guardias vuelan`)
 check(s0.crown-s1.crown===1,`cooperativo ${gap} cuadros: corona ${s0.crown} → ${s1.crown} (una sola vida)`)
 check(s1.ward>0&&/LE DISTE/.test(s1.notice),`cooperativo ${gap} cuadros: vuelve el escudo (${s1.ward} plagas) y queda el aviso «${s1.notice}»`)
 await p.close()
}
// 4 · Última vida, cooperativo, lanzamiento simultáneo: paso al mar una sola vez.
{
 const p=await open(b,true)
 await p.evaluate(()=>{__G.crown=1})
 await stage(p,[[0,-1.2],[1,1.2]])
 const s0=await state(p)
 await p.keyboard.down('KeyC');await p.keyboard.down('KeyH');await step(p);await p.keyboard.up('KeyC');await p.keyboard.up('KeyH');await step(p,3)
 await p.keyboard.down('KeyC');await p.keyboard.down('KeyH');await step(p);await p.keyboard.up('KeyC');await p.keyboard.up('KeyH')
 const seen=[];let bonus=0,last=s0.score,low=s0.crown
 for(let k=0;k<150;k++){await step(p);const s=await state(p);if(seen.at(-1)!==s.chapter)seen.push(s.chapter);if(s.score-last>=1000)bonus++;last=s.score;if(s.chapter===2)low=Math.min(low,s.crown)}
 const s1=await state(p)
 check(low===0,`última vida: corona ${s0.crown} → ${low}`)
 check(JSON.stringify(seen)==='[2,3]',`última vida: capítulos ${JSON.stringify(seen)} (paso al mar una vez)`)
 check(bonus===1,`última vida: bonus de 1000 ${bonus} vez`)
 check(!p.errs.length,`última vida: sin errores ${p.errs.join(' ')}`)
 await p.close()
}
await b.close()
console.log(fails?`${fails} FALLAS`:'TODO OK')
process.exitCode=fails?1:0})()
