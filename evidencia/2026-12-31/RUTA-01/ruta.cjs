// RUTA-01 · Prueba del cambio de dirección (Leon.html#ruta) con uno y dos jugadores.
// Límites, giro, cámara compartida, oleada de arriba, separación de J2 rezagado, vuelta al costado,
// pausa, reintento, salida con un solo jugador vivo y una partida jugada con teclas reales.
// Uso: python3 build.py && node evidencia/2026-12-31/RUTA-01/ruta.cjs <repo> [carpeta de capturas]
const path=require('path'),fs=require('fs')
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [repo,shots]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get ruta(){return ruta}}`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8'),html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8'),i=html.indexOf(game)
if(i<0)throw new Error('corré python3 build.py antes')
const file=path.join(require('os').tmpdir(),'ruta01-'+process.pid+'.html')
fs.writeFileSync(file,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const K=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ'],['KeyA','KeyD','KeyW','KeyS','KeyF']]
;(async()=>{const b=await chromium.launch()
 async function partida(coop){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(()=>{let now=0,cbs=[],q=11;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648);performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   window.__saves=0;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='rabbisLeonPartida')window.__saves++;return set.call(this,k,v)}})
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file+'#ruta');await p.waitForTimeout(1000);await p.evaluate(()=>__step(5))
  await p.keyboard.press(coop?'Digit2':'Enter');await p.evaluate(()=>__step(20))
  return {p,ctx,errs}
 }
 const tap=async(p,k)=>{await p.keyboard.down(k);await p.evaluate(()=>__step(2));await p.keyboard.up(k);await p.evaluate(()=>__step(1))}
 const limpiar=p=>p.evaluate(()=>{for(const e of __G.foes)if(e.hp>0){e.hp=0;e.dead=.001};__step(3)})
 const st=p=>p.evaluate(()=>({mode:__G.mode,fase:__G.ruta&&__G.ruta.fase,cam:__G.ruta&&__G.ruta.cam,zoom:__G.ruta&&__G.ruta.zoom,oleada:__G.ruta&&__G.ruta.oleada,
  h:__G.heroes.map(h=>({x:h.x,z:h.z,hp:h.hp})),f:__G.foes.filter(e=>e.hp>0&&!e.dead).map(e=>({x:e.x,z:e.z}))}))
 const sube=async(p,j,frames,keys=[K[j][2]])=>{for(const k of keys)await p.keyboard.down(k);await p.evaluate(n=>__step(n),frames);for(const k of keys)await p.keyboard.up(k)}

 // ——— Un jugador ———
 let {p,ctx,errs}=await partida(false)
 let s=await st(p)
 check(s.mode==='live'&&s.fase==='lateral'&&s.f.length===2&&await p.evaluate(()=>__G.chapter)===10,`1J: #ruta arranca en la Vía Apia, tramo lateral con 2 guardias (${s.fase}, ${s.f.length})`)
 if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,'ruta-lateral.png')})}
 await sube(p,0,90)
 s=await st(p);check(s.h[0].z>=-3.31&&s.cam===0,'en el tramo lateral no se puede subir más que de costumbre')
 await limpiar(p)
 s=await st(p);check(s.fase==='giro','sin guardias, el camino gira hacia el fondo')
 await p.evaluate(()=>__step(80))
 await p.evaluate(()=>{__G.heroes[0].x=-6});await p.evaluate(()=>__step(2))
 s=await st(p);check(s.h[0].x>-3,`en el giro el camino se angosta (x ${s.h[0].x.toFixed(2)})`)
 await sube(p,0,150)
 s=await st(p);check(s.h[0].z<-3.5&&s.cam<-20&&s.zoom>1.08,`se puede subir hacia el fondo y la cámara sube (z ${s.h[0].z.toFixed(1)}, cam ${s.cam.toFixed(0)}, zoom ${s.zoom.toFixed(2)})`)
 check(s.oleada===1&&s.f.length===2,'arriba aparece otra oleada')
 const yHeroe=539-s.cam+s.h[0].z*31
 check(yHeroe>300&&yHeroe<700,`el héroe sigue en pantalla (y ${yHeroe.toFixed(0)})`)
 check(s.f.every(e=>e.z>=-10.01),'los guardias quedan dentro del camino')
 if(shots)await p.screenshot({path:path.join(shots,'ruta-giro.png')})
 // No pasa nada sin limpiar la oleada.
 await sube(p,0,200)
 s=await st(p);check(s.fase==='giro'&&s.h[0].z>=-10.01,`el fondo tiene límite (z ${s.h[0].z.toFixed(1)}) y sin limpiar la oleada no termina el tramo`)
 // Pausa.
 await tap(p,'Enter');const c1=await st(p);await p.evaluate(()=>__step(90));const c2=await st(p)
 check(c1.mode==='pause'&&c1.cam===c2.cam&&c1.h[0].z===c2.h[0].z,'en pausa la cámara y los héroes quedan quietos')
 await tap(p,'Enter')
 await limpiar(p);await sube(p,0,60)
 await p.evaluate(()=>__step(30))
 s=await st(p);check(s.fase==='lateral2'&&s.f.length===3&&Math.abs(s.cam)<1,`al llegar arriba vuelve al costado con la última oleada (${s.fase}, ${s.f.length}, cam ${s.cam.toFixed(1)})`)
 check(s.h[0].z>-3.31&&s.h[0].x<-3,'los héroes reaparecen a la izquierda, en el costado')
 if(shots)await p.screenshot({path:path.join(shots,'ruta-vuelta.png')})
 // Reintento.
 await p.evaluate(()=>{for(const h of __G.heroes)h.hp=0;__step(5)})
 await tap(p,'Enter');await p.evaluate(()=>__step(5))
 s=await st(p);check(s.mode==='live'&&s.fase==='lateral'&&s.cam===0&&s.zoom===1,'perder y reintentar vuelve al principio del tramo')
 // Victoria.
 await limpiar(p);await sube(p,0,260);await limpiar(p);await sube(p,0,120);await p.evaluate(()=>__step(40));await limpiar(p);await p.evaluate(()=>__step(10))
 s=await st(p);check(s.mode==='finished','1J: terminar las tres oleadas cierra el tramo')
 check(await p.evaluate(()=>__saves)===0,'es práctica: no toca la partida guardada')
 check(!errs.length,'1J: sin errores '+errs.join(' '))
 await ctx.close()

 // ——— Dos jugadores ———
 ;({p,ctx,errs}=await partida(true))
 s=await st(p);check(s.h.length===2&&s.f.length===3,'2J: arranca con dos héroes y 3 guardias')
 await limpiar(p);await p.evaluate(()=>__step(80))
 // J1 sube solo: no puede dejar atrás a J2 más de la separación.
 await sube(p,0,240)
 s=await st(p);check(s.h[0].z-s.h[1].z>=-5.45,`2J: J1 no deja atrás a J2 (J1 ${s.h[0].z.toFixed(1)}, J2 ${s.h[1].z.toFixed(1)})`)
 const ys=s.h.map(h=>539-s.cam+h.z*31)
 check(ys.every(y=>y>250&&y<700),`2J: la cámara compartida muestra a los dos (y ${ys.map(y=>y.toFixed(0)).join(', ')})`)
 // Si cae J2, J1 sigue solo: el límite y la cámara pasan a depender solo de él.
 await p.evaluate(()=>{__G.heroes[1].hp=0;__step(10)})
 await sube(p,0,200)
 s=await st(p);check(s.h[0].z<-7,`2J: con J2 caído, J1 puede subir solo (z ${s.h[0].z.toFixed(1)})`)
 await limpiar(p);await sube(p,0,80);await p.evaluate(()=>__step(40))
 s=await st(p);check(s.fase==='lateral2','2J: J1 solo llega arriba y vuelve al costado')
 await limpiar(p);await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.mode)==='finished','2J: termina el tramo con un solo jugador vivo')
 if(shots){/* capturas de 2J en la partida jugada */}
 check(!errs.length,'2J: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();fs.rmSync(file)
 console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
