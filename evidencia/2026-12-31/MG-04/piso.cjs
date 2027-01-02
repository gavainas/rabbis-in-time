// MG-04 · Cuarta variante: el piso que se rompe (Leon.html#piso, Los Recuerdos de La Grieta).
// Usa el marco de MG-03. Se prueba el aviso antes del hueco, que la chispa nunca quede en una baldosa que se
// abre, la caída (una vez por hueco), tres caídas sin perder el nivel, y la partida jugada con teclas reales
// (ir a la chispa esquivando baldosas rojas) en 1J y 2J.
// Uso: python3 build.py && node evidencia/2026-12-31/MG-04/piso.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get des(){return desafio}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'mg04p-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
if(shots)fs.mkdirSync(shots,{recursive:true})
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],['KeyA','KeyD','KeyW','KeyS']]
const XS=[-4.5,-1.5,1.5,4.5],ZS=[-1.7,0,1.7],baldosa=k=>({x:XS[k%4],z:ZS[Math.floor(k/4)]})
const deBaldosa=p=>{for(let k=0;k<12;k++){const b=baldosa(k);if(Math.abs(p.x-b.x)<1.45&&Math.abs(p.z-b.z)<.82)return k}return -1}
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=5;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#piso');await p.waitForTimeout(900);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(85))
  return {p,ctx,errs}
 }
 const st=p=>p.evaluate(()=>{const D=__G.des;return {mode:__G.mode,chapter:__G.chapter,foes:__G.foes.length,
  d:D&&{tipo:D.tipo,fase:D.fase,chispa:D.chispa,juntadas:D.juntadas,errores:D.errores,logrado:D.logrado,b:D.baldosas.map(x=>({a:x.aviso,h:x.hueco}))},h:__G.heroes.map(h=>({x:h.x,z:h.z,inv:h.inv,hp:h.hp}))}})
 // Jugador con teclas reales: va hacia la chispa; no entra en baldosas rojas o abiertas y sale de las que tiemblan.
 async function jugar(p,quien,cap){
  const down=new Set
  for(let f=0;f<60*40;f+=2){
   const s=await st(p);if(!s.d||s.d.fase!=='juego')break
   if(cap&&f===50)await p.screenshot({path:cap})
   const want=new Set
   for(const j of quien){
    const h=s.h[j],[l,rr,u,dd]=K[j],c=baldosa(s.d.chispa),peligro=k=>k>=0&&(s.d.b[k].a>0||s.d.b[k].h>0)
    // Sobre una baldosa que tiembla: salir hacia la vecina segura más cercana.
    const aqui=deBaldosa(h)
    let tx=c.x,tz=c.z
    if(peligro(aqui)){const seg=[...Array(12).keys()].filter(k=>!peligro(k)).sort((a,b2)=>Math.hypot(baldosa(a).x-h.x,baldosa(a).z-h.z)-Math.hypot(baldosa(b2).x-h.x,baldosa(b2).z-h.z))[0];if(seg!=null){tx=baldosa(seg).x;tz=baldosa(seg).z}}
    else{
     // El paso siguiente (medio metro hacia la chispa) cae en una baldosa peligrosa: esperar.
     const dx=tx-h.x,dz=tz-h.z,n=Math.hypot(dx,dz)||1,prox=deBaldosa({x:h.x+dx/n*.6,z:h.z+dz/n*.6})
     if(peligro(prox))continue
    }
    if(tx<h.x-.15)want.add(l);if(tx>h.x+.15)want.add(rr);if(tz<h.z-.12)want.add(u);if(tz>h.z+.12)want.add(dd)
   }
   for(const k of [...down])if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
   for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
   await p.evaluate(()=>__step(2))
  }
  for(const k of down)await p.keyboard.up(k)
  return st(p)
 }

 // ——— 1J ———
 let {p,ctx,errs}=await partida(false),s=await st(p)
 check(s.chapter===19&&s.d?.tipo==='piso'&&s.d.fase==='instrucciones'&&s.foes===0,'arranca en Los Recuerdos con las instrucciones y sin guardias')
 await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(3));s=await st(p)
 check(s.d.fase==='juego'&&s.d.chispa>=0,'GOLPE empieza y aparece una chispa')
 // Una baldosa siempre avisa antes de abrirse, y la de la chispa nunca se abre.
 const hist=await p.evaluate(()=>{const v=[],D=__G.des;let malo=false,chispaAbierta=false;const prev=D.baldosas.map(b=>({a:b.aviso>0,h:b.hueco>0}))
  for(let k=0;k<300;k++){__G.heroes[0].x=-6.8;__G.heroes[0].z=2.4;__step(1);D.baldosas.forEach((b,i)=>{const a=b.aviso>0,h=b.hueco>0;if(h&&!prev[i].h&&!prev[i].a)malo=true;if(h&&i===D.chispa)chispaAbierta=true;prev[i]={a,h}})}
  return {malo,chispaAbierta}})
 check(!hist.malo,'ninguna baldosa se abre sin avisar antes')
 check(!hist.chispaAbierta,'la baldosa de la chispa nunca se abre')
 if(shots)await p.screenshot({path:path.join(shots,'piso-aviso.png')})
 // Caer: pararse en una baldosa abierta cuenta una vez.
 const k=await p.evaluate(()=>{const D=__G.des;let i=D.baldosas.findIndex(b=>b.hueco>0);for(let n=0;n<200&&i<0;n++){__step(1);i=D.baldosas.findIndex(b=>b.hueco>0)};return i})
 await p.evaluate(([x,z])=>{const h=__G.heroes[0];h.x=x;h.z=z;h.inv=0;__step(3)},[baldosa(k).x,baldosa(k).z]);s=await st(p)
 check(s.d.errores===1,'pararse en un hueco cuenta una caída')
 await p.evaluate(()=>__step(20));s=await st(p)
 check(s.d.errores===1,'quedarse en el mismo hueco no cuenta otra vez')
 await p.evaluate(()=>{__G.heroes[0].x=-6.8;__G.heroes[0].z=2.4;__step(60)})
 s=await jugar(p,[0],shots&&path.join(shots,'piso-1j.png'))
 check(s.d?.logrado===true,`1J: con teclas reales junta cinco chispas esquivando los huecos (caídas ${s.d?.errores})`)
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.foes>0&&s.mode==='live','después del resultado llega la oleada')
 for(let n=0;n<40;n++){await p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.dead=e.dead||.001};__step(30)});if(await p.evaluate(()=>__G.mode)!=='live')break}
 check(await p.evaluate(()=>__G.mode)==='finished','al limpiarla, la zona se supera')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Tres caídas ———
 ;({p,ctx,errs}=await partida(false));await p.keyboard.press('KeyZ');await p.evaluate(()=>__step(3))
 for(let e=0;e<3;e++){
  await p.evaluate(()=>{const D=__G.des;for(let n=0;n<300&&D.fase==='juego';n++){const i=D.baldosas.findIndex(b=>b.hueco>.5&&D.caidas[0]!==b);if(i>=0){const h=__G.heroes[0];h.x=[-4.5,-1.5,1.5,4.5][i%4];h.z=[-1.7,0,1.7][Math.floor(i/4)];h.inv=0;__step(2);break};__step(1)}})
  await p.evaluate(()=>__step(5))
 }
 s=await st(p)
 check(s.d?.fase==='resultado'&&s.d.logrado===false,'tres caídas: termina sin premio')
 await p.evaluate(()=>__step(160));s=await st(p)
 check(!s.d&&s.mode==='live'&&s.foes>0,'fallar no hace perder el nivel: sigue la oleada')
 await ctx.close()

 // ——— 2J ———
 ;({p,ctx,errs}=await partida(true));await p.keyboard.press('KeyF');await p.evaluate(()=>__step(3))
 s=await jugar(p,[0,1],shots&&path.join(shots,'piso-2j.png'))
 check(s.d?.logrado===true,`2J: los dos juntan chispas para el mismo contador (caídas ${s.d?.errores})`)
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
