// PU-02 · Patio del palacio: Hamán disfrazado entre sus dobles, solo él proyecta sombra.
// Uso: node patio.cjs <pagina con __G> [carpeta]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
const spots=[]
for(const seed of [3,11,29,57]){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(s=>{let r=s;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)},seed)
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
  const draw=CanvasRenderingContext2D.prototype.fillText;window.labels=new Set()
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){window.labels.add(t);return draw.call(this,t,...a)}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(6);__G.heroes.forEach(a=>{a.hp=120;a.inv=99;a.x=-6})});await p.evaluate(()=>{window.labels.clear();__step(60)})
 const st=await p.evaluate(()=>({foes:__G.foes.map((e,j)=>({j,haman:!!e.haman,uniform:e.uniform})),labels:[...window.labels]}))
 const h=st.foes.find(e=>e.haman)
 spots.push(h.j)
 check(st.foes.every(e=>e.uniform===165),`semilla ${seed}: Hamán y sus dobles tienen el mismo color`)
 check(!st.labels.includes('HAMÁN')&&!st.labels.includes('DOBLE'),`semilla ${seed}: no hay carteles que lo delaten`)
 if(out&&seed===3){for(let i=0;i<4;i++){await p.evaluate(()=>__step(28));await p.screenshot({path:`${out}/patio-${i}.png`})}}
 // Golpearlo lo descubre.
 await p.evaluate(j=>{const e=__G.foes[j];e.hp-=10},h.j);await p.evaluate(()=>{window.labels.clear();__step(5)})
 const after=await p.evaluate(j=>({u:__G.foes[j].uniform,labels:[...window.labels]}),h.j)
 check(after.u===310&&after.labels.includes('HAMÁN'),`semilla ${seed}: al golpearlo se descubre (color y cartel)`)
 if(out&&seed===3)await p.screenshot({path:`${out}/patio-descubierto.png`})
 check(!errs.length,`semilla ${seed}: sin errores ${errs.join(' ')}`)
 await p.close()
}
check(new Set(spots).size>1,`Hamán aparece en distintos lugares según la partida (${spots.join(', ')})`)
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
