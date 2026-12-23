// EG-06 · Un guardia contra un héroe quieto en tres profundidades, y contra una esquiva a distintos tiempos.
// Uso: node guardia.cjs <pagina.html> <quieto|esquiva|varios> [carpeta de capturas]
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,mode='quieto',shots]=process.argv.slice(2)
async function setup(b,z,keep=1){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 p.errs=[];p.on('pageerror',e=>p.errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
 // Deja `keep` guardias comunes frente al héroe, en la misma profundidad, y saca al resto.
 await p.evaluate(([z,keep])=>{const G=__G,h=G.heroes[0]
  h.x=-1;h.z=z;h.hp=120
  const fs=G.foes.filter(e=>e.hp>0&&!e.role)
  G.foes.forEach(e=>{if(!fs.slice(0,keep).includes(e)){e.x=40;e.hp=0;e.dead=.001}})
  fs.slice(0,keep).forEach((e,j)=>{e.x=h.x+2.4+j*.9;e.z=z+(j?.3:0);e.cd=.3;e.wind=0;e.flank=false;e.evade=false;e.dip=0})
 },[z,keep])
 return p
}
const st=p=>p.evaluate(()=>{const G=__G,h=G.heroes[0];return {t:G.time,hx:h.x,hz:h.z,hp:h.hp,inv:h.inv,roll:h.roll,stun:h.stun,
 f:G.foes.filter(e=>e.hp>0).map(e=>({x:e.x,z:e.z,wind:e.wind,atk:e.atk,cd:e.cd,stun:e.stun,hp:e.hp}))}})
;(async()=>{const b=await chromium.launch()
if(mode==='quieto'){
 for(const z of [-2.6,0,2.6]){
  const p=await setup(b,z)
  let w0=null,hitAt=null,hp0=null,n=0
  for(let k=0;k<120;k++){
   await p.evaluate(()=>__step(1));const s=await st(p);const f=s.f[0]
   if(hp0===null)hp0=s.hp
   if(f&&f.wind>0&&w0===null)w0=k
   if(hitAt===null&&s.hp<hp0)hitAt=k
   if(shots&&w0!==null&&k-w0<=40&&(k-w0)%4===0)await p.screenshot({path:`${shots}/z${z}-${String(n++).padStart(2,'0')}.png`})
  }
  const s=await st(p)
  console.log(['profundidad',z,'aviso en',w0,'golpe en',hitAt,'aviso→golpe ms',hitAt!==null&&w0!==null?Math.round((hitAt-w0)*1000/60):'-','vida',hp0,'→',s.hp,'aturdido',s.stun>0].join('\t'),p.errs.length?p.errs:'')
  await p.close()
 }
}
if(mode==='esquiva'){
 // Doble toque hacia atrás (izquierda) a distintos cuadros después de que empieza el aviso.
 for(const z of [-2.6,0,2.6])for(const lag of [4,10,16,22,26,29]){
  const p=await setup(b,z)
  let w0=null,hp0=null,did=false
  for(let k=0;k<140;k++){
   if(w0!==null&&!did&&k-w0===lag){did=true
    // Cada toque dura un cuadro: el juego lee la flecha como apretada y recién después se suelta.
    await p.keyboard.down('ArrowLeft');await p.evaluate(()=>__step(1));await p.keyboard.up('ArrowLeft');await p.evaluate(()=>__step(1))
    await p.keyboard.down('ArrowLeft');await p.evaluate(()=>__step(1));await p.keyboard.up('ArrowLeft')}
   await p.evaluate(()=>__step(1));const s=await st(p);const f=s.f[0]
   if(hp0===null)hp0=s.hp
   if(f&&f.wind>0&&w0===null)w0=k
   if(did&&s.hp<hp0)break
  }
  const s=await st(p)
  console.log(['profundidad',z,'esquiva a los ms',Math.round(lag*1000/60),s.hp<hp0?'GOLPEADO':'esquivó'].join('\t'),p.errs.length?p.errs:'')
  await p.close()
 }
}
if(mode==='varios'){
 // Tres guardias juntos: anota cuándo empieza cada aviso y cuándo pega cada uno.
 const p=await setup(b,0,3)
 let prev=[],log=[],hp0=null
 for(let k=0;k<240;k++){
  await p.evaluate(()=>__step(1));const s=await st(p)
  if(hp0===null)hp0=s.hp
  s.f.forEach((f,i)=>{if(f.wind>0&&!(prev[i]>0))log.push(['aviso',i,k]);prev[i]=f.wind})
  if(s.hp<hp0){log.push(['golpe',k,hp0-s.hp]);hp0=s.hp}
 }
 for(const l of log)console.log(l.join('\t'))
 const w=log.filter(l=>l[0]==='aviso').map(l=>l[2])
 console.log('separación entre avisos (ms):',w.slice(1).map((x,i)=>Math.round((x-w[i])*1000/60)).join(', '))
 await p.close()
}
await b.close()})()
