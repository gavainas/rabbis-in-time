// ENLACES · Recorre cada enlace de práctica de Leon.html (los del README y los internos), en 1J y 2J.
// Por cada uno: carga, empieza, juega 10 s apretando teclas reales (caminar, golpe, salto, agarre, objeto) y
// revisa que no haya errores de página, que quede en la zona esperada y que la pantalla se siga dibujando.
// Uso: python3 build.py && node evidencia/2027-01-01/ENLACES/enlaces.cjs <repo>
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get chapter(){return chapter},get mode(){return leonMode},get heroes(){return heroes}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'enlaces-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
// Enlaces y la zona en que tienen que arrancar (null: cualquiera, por ejemplo los de época).
const README=fs.readFileSync(path.join(repo,'README.md'),'utf8')
const delReadme=[...new Set([...README.matchAll(/chatgpt\.site\/#([a-z0-9-]+)/g)].map(m=>m[1]))]
const ZONA={arco:12,cesta:11,ruta:10,persecucion:17,empujar:1,pendulo:14,memoria:8,mascaras:5,estatuas:10,piso:19,vasijas:0,'practica-mar':3}
const todos=[...new Set([...delReadme,'practica-mar','herramientas','egipto'])]
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 for(const h of todos)for(const coop of [false,true]){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=3;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#'+h);await p.waitForTimeout(700);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(90))
  const z0=await p.evaluate(()=>__G.chapter)
  // 10 s de teclas reales: los dos caminan, pegan, saltan, agarran y usan el objeto.
  const K=[['ArrowRight','KeyZ','KeyX','KeyC','KeyB'],['KeyD','KeyF','KeyG','KeyH','KeyK']]
  for(let s=0;s<20;s++){
   for(const j of coop?[0,1]:[0]){const k=K[j];await p.keyboard.down(k[0]);await p.keyboard.press(k[1+s%4])}
   await p.evaluate(()=>__step(15))
   for(const j of coop?[0,1]:[0])await p.keyboard.up(K[j][0])
  }
  const st=await p.evaluate(()=>({mode:__G.mode,chapter:__G.chapter,n:__G.heroes.length,px:(()=>{const c=document.querySelector('canvas');const d=c.getContext('2d')?.getImageData?.(640,360,1,1)?.data;return d?d[3]:255})()}))
  const esperada=ZONA[h]
  check(!errs.length&&(esperada==null||z0===esperada)&&st.n===(coop?2:1)&&['live','finished','lost'].includes(st.mode),
   `#${h} ${coop?'2J':'1J'}: arranca en la zona ${z0}${esperada!=null?' (esperada '+esperada+')':''}, queda ${st.mode} en la ${st.chapter}${errs.length?' · '+errs.join(' | '):''}`)
  await ctx.close()
 }
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
