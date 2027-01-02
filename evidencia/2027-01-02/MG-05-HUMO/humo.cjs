// MG-05 · El humo de las herramientas no lastima durante un desafío de la campaña.
// En la Vía Apia (zona 10) y Los Recuerdos (zona 19) hay humo que resta vida sin el pañuelo, justo donde se juega el
// desafío. Se prueba, en 1J y 2J: que mientras dura el desafío un héroe sin pañuelo parado en el humo no pierde vida,
// y que al terminar (saltearlo con SALTO) el humo vuelve a lastimar como siempre.
// Uso: python3 build.py && node evidencia/2027-01-02/MG-05-HUMO/humo.cjs <repo>
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get chapter(){return chapter},get des(){return desafio},get humo(){return tools.points.find(p=>p.kind==='humo')},
 entrar(k){enterEgypt(k)},limpiar(){for(const e of foes){e.hp=0;e.dead=e.dead||.001};horde=wavesHere()},sinPanuelo(){tools.scarf=[false,false]}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'humo-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch()
 for(const coop of [false,true])for(const k of [10,19]){
  const J=coop?'2J':'1J'
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=9;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file);await p.waitForTimeout(800);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(90))
  await p.evaluate(k=>{__G.entrar(k);__step(30)},k)
  for(let n=0;n<20&&!(await p.evaluate(()=>!!__G.des));n++)await p.evaluate(()=>{__G.limpiar();__step(30)})
  const hay=await p.evaluate(()=>({des:__G.des&&__G.des.campana,humo:!!__G.humo}))
  check(hay.des&&hay.humo,`${J} zona ${k}: aparece el desafío y la zona tiene humo`)
  // Durante el desafío (instrucciones y juego): 3 s parado en el humo sin pañuelo.
  const enHumo=()=>p.evaluate(()=>{const s=__G.humo;__G.sinPanuelo();for(const h of __G.heroes){h.x=s.x;h.z=s.z;h.inv=0}})
  await enHumo();let hp0=await p.evaluate(()=>__G.heroes.map(h=>h.hp))
  await p.evaluate(()=>{for(let n=0;n<180;n++){const s=__G.humo;for(const h of __G.heroes){h.x=s.x;h.z=s.z}__step(1)}})
  let hp1=await p.evaluate(()=>__G.heroes.map(h=>h.hp))
  check(hp1.every((v,i)=>v===hp0[i]),`${J} zona ${k}: durante el desafío, el humo no lastima (${hp0.join('/')} → ${hp1.join('/')})`)
  // Se saltea con SALTO y el humo vuelve a lastimar.
  await p.evaluate(()=>{__G.heroes.forEach(h=>{h.x=-5;h.z=0})});await p.keyboard.press(coop?'KeyG':'KeyX');await p.evaluate(()=>__step(20))
  check(!(await p.evaluate(()=>!!__G.des)),`${J} zona ${k}: SALTO termina el desafío`)
  await enHumo();hp0=await p.evaluate(()=>__G.heroes.map(h=>h.hp))
  await p.evaluate(()=>{for(let n=0;n<120;n++){const s=__G.humo;for(const h of __G.heroes){h.x=s.x;h.z=s.z}__step(1)}})
  hp1=await p.evaluate(()=>__G.heroes.map(h=>h.hp))
  check(hp1.every((v,i)=>v<hp0[i]),`${J} zona ${k}: después, el humo vuelve a lastimar (${hp0.join('/')} → ${hp1.join('/')})`)
  check(!errs.length,`${J} zona ${k}: sin errores `+errs.join(' | '))
  await ctx.close()
 }
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
