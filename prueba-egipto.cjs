// Juega Egipto de punta a punta con teclas reales y reloj controlado. Solo lee el estado: no toca vida, posiciones ni progreso.
// Uso, después de python3 build.py: node prueba-egipto.cjs [borem|shlomi|coop|todos] [semillas] [main.js alternativo] [carpeta de capturas]
const {chromium}=require('playwright')
const fs=require('fs'),os=require('os'),path=require('path')
const [mode='todos',seeds='1',source='main.js',shots]=process.argv.slice(2)
const executablePath=require('./navegador.cjs')
const KEYS=[['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyZ','KeyX','KeyC','KeyV'],['KeyA','KeyD','KeyW','KeyS','KeyF','KeyG','KeyH','KeyJ']]
// DESDE=roma empieza en esa época y HASTA=13 termina al salir de la zona 13, para repartir la campaña en tandas paralelas.
// DESAFIOS=1 juega los desafíos de la campaña (MG-05) en vez de saltearlos con SALTO: mide cuánto tiempo suman.
// DETALLE=1 suma una línea con el daño recibido en cada zona y la vida con que se entra a cada una (para el balance).
const from=process.env.DESDE||'',until=+(process.env.HASTA||99),detail=!!process.env.DETALLE,desafios=!!process.env.DESAFIOS
const LIMIT=60*(+process.env.LIMITE||900) // quince minutos de juego: con los jefes en tres actos (JF-01 a JF-05) la campaña completa dura entre 6 y 10 minutos
function page(){
 const extra='\nwindow.__see=()=>({desafio:desafio&&{fase:desafio.fase,tipo:desafio.tipo},mode:leonMode,chapter,travel,crown,mar:mar&&{fase:mar.fase,x:mar.x,libre:mar.libre,g:mar.ataque&&{...mar.ataque.plan[mar.ataque.i],t:mar.ataque.t}},ward:typeof ward==="undefined"?0:ward,hazard:hazard&&{...hazard},heroes:heroes.map(a=>({i:a.i,x:a.x,z:a.z,y:a.y,hp:a.hp,mp:a.mp,cd:a.cd,dir:a.dir,grip:!!a.grip,glass:!!a.glass})),foes:foes.filter(e=>e.hp>0&&!e.fly&&!e.caught).map(e=>({x:e.x,z:e.z,wind:e.wind,tired:e.tired,captain:!!e.captain,troop:e.troop,charge:e.charge?{lanes:e.charge.lanes,gap:e.charge.gap}:null,clk:e.clk?{kind:e.clk.kind,t:e.clk.t,ghost:e.clk.ghost,from:e.clk.from}:null,mark:e.mark&&e.mark.leap?{x:e.mark.x,z:e.mark.z}:null,wave:e.wave?{x:e.wave.x,z:e.wave.z,r:e.wave.r}:null,stamp:e.stamp?{dir:e.dir}:null,bag:e.bag?{z:e.bag.z,t:e.bag.t}:null})),courier:typeof courier==="undefined"||!courier?null:{done:courier.done,lit:courier.lit,lamp:courier.lamp,real:courier.figures.find(f=>f.real)},carts:typeof carts==="undefined"||!carts?null:{done:carts.done,pos:Object.fromEntries(carts.carts.map(c=>[c.id,c.pos]))},gears:typeof gears==="undefined"||!gears?null:{done:gears.done,list:gears.gears.map(g=>({x:g.x,z:g.z,pos:g.steps%4}))},seal:typeof seal==="undefined"||!seal?null:{done:seal.done,dest:seal.dest,jars:seal.jars.map(j=>({x:j.x,z:j.z,kind:j.kind,held:j.held,look:j.look,lookBy:j.lookBy}))}})\n'
 const out=require(path.resolve('node_modules/esbuild')).buildSync({stdin:{contents:fs.readFileSync(source,'utf8')+extra,resolveDir:process.cwd(),sourcefile:'juego.js'},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('Leon.html','utf8'),game=fs.readFileSync('game.js','utf8').replace(/<\/script/g,'<\\/script'),at=html.indexOf(game)
 if(at<0)throw Error('Leon.html no corresponde a game.js: corré python3 build.py')
 const file=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'egipto-')),'Leon.html')
 fs.writeFileSync(file,html.slice(0,at)+out.replace(/<\/script/g,'<\\/script')+html.slice(at+game.length))
 return file
}
// Un jugador sencillo: se alinea, pega, usa el poder con dos rivales cerca, salta las plagas y lanza guardias al faraón.
function decide(s,j){
 const a=s.heroes[j],[l,r,u,d,z,x,c,v]=KEYS[j],hold=[],tap=[]
 if(!a||a.hp<=0)return {hold,tap}
 // MG-05: los desafíos de la campaña se saltean con SALTO (o se juegan con DESAFIOS=1: golpe para empezar y
 // después se pega donde esté; sin ayuda, termina por tiempo o por errores, sin perder el nivel).
 if(s.desafio){
  if(s.desafio.fase==='instrucciones')tap.push(desafios?z:x)
  else if(desafios&&s.desafio.fase==='juego'){if(s.desafio.tipo==='empujar'||s.desafio.tipo==='estatuas')hold.push(r);tap.push(z)}
  return {hold,tap}
 }
 const h=s.hazard
 if(h&&h.t<.36&&a.y===0&&(h.vertical?Math.abs(a.x-h.x)<2:Math.abs(a.z-h.z)<1.6))tap.push(x)
 if(a.grip&&s.mar&&Math.abs(a.x-s.mar.x)>1.3){hold.push(a.x<s.mar.x?r:l);return {hold,tap}}
 if(a.grip){if(a.cd<=0)tap.push(c);return {hold,tap}}
 // Mar Rojo: esquivar el látigo y las lanzas, ponerse enfrente del carro y lanzarle guardias.
 const mar=s.mar
 if(mar&&mar.fase==='pelea'&&mar.g){
  const g=mar.g
  if(g.tipo==='latigo'&&Math.abs(a.z-g.z)<1.1){if(g.at-g.t<.3&&a.y===0)tap.push(x);else hold.push(g.z<-1.4?d:u);return {hold,tap}}
  if(g.tipo==='lanza'&&Math.abs(a.x-g.x)<1.6){hold.push(a.x<g.x?l:r);return {hold,tap}}
 }
 // Coleccionista: encerrado en la vitrina, golpear hasta salir.
 if(a.glass){tap.push(z);return {hold,tap}}
 // Inspectora: no quedarse delante del sello ni en la fila de las valijas.
 const ins=s.foes.find(e=>e.stamp||e.bag)
 if(ins){
  if(ins.bag&&Math.abs(a.z-ins.bag.z)<1.1){hold.push(a.z>ins.bag.z?d:u);return {hold,tap}}
  // Se corre hacia el lado con más lugar (cerca del borde no hay escape).
  if(ins.stamp&&Math.abs(a.z-ins.z)<1.3&&(a.x-ins.x)*ins.stamp.dir>-.3&&(a.x-ins.x)*ins.stamp.dir<4.5){hold.push(ins.z<0?d:u);return {hold,tap}}
 }
 // Relojero: saltar la onda y la aguja; salir del camino al rebobinar.
 const clock=s.foes.find(e=>e.clk||e.wave)
 if(clock){
  const w=clock.wave
  if(w&&a.y===0&&Math.abs(Math.hypot(a.x-w.x,(a.z-w.z)*1.6)-w.r)<1.1)tap.push(x)
  const k=clock.clk
  // Salto: salir de donde va a caer.
  if(k&&k.kind==='leap'&&clock.mark&&Math.abs(a.x-clock.mark.x)<2.2&&Math.abs(a.z-clock.mark.z)<1.4){hold.push(a.x<clock.mark.x?l:r);return {hold,tap}}
  if(k&&k.kind==='needle'){
   const dist=Math.hypot(a.x-clock.x,(a.z-clock.z)*1.6)
   if(dist<3.2){hold.push(a.x<clock.x?l:r);if(k.t>.8&&a.y===0&&dist<2.7)tap.push(x)}
   return {hold,tap}
  }
  if(k&&k.kind==='rewind'){const mz=(k.ghost.z+k.from.z)/2;hold.push(a.z>mz?d:u);return {hold,tap}}
 }
 // Antíoco: durante la embestida, salir de las filas marcadas (o ir al hueco de la falange).
 const anti=s.foes.find(e=>e.charge)
 if(anti){
  const k=anti.charge,free=k.gap!=null?k.gap:[-2.2,-.2,1.8].sort((p,q)=>Math.abs(q-k.lanes[0])-Math.abs(p-k.lanes[0]))[0]
  if(Math.abs(free-a.z)>.2)hold.push(free>a.z?d:u)
  return {hold,tap}
 }
 // Shushán: prende el farol y le entrega el mensaje al mensajero real (el que proyecta sombra).
 const k=s.courier
 if(s.chapter===4&&k&&!k.done&&!s.foes.length&&!s.travel){
  const goal=k.lit?k.real:k.lamp,dx=goal.x-a.x,dz=goal.z-a.z
  if(Math.abs(dz)>.4)hold.push(dz>0?d:u)
  if(Math.abs(dx)>.7)hold.push(dx>0?r:l)
  else if(Math.abs(dz)<.9&&a.cd<=0)tap.push(c)
  return {hold,tap}
 }
 // Egipto, el mercado: angosto al hueco, grande abajo, familia afuera.
 const m=s.carts
 if(s.chapter===1&&m&&!m.done&&!s.foes.length&&!s.travel){
  if(j)return {hold,tap}
  const cell=(col,row)=>({x:.2+1.5*col,z:-1.8+1.2*row})
  const goal=m.pos.narrow===2?{x:cell(2,3).x+.6,z:cell(2,3).z}:m.pos.big!==2?{x:cell(2,1).x,z:cell(2,1).z-.5}:{x:cell(m.pos.family,1).x-.5,z:cell(m.pos.family,1).z}
  const dx=goal.x-a.x,dz=goal.z-a.z
  if(Math.abs(dz)>.25)hold.push(dz>0?d:u)
  if(Math.abs(dx)>.25)hold.push(dx>0?r:l)
  if(Math.abs(dx)<=.25&&Math.abs(dz)<=.25&&a.cd<=0)tap.push(c)
  return {hold,tap}
 }
 // Jerusalén, El Taller: gira de izquierda a derecha hasta que cada aguja quede arriba.
 const w=s.gears
 if(s.chapter===14&&w&&!w.done&&!s.foes.length&&!s.travel){
  if(j)return {hold,tap}
  const i=w.list.findIndex(g=>g.pos),g=w.list[i],dx=g.x-a.x,dz=g.z-a.z
  if(Math.abs(dz)>.4)hold.push(dz>0?d:u)
  if(Math.abs(dx)>.5)hold.push(dx>0?r:l)
  else if(Math.abs(dz)<.9&&a.cd<=0)tap.push(c)
  return {hold,tap}
 }
 // Judea, La Ventana: mira de cerca la vasija con el sello intacto, la lleva y la deja en la lámpara.
 const q=s.seal
 if(s.chapter===8&&q&&!q.done&&!s.foes.length&&!s.travel){
  const mine=q.jars.find(v=>v.held===j),other=q.jars.some(v=>v.held!=null&&v.held!==j)
  if(other)return {hold,tap}
  const right=q.jars.find(v=>v.kind===0),goal=mine?q.dest:right,dx=goal.x-a.x,dz=goal.z-a.z
  if(Math.abs(dz)>.4)hold.push(dz>0?d:u)
  if(Math.abs(dx)>.7)hold.push(dx>0?r:l)
  else if(Math.abs(dz)<.9&&a.cd<=0)tap.push(c)
  return {hold,tap}
 }
 if(s.mar&&s.mar.fase!=='pelea'&&s.mar.fase!=='orilla')return {hold,tap}
 if(s.chapter===3&&s.mar?.fase==='orilla'||!s.foes.length){if(!s.travel)hold.push(r);return {hold,tap}}
 const dist=e=>Math.hypot(e.x-a.x,e.z-a.z),e=[...s.foes].sort((p,q)=>dist(p)-dist(q))[0]
 // ENE-02: salir del mazo del grandote y de la línea del ligero.
 const big=s.foes.find(b=>b.troop==='grandote'&&b.wind>0&&Math.abs(b.x-a.x)<3&&Math.abs(b.z-a.z)<1.5)
 if(big){hold.push(a.z>big.z?d:u,a.x>big.x?r:l);return {hold,tap}}
 const dart=s.foes.find(b=>b.troop==='ligero'&&b.wind>0&&Math.abs(b.z-a.z)<.8)
 if(dart){hold.push(a.z>dart.z?d:u);return {hold,tap}}
 const dx=e.x-a.x,dz=e.z-a.z,boss=s.chapter===2&&s.crown>0||s.chapter===3
 // Escudero: de frente no le entra nada; se lo agarra (C) y se lo lanza.
 if(e.troop==='escudero'&&!(e.tired>0)&&Math.abs(dx)<1.9&&Math.abs(dz)<1){if(a.dir*dx<0)hold.push(dx>0?r:l);else if(a.cd<=0)tap.push(c);return {hold,tap}}
 if(Math.abs(dz)>.45)hold.push(dz>0?d:u)
 if(Math.abs(dx)>1.8||a.dir*dx<0)hold.push(dx>0?r:l)
 if(boss&&(s.chapter===3||!s.ward)){if(Math.abs(dx)<1.95&&Math.abs(dz)<1.2&&a.cd<=0)tap.push(c)}
 else if(a.mp>=100&&s.foes.filter(e=>Math.abs(e.x-a.x)<2.8&&Math.abs(e.z-a.z)<2.8).length>1)tap.push(v)
 else if(Math.abs(dx)<1.9&&Math.abs(dz)<1)hold.push(z)
 return {hold,tap}
}
async function play(browser,file,who,seed){
 const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(seed=>{
  let q=seed*7919;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)
  let now=0,calls=[];performance.now=()=>now
  window.requestAnimationFrame=f=>calls.push(f)
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const g=calls;calls=[];g.forEach(f=>f(now))}return window.__see()}
 },seed)
 await p.goto('file://'+file+(from?'#'+from:''))
 await p.waitForFunction(()=>window.__see&&[...document.images].every(i=>i.complete))
 await p.evaluate(()=>__step(3))
 if(who==='shlomi')await p.keyboard.press('ArrowRight')
 await p.keyboard.press(who==='coop'?'Digit2':'Enter')
 let perZone=[],entry=[],dz=0,s=await p.evaluate(()=>__step(2)),down=new Set,frames=0,deaths=0,damage=0,zone=-1,started=0,zones=[],captain=false,seen=new Set
 while(s.mode!=='finished'&&s.chapter<until&&frames<LIMIT){
  // Después de perder, el bot espera un rato distinto antes de volver a entrar (medio segundo más por derrota),
  // como una persona que toma aire: si no, repite golpe por golpe el mismo intento perdido.
  if(s.mode==='lost'){deaths++;for(const k of down)await p.keyboard.up(k);down.clear();await p.keyboard.press('Enter');s=await p.evaluate(n=>__step(n),30*deaths);frames+=30*deaths}
  if(s.chapter!==zone){if(zone>=0){zones.push(((frames-started)/60).toFixed(1));perZone.push(Math.round(dz))};dz=0;entry.push(s.heroes.map(a=>Math.round(a.hp)).join('+'));zone=s.chapter;started=frames
   if(shots){fs.mkdirSync(shots,{recursive:true});await p.evaluate(()=>__step(40));frames+=40;await p.screenshot({path:`${shots}/${who}-zona${zone+1}.png`})}}
  const want=new Set,taps=[]
  s.heroes.forEach((_,j)=>{const o=decide(s,j);o.hold.forEach(k=>want.add(k));taps.push(...o.tap)})
  for(const k of down)if(!want.has(k)){await p.keyboard.up(k);down.delete(k)}
  for(const k of want)if(!down.has(k)){await p.keyboard.down(k);down.add(k)}
  for(const k of taps)await p.keyboard.press(k)
  if(shots&&!captain&&s.foes.some(e=>e.captain&&Math.abs(e.x-s.heroes[0].x)<2.5&&e.wind>0)){captain=true;await p.screenshot({path:`${shots}/${who}-capitan.png`})}
  if(shots)for(const e of s.foes)if(e.troop&&e.wind>0&&e.wind<.3&&!seen.has(e.troop)){seen.add(e.troop);await p.screenshot({path:`${shots}/${who}-${e.troop}.png`})}
  const before=s.heroes.map(a=>a.hp)
  s=await p.evaluate(()=>__step(4));frames+=4
  s.heroes.forEach((a,j)=>{const x=Math.max(0,before[j]-a.hp);damage+=x;dz+=x})
 }
 zones.push(((frames-started)/60).toFixed(1));perZone.push(Math.round(dz))
 if(detail)console.log(['DETALLE',who,'semilla '+seed,'daño por zona '+perZone.join(' / '),'vida al entrar '+entry.join(' / ')].join('\t'))
 if(shots)await p.screenshot({path:`${shots}/${who}-final.png`})
 await p.close()
 return {who,seed,ok:(s.mode==='finished'||s.chapter>=until)&&!errors.length,seconds:+(frames/60).toFixed(1),zones,deaths,damage,errors}
}
;(async()=>{
 const file=page(),jobs=[]
 for(const who of mode==='todos'?['borem','shlomi','coop']:[mode])for(let k=1;k<=+seeds;k++)jobs.push([who,k])
 const browser=await chromium.launch({executablePath})
 let bad=0
 await Promise.all(Array.from({length:Math.min(jobs.length,Math.max(1,Math.min(4,os.cpus().length-1)))},async()=>{
  while(jobs.length){const [who,k]=jobs.shift(),o=await play(browser,file,who,k);if(!o.ok)bad++
   console.log([o.ok?'OK':'FALLA',o.who,...(from?[from]:[]),'semilla '+k,o.seconds+' s','zonas '+o.zones.join(' / '),'derrotas '+o.deaths,'daño recibido '+o.damage,...o.errors].join('\t'))}
 }))
 await browser.close();fs.rmSync(path.dirname(file),{recursive:true});process.exitCode=bad?1:0
})()
