// PU-01 · ¿A quién le entregás el mensaje? Prueba del desafío de Purim en las Calles de Shushán.
// Uso: node mensaje.cjs <pagina con __G y __C> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=11;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
  const draw=CanvasRenderingContext2D.prototype.fillText;window.labels=new Set()
  CanvasRenderingContext2D.prototype.fillText=function(t,...a){window.labels.add(t);return draw.call(this,t,...a)}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(4)})
 // Despejar las tres oleadas.
 for(let k=0;k<600;k++){
  const left=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1);return __G.courier})
  if(left)break
 }
 return p
}
const C=p=>p.evaluate(()=>{const k=__G.courier;return k&&{done:k.done,lit:k.lit,light:k.light,errors:k.errors,real:k.real,figures:k.figures.map(f=>({x:f.x,z:f.z,gone:f.gone})),lamp:k.lamp,chapter:__G.chapter,score:__G.score,msg:__G.msg}})
async function place(p,h,x,z){await p.evaluate(([h,x,z])=>{const a=__G.heroes[h];a.x=x;a.z=z;a.vx=0},[h,x,z])}
async function tap(p,keys){for(const k of keys)await p.keyboard.down(k);await p.evaluate(()=>__step(1));for(const k of keys)await p.keyboard.up(k);await p.evaluate(()=>__step(3))}
;(async()=>{const b=await chromium.launch()
// 1 · Individual: avanzar sin entregar no sale; farol; dos errores y pista; acierto y salida.
{
 const p=await open(b,false)
 let k=await C(p)
 check(k&&!k.done,'individual: al despejar las oleadas empieza el desafío')
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(150));await p.keyboard.up('ArrowRight')
 check((await C(p)).chapter===4,'individual: sin entregar el mensaje no se puede salir')
 await place(p,0,k.lamp.x,k.lamp.z);await tap(p,['KeyC'])
 k=await C(p)
 check(k.lit&&k.light>100,'individual: C junto al farol lo prende y queda encendido')
 const labels=[]
 if(out){for(let i=0;i<6;i++){await p.evaluate(()=>__step(22));await p.screenshot({path:`${out}/solo-${i}.png`})}}
 const wrong=k.figures.map((f,j)=>j).filter(j=>j!==k.real)
 const score0=k.score
 for(const j of wrong){const f=k.figures[j];await place(p,0,f.x,f.z);await tap(p,['KeyC'])}
 k=await C(p)
 check(k.errors===2&&!k.done,'individual: los dos dobles se disuelven sin entregar')
 check(/pared cuando pasa la luz/.test(k.msg||''),`individual: tras dos errores aparece la pista («${k.msg}»)`)
 const hp=await p.evaluate(()=>__G.heroes[0].hp)
 check(hp===120,'individual: equivocarse no quita vida')
 const f=k.figures[k.real];await place(p,0,f.x,f.z);await tap(p,['KeyC'])
 k=await C(p)
 check(k.done&&k.score-score0===1500,'individual: el mensajero real recibe la carta (+1500)')
 if(out)await p.screenshot({path:`${out}/solo-entregado.png`})
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(200));await p.keyboard.up('ArrowRight')
 check((await C(p))?.chapter!==4,'individual: con el mensaje entregado se avanza a la puerta del rey')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
// 2 · Cooperativo: uno ilumina, la luz se apaga sola; los dos entregan en el mismo cuadro.
{
 const p=await open(b,true)
 let k=await C(p)
 await place(p,0,k.lamp.x,k.lamp.z);await tap(p,['KeyC'])
 k=await C(p)
 check(k.lit&&k.light>3&&k.light<4,'cooperativo: el farol se prende por unos segundos')
 if(out){await p.evaluate(()=>__step(30));await p.screenshot({path:`${out}/coop-luz.png`})}
 await p.evaluate(()=>__step(240))
 check((await C(p)).light===0,'cooperativo: la luz se apaga y hay que volver a prenderla')
 const f=k.figures[k.real],s0=k.score
 await place(p,0,f.x-.3,f.z);await place(p,1,f.x+.3,f.z)
 await tap(p,['KeyC','KeyH'])
 k=await C(p)
 check(k.done&&k.score-s0===1500,'cooperativo: dos pulsaciones simultáneas entregan una sola carta')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
