// ENE-02 · Enemigos de Egipto y Shushán: grandote, ligero, escudero y hondero.
// Uso: node ../2026-12-25/build.cjs <repo> <pagina.html> && node enemigos.cjs <pagina.html> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=11;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(10))
 await p.evaluate(()=>{
  window.kinds=()=>__G.foes.filter(e=>e.hp>0).map(e=>e.troop||'-').sort().join(',')
  // Kill the current wave once and wait for the next one (or an empty zone).
  window.clear=()=>{const old=new Set(__G.foes);old.forEach(e=>{if(e.hp>0){e.hp=0;e.dead=.001}});for(let i=0;i<400&&!__G.foes.some(e=>e.hp>0&&!old.has(e));i++)__step(1)}
  window.only=kind=>{__G.foes.forEach(e=>{if(e.troop!==kind){e.hp=0;e.dead=.001}});__step(2);return __G.foes.find(e=>e.troop===kind&&e.hp>0)}
  window.still=()=>__G.heroes.forEach(h=>{h.inv=0;h.y=0})
 })
 // Repertorio por zona y oleada.
 const waves=await p.evaluate(()=>{const got=[]
  for(const z of [0,1,4,5]){__G.enter(z);__step(3);const row=[kinds()]
   for(let w=2;w<=3;w++){clear();row.push(kinds())}
   got.push(row)}
  return got})
 console.log('      \t'+JSON.stringify(waves))
 const all=waves.flat().join(',')
 check(['grandote','ligero','escudero','hondero'].every(k=>all.includes(k)),'aparecen las cuatro clases nuevas en Egipto y Shushán')
 check(waves[0][0].includes('ligero')&&!waves[0][0].includes('grandote'),'el muelle arranca con el ligero, el grandote llega después')

 // Grandote: pega 18, no se frena, no se agarra y agotado recibe más daño.
 await p.evaluate(()=>{__G.enter(0);__step(3)})
 const big=await p.evaluate(()=>{clear();clear()
  const g=only('grandote');if(!g)return null
  const h=__G.heroes[0];h.hp=120;h.x=g.x-1.6;h.z=g.z
  let wound=false
  for(let i=0;i<240&&h.hp===120;i++){still();h.x=g.x-1.6;h.z=g.z;if(g.wind>0&&!wound){wound=true;__G.hit(g,9,1)}__step(1)}
  const keptWind=wound
  const dmg=120-h.hp
  const tired=g.tired>0
  const hp0=g.hp;g.inv=0;__G.hit(g,10,1);const extra=hp0-g.hp
  return {size:g.size,dmg,tired,extra,stun:g.stun,keptWind,hp:g.total}})
 check(big&&big.size>1.2,`el grandote es más grande (${big&&big.size}) y tiene ${big&&big.hp} de vida`)
 check(big&&big.dmg>=18,`pega fuerte (${big&&big.dmg})`)
 check(big&&big.tired&&big.extra===15,`después de pegar queda agotado y recibe más daño (10 → ${big&&big.extra})`)
 const grab=await p.evaluate(()=>{const g=__G.foes.find(e=>e.troop==='grandote'&&e.hp>0);const h=__G.heroes[0];h.x=g.x-1;h.z=g.z;h.dir=1;h.grip=null;return true})
 await p.keyboard.press('KeyC');await p.evaluate(()=>__step(6))
 check(await p.evaluate(()=>!__G.heroes[0].grip),'al grandote no se lo puede agarrar')
 if(out){await p.evaluate(()=>{const g=__G.foes.find(e=>e.troop==='grandote'&&e.hp>0);if(g){g.tired=0;g.cd=0}__G.heroes[0].x=g.x-2;for(let i=0;i<20;i++)__step(1)})}

 // Ligero: chico, rápido, se tira encima.
 const small=await p.evaluate(()=>{__G.enter(0);__step(3);const l=only('ligero');if(!l)return null
  const h=__G.heroes[0];h.hp=120;h.x=l.x-3;h.z=l.z;l.cd=0
  let lunged=false
  for(let i=0;i<240&&h.hp===120;i++){still();h.z=l.z;if(l.lunge>0)lunged=true;__step(1)}
  return {size:l.size,hp:l.total,lunged,dmg:120-h.hp}})
 check(small&&small.size<.9&&small.hp<=30,`el ligero es chico (${small&&small.size}) y tiene poca vida (${small&&small.hp})`)
 check(small&&small.lunged&&small.dmg>0,`se tira encima de golpe (${small&&small.dmg})`)

 // Escudero: de frente el escudo para todo, por la espalda no.
 const shield=await p.evaluate(()=>{__G.enter(1);__step(3);clear()
  const s=only('escudero');if(!s)return null;s.cd=9;s.dir=-1
  const h=__G.heroes[0];h.x=s.x-1.1;h.z=s.z;h.dir=1;return {hp:s.hp}})
 for(const k of ['KeyZ','KeyZ','KeyZ']){await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>{const s=__G.foes.find(e=>e.troop==='escudero');s.cd=9;s.dir=-1;__step(14)})}
 const front=await p.evaluate(()=>__G.foes.find(e=>e.troop==='escudero').hp)
 await p.evaluate(()=>{const s=__G.foes.find(e=>e.troop==='escudero');const h=__G.heroes[0];h.x=s.x+1.1;h.dir=-1;s.dir=-1})
 for(const k of ['KeyZ','KeyZ']){await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>{const s=__G.foes.find(e=>e.troop==='escudero');s.cd=9;s.dir=-1;__step(14)})}
 const back=await p.evaluate(()=>__G.foes.find(e=>e.troop==='escudero').hp)
 check(shield&&front===shield.hp,`de frente el escudo para los golpes (${shield&&shield.hp} → ${front})`)
 check(shield&&back<front,`por la espalda sí le entran (${front} → ${back})`)

 // Hondero: tira piedras de lejos.
 const sling=await p.evaluate(()=>{__G.enter(1);__step(3);const s=only('hondero');if(!s)return null
  const h=__G.heroes[0];h.hp=120;h.x=s.x-5;h.z=s.z;s.cd=0
  for(let i=0;i<360&&h.hp===120;i++){still();h.z=s.z;if(Math.abs(h.x-s.x)<4)h.x=s.x-5;__step(1)}
  return {dmg:120-h.hp,dist:Math.abs(h.x-s.x)}})
 check(sling&&sling.dmg>0&&sling.dist>3,`el hondero pega de lejos (${sling&&sling.dmg} a ${sling&&sling.dist.toFixed(1)})`)
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
