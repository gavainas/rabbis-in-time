// MG-01 y MG-02 · Un jugador automático juega el arco (o la cesta) con teclas reales: marea al guardián y tira.
// No toca la pelota ni al guardián; solo lee el estado. Sirve para ver que se puede ganar y cuánto tarda.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-01/jugar-arco.cjs <repo> [1|2] [captura.png|-] [arco|cesta] [borem|shlomi]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,jug='1',shotArg,tipo='arco',heroe='borem']=process.argv.slice(2),shot=shotArg==='-'?null:shotArg
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get mode(){return leonMode},get arco(){return arco}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
const file=path.join(require('os').tmpdir(),'mg01j-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyX','KeyC'],['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH']]
;(async()=>{const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
 await ctx.addInitScript(()=>{let now=0,cbs=[],q=7;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.goto('file://'+file+'#'+tipo);await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
 if(heroe==='shlomi'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(3))}
 await p.keyboard.press(jug==='2'?'Digit2':'Enter');await p.evaluate(()=>__step(20))
 const down=new Set;let frames=0,derrotas=0
 while(frames<60*240){
  const s=await p.evaluate(()=>({mode:__G.mode,goles:__G.arco.goles,b:{...__G.arco.pelota,mano:__G.arco.pelota.mano?__G.arco.pelota.mano.id:null},
   k:(e=>e&&{x:e.x,z:e.z,m:(e.mareo||0)+(e.stun||0),hp:e.hp,down:e.down,st:e.stun,vx:e.vx,y:e.y})(__G.foes.find(e=>e.arquero)),
   foes:__G.foes.filter(e=>!e.arquero&&e.hp>0&&!e.dead).map(e=>({x:e.x,z:e.z})),
   heroes:__G.heroes.map(h=>({x:h.x,z:h.z,hp:h.hp,dir:h.dir,atk:h.atk,y:h.y}))}))
  if(s.mode==='finished')break
  if(shot&&frames===60*12)await p.screenshot({path:shot.replace(/\.png$/,'-juego.png')})
  if(process.env.LOG&&frames%30===0)console.log((frames/60).toFixed(0),JSON.stringify({b:[+s.b.x.toFixed(1),+s.b.z.toFixed(1),s.b.mano],k:s.k&&[+s.k.x.toFixed(1),+s.k.z.toFixed(1),+s.k.m.toFixed(1),s.k.hp,s.k.down,s.k.st,s.k.vx,s.k.y],h:s.heroes.map(h=>[+h.x.toFixed(1),+h.z.toFixed(1),h.hp,h.dir]),f:s.foes.length}))
  if(s.mode==='lost'){derrotas++;await p.keyboard.press('Enter');await p.evaluate(()=>__step(10));continue}
  const want=new Set,taps=[]
  s.heroes.forEach((h,j)=>{
   if(h.hp<=0)return
   const [l,rr,u,d,z]=K[j],go=(x,zz,tol=.25)=>{if(x<h.x-tol)want.add(l);if(x>h.x+tol)want.add(rr);if(zz<h.z-.15)want.add(u);if(zz>h.z+.15)want.add(d)}
   // Un guardia encima: pelearlo primero.
   // Un guardia encima: pelearlo primero (de frente, para no patear la pelota para atrás).
   const e=s.foes.find(e=>Math.abs(e.x-h.x)<2.2&&Math.abs(e.z-h.z)<.9)
   if(e){if(Math.abs(e.z-h.z)>.25)go(h.x,e.z);if(Math.sign(e.x-h.x)!==h.dir)want.add(e.x>h.x?rr:l);else if(frames%6===0)taps.push(z);return}
   // Cesta: el que lleva la pelota se para frente al aro, salta y la lanza en el aire con el defensor mareado.
   if(tipo==='cesta'){
    const [,,,,,x,c]=K[j],tira=s.heroes.length===1||j===1,marea=s.heroes.length===1||j===0
    if(tira&&s.b.mano!==j&&!(s.heroes.length>1&&s.b.mano!=null)){go(s.b.x-.5,s.b.z,.3);if(Math.abs(h.x-s.b.x)<1&&Math.abs(h.z-s.b.z)<.5&&frames%12===0)taps.push(c);return}
    if(marea&&s.k.m<=.6&&(s.heroes.length===1||s.b.mano!=null)){go(s.k.x-1.5,s.k.z);if(Math.abs(h.x-(s.k.x-1.5))<.4&&Math.abs(h.z-s.k.z)<.3&&h.dir>0&&frames%6===0)taps.push(z);return}
    if(marea&&!tira){go(s.k.x-1.6,s.k.z+1.2);return}
    if(s.b.mano===j){go(2.4,0,.3);if(h.dir<0&&Math.abs(h.x-2.4)<.45){want.delete(K[j][0]);want.add(K[j][1])}if(Math.abs(h.x-2.4)<.45&&Math.abs(h.z)<.3&&h.dir>0&&s.k.m>.9){if(h.y===0&&!h.salto){taps.push(x);h.salto=1}else if(h.y>1)taps.push(c)}}
    return
   }
   // Un jugador: agarra la pelota, la lleva, marea al guardián sin soltarla y la tira con el guardián mareado.
   if(s.heroes.length===1){
    const c=K[j][6]
    if(s.b.mano!==j){go(s.b.x-.5,s.b.z,.3);if(Math.abs(h.x-s.b.x)<1&&Math.abs(h.z-s.b.z)<.5&&frames%12===0)taps.push(c);return}
    if(s.k.m<=.4){go(s.k.x-1.5,s.k.z);if(Math.abs(h.x-(s.k.x-1.5))<.4&&Math.abs(h.z-s.k.z)<.3&&h.dir>0&&frames%6===0)taps.push(z);return}
    // Mirando al arco antes de tirar (Shlomi pega desde más lejos y llega al punto de tiro caminando hacia atrás).
    go(3.6,0,.3);if(h.dir<0&&Math.abs(h.x-3.6)<.5){want.delete(l);want.add(rr)}if(Math.abs(h.x-3.6)<.5&&Math.abs(h.z)<.3&&h.dir>0)taps.push(c);return
   }
   // J1 marea al guardián si está atento y la pelota está cerca del arco; J2 (si hay) va siempre a la pelota.
   if(j===0&&s.k&&s.k.m<=0&&s.b.x>1.5){go(s.k.x-1.5,s.k.z);if(Math.abs(h.x-(s.k.x-1.5))<.4&&Math.abs(h.z-s.k.z)<.3&&frames%6===0)taps.push(z);return}
   // A la pelota, por detrás (del lado izquierdo), alineado en profundidad, y patear hacia el arco.
   const bx=s.b.x-.9
   if(Math.abs(h.x-bx)>.35||Math.abs(h.z-s.b.z)>.25||h.dir<0){go(bx,s.b.z);if(h.dir<0&&Math.abs(h.x-bx)<.35)want.add(rr);return}
   // Apuntar a la boca: si la pelota está lejos del centro, sostener hacia el centro al patear.
   if(s.b.z>.5)want.add(u);else if(s.b.z<-.5)want.add(d)
   if(frames%6===0&&h.dir>0)taps.push(z)
  })
  for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
  for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
  for(const k of taps)await p.keyboard.press(k)
  await p.evaluate(()=>__step(3));frames+=3
 }
 const fin=await p.evaluate(()=>({mode:__G.mode,goles:__G.arco.goles}))
 if(shot)await p.screenshot({path:shot})
 console.log((fin.mode==='finished'?'OK':'FALLA')+'\t'+jug+'J\t'+(frames/60).toFixed(1)+' s\ttantos '+fin.goles+'\tderrotas '+derrotas+(errs.length?'\t'+errs.join(' '):''))
 await b.close();fs.rmSync(file);process.exitCode=fin.mode==='finished'?0:1})()
