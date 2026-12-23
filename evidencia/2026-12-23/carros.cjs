// PE-01 · La salida apurada. Prueba del desafío de Pésaj en el mercado.
// Uso: node carros.cjs <pagina con __G.carts> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const cell=(col,row)=>({x:.2+1.5*col,z:-1.8+1.2*row})
async function open(b,coop){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.errs=errs
 await p.addInitScript(()=>{let r=9;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 await p.evaluate(()=>{__G.enter(1)})
 for(let k=0;k<900;k++){
  const ok=await p.evaluate(()=>{__G.heroes.forEach(a=>{a.hp=120;a.inv=99});__G.foes.forEach(e=>{e.hp=0;e.dead=.001});__step(1);return !!__G.carts})
  if(ok)break
 }
 return p
}
const S=p=>p.evaluate(()=>{const k=__G.carts;return k&&{done:k.done,carts:Object.fromEntries(k.carts.map(c=>[c.id,c.pos])),chapter:__G.chapter,score:__G.score,msg:__G.msg,hp:__G.heroes.map(a=>a.hp)}})
async function place(p,h,x,z,dir=1){await p.evaluate(([h,x,z,dir])=>{const a=__G.heroes[h];a.x=x;a.z=z;a.vx=0;a.dir=dir},[h,x,z,dir])}
async function tap(p,keys){for(const k of keys)await p.keyboard.down(k);await p.evaluate(()=>__step(1));for(const k of keys)await p.keyboard.up(k);await p.evaluate(()=>__step(3))}
// Posiciones desde donde empujar: a la derecha del carro angosto (lo manda al hueco),
// arriba del grande (lo baja), a la izquierda de la familia (la saca).
const spots={narrow:()=>({x:cell(2,3).x+.6,z:cell(2,3).z,dir:-1}),big:()=>({x:cell(2,1).x,z:cell(2,1).z-.5,dir:1}),family:(pos=0)=>({x:cell(pos,1).x-.5,z:cell(pos,1).z,dir:1})}
async function push(p,h,id,keys){const pos=id==='family'?(await S(p)).carts.family:0,o=spots[id](pos);await place(p,h,o.x,o.z,o.dir);await tap(p,keys)}
;(async()=>{const b=await chromium.launch()
{
 const p=await open(b,false)
 let k=await S(p)
 check(k&&!k.done&&k.carts.family===0,'individual: al despejar el mercado aparecen los carros trabados')
 if(out)await p.screenshot({path:`${out}/inicio.png`})
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(150));await p.keyboard.up('ArrowRight')
 check((await S(p)).chapter===1,'individual: con los carros trabados no se puede salir')
 await push(p,0,'family',['KeyC'])
 check((await S(p)).carts.family===0,'individual: la familia no avanza mientras el grande tapa el paso')
 await push(p,0,'big',['KeyC'])
 k=await S(p)
 check(k.carts.big===0,`individual: el grande sólo puede subir, y vuelve a tapar (pos ${k.carts.big})`)
 // Deshacer.
 await place(p,0,-1.6,-1.8);await tap(p,['KeyC'])
 k=await S(p)
 check(k.carts.big===1,'individual: el poste deshace el último movimiento')
 await push(p,0,'narrow',['KeyC'])
 k=await S(p)
 check(k.carts.narrow===1,`individual: el angosto entra en el hueco (pos ${k.carts.narrow})`)
 await push(p,0,'big',['KeyC'])
 k=await S(p)
 check(k.carts.big===2,`individual: ahora el grande baja (pos ${k.carts.big})`)
 if(out){await p.evaluate(()=>__step(15));await p.screenshot({path:`${out}/destrabado.png`})}
 const s0=k.score
 await push(p,0,'family',['KeyC']);await push(p,0,'family',['KeyC'])
 k=await S(p)
 check(k.done&&k.score-s0===1500,'individual: la familia sale (+1500)')
 check(k.hp[0]===120,'individual: no se pierde vida')
 if(out){await p.evaluate(()=>__step(30));await p.screenshot({path:`${out}/sale.png`})}
 await place(p,0,5.5,0);await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(200));await p.keyboard.up('ArrowRight')
 check((await p.evaluate(()=>__G.chapter))!==1,'individual: con la familia afuera se avanza al palacio')
 check(!p.errs.length,'individual: sin errores '+p.errs.join(' '))
 await p.close()
}
{
 const p=await open(b,true)
 // Los dos empujan carros distintos en el mismo cuadro.
 const a=spots.narrow(),c=spots.family()
 await place(p,0,a.x,a.z,a.dir);await place(p,1,c.x,c.z,c.dir)
 await tap(p,['KeyC','KeyH'])
 let k=await S(p)
 check(k.carts.narrow===1&&k.carts.family===0,'cooperativo: dos pulsaciones a la vez mueven cada una su carro')
 await push(p,1,'big',['KeyH']);await push(p,0,'family',['KeyC']);await push(p,0,'family',['KeyC'])
 check((await S(p)).done,'cooperativo: la familia sale')
 check(!p.errs.length,'cooperativo: sin errores '+p.errs.join(' '))
 await p.close()
}
await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
