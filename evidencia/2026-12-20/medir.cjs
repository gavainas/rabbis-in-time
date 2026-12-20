// EG-04 · Mide cuánto se desliza el héroe durante un golpe iniciado en carrera.
// Uso: node medir.cjs <medir.html> [personaje 0|1] [mantener|soltar] [cuadros de carrera]
// Imprime por cuadro: ms desde Z, x del héroe, desplazamiento acumulado, ataque y si ya hubo contacto.
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,who='0',mode='mantener',runN='14']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
const seed=+(process.env.SEMILLA||7)
await p.addInitScript(s=>{let r=s;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)},seed)
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
await p.keyboard.down('ArrowRight');await p.evaluate(n=>__step(n),+runN)
let x0=null,rows=[],contact=null
if(mode==='combo'){
 // Mantiene flecha y Z durante 1,2 s: anota golpes, contactos y desplazamiento por golpe.
 await p.keyboard.down('KeyZ')
 let last=null,start=null,hits=[]
 for(let k=0;k<72;k++){
  await p.evaluate(()=>__step(1))
  const h=(await p.evaluate(()=>__h()))[0]
  const id=h.atk>0?h.kind+':'+h.len.toFixed(2):null
  if(h.atk>0&&(last===null||h.atk>last.atk)){start=h.x;hits.push({kind:h.kind,from:h.x,contact:null,to:h.x})}
  const hp=(await p.evaluate(()=>__f())).reduce((s,e)=>s+Math.max(0,e.hp),0)
  if(h.atk>0){const c=hits.at(-1);c.to=h.x;if(c.hp0===undefined)c.hp0=hp;if(c.contact===null&&!h.pending){c.contact=k;c.dmg=c.hp0-hp
   const f=(await p.evaluate(()=>__f())).filter(e=>e.hp>0).map(e=>Math.abs(e.x-h.x)).sort((a,b)=>a-b)[0];c.gap=f
   if(process.argv.includes('detalle'))console.log('  contacto',k,'héroe',h.x.toFixed(2),h.z.toFixed(2),'guardias',JSON.stringify((await p.evaluate(()=>__f())).map(e=>[+(e.x-h.x).toFixed(2),+(e.z-h.z).toFixed(2),e.hp])))}}
  last=h
 }
 await p.keyboard.up('KeyZ');await p.keyboard.up('ArrowRight')
 for(const c of hits)console.log('golpe',c.kind,'contacto en el cuadro',c.contact,'desplazamiento',(c.to-c.from).toFixed(3),'daño',c.dmg,'guardia más cercano a',c.gap?.toFixed(2))
 console.log(errs.length?errs:'sin errores');await b.close();return
}
for(let k=0;k<24;k++){
 if(k===0){if(mode==='soltar')await p.keyboard.up('ArrowRight');await p.keyboard.press('KeyZ')}
 if(k===1&&mode==='mantener'){/* sigue apretada */}
 await p.evaluate(()=>__step(1))
 const h=(await p.evaluate(()=>__h()))[0]
 if(x0===null)x0=h.x
 if(contact===null&&h.atk>0&&!h.pending)contact=k
 rows.push([Math.round((k+1)*1000/60),h.x.toFixed(3),(h.x-x0).toFixed(3),h.atk.toFixed(3),h.kind,h.pending?'antes':'después'])
}
await p.keyboard.up('ArrowRight')
for(const r of rows)console.log(r.join('\t'))
const atk=rows.filter(r=>+r[3]>0)
console.log('desplazamiento durante el ataque:',(+atk.at(-1)[1]-+atk[0][1]).toFixed(3),'unidades; contacto en el cuadro',contact)
console.log(errs.length?errs:'sin errores');await b.close()})()
