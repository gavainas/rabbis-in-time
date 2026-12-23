// JE-01 · El reloj del barrio. Prueba del desafío de Jerusalén en El Taller.
// Uso: node reloj.cjs <pagina con __G.gears> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
async function open(b,coop,seed){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(s=>{let r=s;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)},seed)
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(14)})
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1);return !!__G.gears})
  if(ok)break
 }
 return p
}
const S=p=>p.evaluate(()=>{const k=__G.gears;return {done:k.done,start:k.start,lever:k.lever,pos:k.gears.map(g=>g.steps%4),xs:k.gears.map(g=>({x:g.x,z:g.z})),chapter:__G.chapter,score:__G.score,msg:__G.msg,hp:__G.heroes.map(a=>a.hp)}})
async function place(p,h,x,z){await p.evaluate(([h,x,z])=>{const a=__G.heroes[h];a.x=x;a.z=z;a.vx=0},[h,x,z])}
async function tap(p,keys){for(const k of keys)await p.keyboard.down(k);await p.evaluate(()=>__step(1));for(const k of keys)await p.keyboard.up(k);await p.evaluate(()=>__step(3))}
const solve=pos=>{const q=[];let carry=0;for(let i=0;i<3;i++){q[i]=(4-(pos[i]+carry)%4)%4;carry=q[i]};return q}
;(async()=>{const b=await chromium.launch()
const starts=[]
{
 const p=await open(b,false,7)
 let k=await S(p);starts.push(k.start.join(''))
 check(!k.done&&k.pos.some(v=>v),'individual: al despejar las oleadas el reloj está desordenado')
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(150));await p.keyboard.up('ArrowRight')
 check((await S(p)).chapter===14,'individual: con el reloj desordenado no se puede salir')
 // Girar la rueda del medio mueve también la de la derecha, no la de la izquierda.
 const before=k.pos
 await place(p,0,k.xs[1].x,k.xs[1].z);await tap(p,['KeyC'])
 k=await S(p)
 check(k.pos[0]===before[0]&&k.pos[1]===(before[1]+1)%4&&k.pos[2]===(before[2]+1)%4,`individual: la rueda del medio arrastra a la siguiente (${before} → ${k.pos})`)
 if(out){await p.evaluate(()=>__step(10));await p.screenshot({path:`${out}/girar.png`})}
 // Muchos giros dan la pista.
 for(let i=0;i<8;i++)await tap(p,['KeyC'])
 k=await S(p)
 check(/izquierda/.test(k.msg||''),`individual: tras varios giros aparece la pista («${k.msg}»)`)
 // La palanca vuelve al inicio.
 await place(p,0,k.lever.x,k.lever.z);await tap(p,['KeyC'])
 k=await S(p)
 check(k.pos.join('')===k.start.join(''),`individual: la palanca devuelve el mecanismo al inicio (${k.pos})`)
 check(k.hp[0]===120,'individual: equivocarse no quita vida')
 // Resolver con la cantidad justa de giros.
 const q=solve(k.pos),s0=k.score
 for(let i=0;i<3;i++){await place(p,0,k.xs[i].x,k.xs[i].z);for(let n=0;n<q[i];n++)await tap(p,['KeyC'])}
 k=await S(p)
 check(k.done&&k.score-s0===1500,`individual: con las tres agujas arriba el reloj queda en hora (+1500, ${q.reduce((a,b)=>a+b)} giros)`)
 if(out){await p.evaluate(()=>__step(20));await p.screenshot({path:`${out}/en-hora.png`})}
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(200));await p.keyboard.up('ArrowRight')
 check((await S(p).catch(()=>({chapter:-1}))).chapter!==14,'individual: con el reloj en hora se avanza a la torre')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true,23)
 let k=await S(p);starts.push(k.start.join(''))
 if(out)await p.screenshot({path:`${out}/inicio.png`})
 const q=solve(k.pos)
 // Cada jugador gira una rueda distinta en el mismo cuadro.
 await place(p,0,k.xs[0].x,k.xs[0].z);await place(p,1,k.xs[2].x,k.xs[2].z)
 const before=k.pos
 await tap(p,['KeyC','KeyH'])
 k=await S(p)
 check(k.pos[0]===(before[0]+1)%4&&k.pos[1]===(before[1]+1)%4&&k.pos[2]===(before[2]+1)%4,`cooperativo: dos giros a la vez se suman bien (${before} → ${k.pos})`)
 const q2=solve(k.pos)
 for(let i=0;i<3;i++){await place(p,0,k.xs[i].x,k.xs[i].z);for(let n=0;n<q2[i];n++)await tap(p,['KeyC'])}
 check((await S(p)).done,'cooperativo: el reloj queda en hora')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
check(new Set(starts).size>1,`la posición inicial cambia entre partidas (${starts.join(' / ')})`)
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
