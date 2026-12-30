// JOY-01 · Prueba de joysticks con mandos simulados (Gamepad API estándar, como PS4 o Xbox).
// Uso: node evidencia/2026-12-27/build-herramientas.cjs <repo> <pagina.html> && node joystick.cjs <pagina.html> [captura.png]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,shot]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
const B={equis:0,circulo:1,cuadrado:2,triangulo:3,l1:4,r1:5,share:8,options:9,arriba:12,abajo:13,izquierda:14,derecha:15}
;(async()=>{const b=await chromium.launch()
 async function partida(cuantos){
  const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1})
  await ctx.addInitScript(n=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
   window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}
   const pad=i=>({index:i,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))})
   window.__pads=Array.from({length:n},(_,i)=>pad(i))
   navigator.getGamepads=()=>window.__pads
   window.__btn=(j,i,v)=>{window.__pads[j].buttons[i]={pressed:v,value:v?1:0}}
   window.__eje=(j,i,v)=>{window.__pads[j].axes[i]=v}},cuantos)
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
  await p.goto('file://'+file);await p.waitForTimeout(1200);await p.evaluate(()=>__step(5))
  return {p,ctx,errs}
 }
 // Apretar y soltar un botón, con unos cuadros en el medio.
 const boton=(p,j,i,cuadros=3)=>p.evaluate(([j,i,c])=>{__btn(j,i,true);__step(c);__btn(j,i,false);__step(2)},[j,i,cuadros])
 const calma=p=>p.evaluate(()=>{for(const e of __G.foes){e.hp=0;e.atk=e.wind=0;e.dead=e.dead||.001};__G.shots.length=0;__step(2)})

 // Un joystick: J1 solo.
 let {p,ctx,errs}=await partida(1)
 await p.evaluate(()=>{__btn(0,15,true);__step(3);__btn(0,15,false);__step(2)})
 await boton(p,0,B.equis);await p.evaluate(()=>__step(20))
 check(await p.evaluate(()=>__G.mode==='live'&&__G.heroes.length===1),'✕ en el selector arranca solo')
 await calma(p)
 // Palanca y cruz.
 await p.evaluate(()=>{__G.heroes[0].x=0;__G.heroes[0].z=0})
 await p.evaluate(()=>{__eje(0,0,1);__step(20);__eje(0,0,0);__step(2)})
 const x1=await p.evaluate(()=>__G.heroes[0].x)
 check(x1>.5,`la palanca mueve a la derecha (${x1.toFixed(2)})`)
 await p.evaluate(()=>{__eje(0,0,.3);__step(20);__eje(0,0,0);__step(2)})
 check(Math.abs(await p.evaluate(()=>__G.heroes[0].x)-x1)<.05,'un toque leve de palanca no mueve')
 await p.evaluate(()=>{__btn(0,13,true);__step(15);__btn(0,13,false);__step(2)})
 check(await p.evaluate(()=>__G.heroes[0].z>.2),'la cruz hacia abajo baja de carril')
 // Botones de acción.
 await calma(p);await p.evaluate(()=>{__step(30)})
 await p.evaluate(()=>{__btn(0,0,true);__step(4)})
 check(await p.evaluate(()=>__G.heroes[0].y>0),'✕ salta')
 await p.evaluate(()=>{__btn(0,0,false);__step(60)})
 await p.evaluate(()=>{__btn(0,2,true);__step(2)})
 check(await p.evaluate(()=>__G.heroes[0].atk>0),'□ golpea')
 await p.evaluate(()=>{__btn(0,2,false);__step(60)})
 await p.evaluate(()=>{__G.heroes[0].mp=100});await boton(p,0,B.triangulo);await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.heroes[0].mp<100),'△ usa el poder')
 const guardia=await p.evaluate(()=>{const h=__G.heroes[0];__step(90);const e=__G.spawn();e.x=h.x+h.dir*1;e.z=h.z;e.hp=99;e.atk=e.wind=0;e.cd=9;return true})
 await boton(p,0,B.circulo,2)
 check(await p.evaluate(()=>!!__G.heroes[0].grip),'○ agarra al guardia')
 await calma(p)
 // Objetos: R1 usa, L1 cambia.
 await p.evaluate(()=>{const t=__G.tools;for(const k of ['soga','lentes'])if(!t.have.includes(k))t.have.push(k);t.sel[0]=1;t.rest[0]=0;__G.heroes[0].grip=null;__step(2)})
 await boton(p,0,B.r1)
 check(await p.evaluate(()=>__G.tools.lens[0]>0),'R1 usa el objeto (prende los lentes)')
 await boton(p,0,B.l1)
 check(await p.evaluate(()=>__G.tools.sel[0]===0),'L1 cambia de objeto')
 // Pausa con Options; volver con Options o ✕; Share vuelve al menú en la pausa.
 await boton(p,0,B.options)
 check(await p.evaluate(()=>__G.mode)==='pause','Options pausa')
 await boton(p,0,B.cuadrado);check(await p.evaluate(()=>__G.mode)==='pause','en la pausa □ no hace nada')
 await boton(p,0,B.equis);check(await p.evaluate(()=>__G.mode)==='live','✕ sigue desde la pausa')
 // Un botón sostenido al cambiar de estado no cuenta: al perder con ✕ apretado no reintenta solo.
 await p.evaluate(()=>{__btn(0,0,true);__step(2);__G.heroes[0].hp=0;__step(10)})
 check(await p.evaluate(()=>__G.mode)==='lost','al perder aparece la pantalla de derrota')
 await p.evaluate(()=>__step(10));check(await p.evaluate(()=>__G.mode)==='lost','✕ sostenido no reintenta solo')
 await p.evaluate(()=>{__btn(0,0,false);__step(2)});await boton(p,0,B.equis)
 check(await p.evaluate(()=>__G.mode)==='live','soltar y apretar ✕ reintenta')
 await boton(p,0,B.options);await boton(p,0,B.share,2)
 check(await p.evaluate(()=>__G.mode)==='ready','Share en la pausa vuelve al menú')
 // El teclado sigue andando con un joystick conectado.
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 check(await p.evaluate(()=>__G.mode)==='live','el teclado sigue andando')
 if(shot){await calma(p);await p.evaluate(()=>{const t=__G.tools;t.have.length||t.have.push('soga');__step(30)});await p.screenshot({path:shot})}
 // Desconectar con un botón apretado suelta la tecla.
 await p.evaluate(()=>{__eje(0,0,1);__step(3);window.__pads=[];__step(3)})
 const xs=await p.evaluate(()=>__G.heroes[0].x);await p.evaluate(()=>__step(20))
 check(Math.abs(await p.evaluate(()=>__G.heroes[0].x)-xs)<.05,'al desconectarlo el personaje se frena')
 check(!errs.length,'un joystick: sin errores '+errs.join(' '))
 await ctx.close()

 // Dos joysticks: el segundo es J2 y su ✕ arranca de a dos.
 ;({p,ctx,errs}=await partida(2))
 await boton(p,1,B.equis);await p.evaluate(()=>__step(20))
 check(await p.evaluate(()=>__G.mode==='live'&&__G.heroes.length===2),'✕ del segundo joystick arranca de a dos')
 await calma(p)
 await p.evaluate(()=>{const [a,b]=__G.heroes;a.x=0;b.x=0;__eje(1,0,-1);__step(20);__eje(1,0,0);__step(2)})
 check(await p.evaluate(()=>__G.heroes[1].x<-.5&&Math.abs(__G.heroes[0].x)<.05),'la palanca del segundo mueve a J2 y no a J1')
 await p.evaluate(()=>{__G.heroes[1].mp=100;__G.heroes[0].mp=100});await boton(p,1,B.triangulo);await p.evaluate(()=>__step(10))
 check(await p.evaluate(()=>__G.heroes[1].mp<100&&__G.heroes[0].mp===100),'△ del segundo usa el poder de J2')
 check(!errs.length,'dos joysticks: sin errores '+errs.join(' '))
 await ctx.close()
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
