// RUTA-01 · Un jugador automático recorre el tramo con teclas reales: pelea, sube por el camino y vuelve al costado.
// Solo lee el estado. Uso: python3 build.py && node evidencia/2026-12-31/RUTA-01/jugar-ruta.cjs <repo> [1|2] [captura.png]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,jug='1',shot]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get mode(){return leonMode},get ruta(){return ruta}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
const file=path.join(require('os').tmpdir(),'ruta01j-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ'],['KeyA','KeyD','KeyW','KeyS','KeyF']]
;(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(()=>{let now=0,cbs=[],q=5;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.goto('file://'+file+'#ruta');await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
 await p.keyboard.press(jug==='2'?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 const down=new Set;let frames=0,derrotas=0,fases=[],capturado=false
 while(frames<60*180){
  const s=await p.evaluate(()=>({mode:__G.mode,fase:__G.ruta.fase,
   foes:__G.foes.filter(e=>e.hp>0&&!e.dead).map(e=>({x:e.x,z:e.z})),heroes:__G.heroes.map(h=>({x:h.x,z:h.z,hp:h.hp,dir:h.dir}))}))
  if(fases.at(-1)!==s.fase)fases.push(s.fase)
  if(s.mode==='finished')break
  if(s.mode==='lost'){derrotas++;await p.keyboard.press('Enter');await p.evaluate(()=>__step(10));continue}
  if(shot&&!capturado&&s.fase==='giro'&&s.foes.length){capturado=true;await p.screenshot({path:shot})}
  const want=new Set,taps=[]
  s.heroes.forEach((h,j)=>{
   if(h.hp<=0)return
   const [l,rr,u,d,z]=K[j]
   const e=s.foes.sort((p,q)=>Math.hypot(p.x-h.x,p.z-h.z)-Math.hypot(q.x-h.x,q.z-h.z))[0]
   if(e){
    const tx=e.x+(e.x>h.x?-1.5:1.5)
    if(Math.abs(e.z-h.z)>.2)want.add(e.z<h.z?u:d)
    if(Math.abs(tx-h.x)>.3)want.add(tx>h.x?rr:l)
    else if(Math.sign(e.x-h.x)!==h.dir)want.add(e.x>h.x?rr:l)
    else if(Math.abs(e.z-h.z)<.5&&frames%6===0)taps.push(z)
    return
   }
   if(s.fase==='giro'){want.add(u);if(Math.abs(h.x)>.5)want.add(h.x>0?l:rr)}
  })
  for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
  for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
  for(const k of taps)await p.keyboard.press(k)
  await p.evaluate(()=>__step(3));frames+=3
 }
 const fin=await p.evaluate(()=>__G.mode)
 console.log((fin==='finished'?'OK':'FALLA')+'\t'+jug+'J\t'+(frames/60).toFixed(1)+' s\tderrotas '+derrotas+'\tfases '+fases.join(' > ')+(errs.length?'\t'+errs.join(' '):''))
 await b.close();fs.rmSync(file);process.exitCode=fin==='finished'?0:1})()
