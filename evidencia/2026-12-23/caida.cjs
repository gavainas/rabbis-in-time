// EG-06 · Retroceso y caída del guardia en tres profundidades.
// Uso: node caida.cjs <pagina.html> [carpeta de capturas] [personaje 0|1] [x del héroe]
// Un guardia frente al héroe; el héroe mantiene Z hasta derribarlo. Anota cada impacto y la caída.
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,shots,who='0',hx='-1']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
for(const z of [-2.6,0,2.6]){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
 await p.evaluate(([z,hx])=>{const G=__G,h=G.heroes[0];h.x=hx;h.z=z;h.hp=120;h.inv=99
  const g=G.foes.find(e=>e.hp>0&&!e.role)
  G.foes.forEach(e=>{if(e!==g){e.x=40;e.hp=0;e.dead=.001}})
  window.__T=g;g.x=h.x+1.7;g.z=z;g.cd=9;g.wind=0;g.flank=false;g.evade=false;g.dip=0},[z,+hx])
 await p.keyboard.down('KeyZ')
 let last=null,hits=[],fall=null,n=0,gone=null
 for(let k=0;k<200;k++){
  await p.evaluate(()=>__step(1))
  const g=await p.evaluate(()=>{const e=window.__T;return __G.foes.includes(e)&&{x:e.x,z:e.z,y:e.y,hp:e.hp,stun:e.stun,dead:e.dead,vis:e.root?.visible!==false}})
  if(!g){gone=k;break}
  if(last&&g.hp<last.hp)hits.push({k,d:last.hp-g.hp,x0:g.x,z0:g.z})
  if(hits.length){const h=hits.at(-1);h.x1=g.x;h.z1=g.z}
  if(g.hp<=0&&fall===null)fall={k,x0:g.x,ymax:0}
  if(fall){fall.ymax=Math.max(fall.ymax,g.y);fall.x1=g.x;fall.z1=g.z
   if(shots&&(k-fall.k)%3===0&&k-fall.k<=45)await p.screenshot({path:`${shots}/z${z}-${String(n++).padStart(2,'0')}.png`})}
  if(g.hp>0&&g.cd<1)await p.evaluate(()=>{const e=window.__T;e.cd=9})
  last=g
 }
 await p.keyboard.up('KeyZ')
 console.log('profundidad',z)
 for(const h of hits)console.log(['  impacto cuadro',h.k,'daño',h.d,'retroceso x',(h.x1-h.x0).toFixed(2),'z',(h.z1-h.z0).toFixed(2)].join('\t'))
 if(fall)console.log(['  caída cuadro',fall.k,'desplazamiento x',(fall.x1-fall.x0).toFixed(2),'altura máx',fall.ymax.toFixed(2),'x final',fall.x1.toFixed(2),'z final',fall.z1.toFixed(2),'desaparece en cuadro',gone].join('\t'))
 if(errs.length)console.log(errs)
 await p.close()
}
await b.close()})()
