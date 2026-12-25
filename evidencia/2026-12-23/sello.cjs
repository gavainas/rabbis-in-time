// JA-01 · El sello. Prueba del desafío de Janucá en La Ventana.
// Uso: node sello.cjs <pagina con __G.seal> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop,seed=5){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(s=>{let r=s;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)},seed)
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(8)})
 for(let k=0;k<600;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1);return !!__G.seal})
  if(ok)break
 }
 return p
}
const S=p=>p.evaluate(()=>{const k=__G.seal;return {done:k.done,errors:k.errors,dest:k.dest,jars:k.jars.map(j=>({x:j.x,z:j.z,kind:j.kind,held:j.held,look:j.look,home:j.home})),chapter:__G.chapter,score:__G.score,msg:__G.msg,hp:__G.heroes.map(a=>a.hp)}})
async function place(p,h,x,z){await p.evaluate(([h,x,z])=>{const a=__G.heroes[h];a.x=x;a.z=z;a.vx=0},[h,x,z])}
async function tap(p,keys){for(const k of keys)await p.keyboard.down(k);await p.evaluate(()=>__step(1));for(const k of keys)await p.keyboard.up(k);await p.evaluate(()=>__step(3))}
;(async()=>{const b=await chromium.launch()
const orders=[]
// 1 · Individual.
{
 const p=await open(b,false)
 let k=await S(p)
 orders.push(k.jars.map(j=>j.kind).join(''))
 check(!k.done&&k.jars.length===4,'individual: al despejar las oleadas aparecen cuatro vasijas selladas')
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(150));await p.keyboard.up('ArrowRight')
 check((await S(p)).chapter===8,'individual: sin el aceite no se puede salir')
 const order=k.jars.map((j,i)=>i).sort((a,b)=>k.jars[b].kind-k.jars[a].kind)  // primero las equivocadas
 const wrong=order.filter(i=>k.jars[i].kind!==0).slice(0,2)
 for(const i of wrong){
  const j=k.jars[i];await place(p,0,j.home.x,j.home.z);await tap(p,['KeyC'])
  const look=(await S(p)).jars[i].look
  check(look>0,`individual: C junto a la vasija ${i} la examina`)
  if(out&&i===wrong[0])await p.screenshot({path:`${out}/mirar.png`})
  await tap(p,['KeyC'])
  check((await S(p)).jars[i].held===0,`individual: un segundo C la levanta`)
  const d=(await S(p)).dest;await place(p,0,d.x,d.z);await p.evaluate(()=>__step(2))
  if(out&&i===wrong[0])await p.screenshot({path:`${out}/llevar.png`})
  await tap(p,['KeyC'])
  const after=await S(p)
  check(!after.done&&after.jars[i].held==null&&Math.abs(after.jars[i].x-j.home.x)<.01,`individual: la vasija ${i} (sello ${j.kind}) no sirve y vuelve a su lugar`)
 }
 k=await S(p)
 check(k.errors===2&&/no esté cortada/.test(k.msg||''),`individual: tras dos errores aparece la pista («${k.msg}»)`)
 check(k.hp[0]===120,'individual: equivocarse no quita vida')
 const right=k.jars.findIndex(j=>j.kind===0),j=k.jars[right],s0=k.score
 await place(p,0,j.home.x,j.home.z);await tap(p,['KeyC']);await tap(p,['KeyC'])
 await place(p,0,k.dest.x,k.dest.z);await tap(p,['KeyC'])
 k=await S(p)
 check(k.done&&k.score-s0===1500,'individual: la vasija del sello intacto prende la lámpara (+1500)')
 if(out){await p.evaluate(()=>__step(20));await p.screenshot({path:`${out}/lampara.png`})}
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(200));await p.keyboard.up('ArrowRight')
 check((await S(p).catch(()=>({chapter:-1}))).chapter!==8,'individual: con el aceite entregado se avanza al atrio')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
// 2 · Cooperativo: uno mira, el otro lleva; si cae quien la lleva, la vasija vuelve.
{
 const p=await open(b,true,17)
 let k=await S(p)
 orders.push(k.jars.map(j=>j.kind).join(''))
 const right=k.jars.findIndex(j=>j.kind===0),j=k.jars[right]
 await place(p,0,j.home.x,j.home.z);await tap(p,['KeyC'])
 await place(p,1,j.home.x,j.home.z);await tap(p,['KeyH'])
 check((await S(p)).jars[right].held==null,'cooperativo: mirar con J1 no deja que J2 la levante de un toque')
 // Desde ENE-01 quien miró primero conserva el turno hasta que se cierra la lupa (3 s).
 await p.evaluate(()=>__step(200));await tap(p,['KeyH']);await tap(p,['KeyH'])
 check((await S(p)).jars[right].held===1,'cooperativo: cuando se cierra la lupa, J2 la mira y la levanta')
 await p.evaluate(()=>{__G.heroes[1].hp=0;__step(2)})
 const dropped=(await S(p)).jars[right]
 check(dropped.held==null&&Math.abs(dropped.x-j.home.x)<.01,'cooperativo: si cae quien la lleva, la vasija vuelve a su lugar')
 await p.evaluate(()=>{__G.heroes[1].hp=120;__step(2)})
 await place(p,0,j.home.x,j.home.z);await tap(p,['KeyC']);await tap(p,['KeyC'])
 await place(p,0,k.dest.x,k.dest.z);await tap(p,['KeyC'])
 check((await S(p)).done,'cooperativo: J1 la entrega y se prende la lámpara')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
check(new Set(orders).size>1,`el orden de las vasijas cambia entre partidas (${orders.join(' / ')})`)
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
