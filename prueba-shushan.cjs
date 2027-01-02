const {chromium}=require('playwright')
const fs=require('fs'), assert=require('assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 // Instrument only the test bundle to skip Egypt and accelerate combat without rendering.
 const code=read('main.js').replace('function leonFrame(d){','function leonFrame(d,sim=false){').replace(' const {nile,foreground,fighter',' if(sim)return; const {nile,foreground,fighter')+`
 window.testPlaza={
  track:()=>journey?.track,
  info:()=>[chapter,n,horde,foes.length,leonMode,foes.some(a=>a.captain)],
  sea:()=>{enterEgypt(3);mar.fase='orilla';mar.apertura=1;heroes[0].x=5.1},
  fight:()=>{
   const wave=horde
   // JF-01/02: los jefes en tres actos duran 45 a 75 s; margen de 150 s.
   for(let j=0;j<9000&&horde===wave&&foes.length&&leonMode==='live';j++){
    held.clear()
    for(const a of heroes){
     const keys=controls[a.id]
     // Coleccionista: encerrado en la vitrina, golpear hasta salir.
     if(a.glass){if(j%4===0)press.add(keys[4]);continue}
     // Sombra y vitrinas: salir del recuadro o de la columna que va a caer.
     const mk=foes.find(b=>b.leader&&b.hp>0&&b.mark&&(b.mark.shadow||b.mark.plan))
     if(mk){
      const m=mk.mark
      if(m.shadow&&abs(a.x-m.x)<1.4&&abs(a.z-m.z)<1.4){held.add(keys[a.z>m.z?3:2]);held.add(keys[a.x>m.x?1:0]);continue}
      const drop=m.plan&&m.plan[m.done]
      if(drop&&drop.cols.some(x=>abs(a.x-x)<1.4)){const x=drop.cols.find(x=>abs(a.x-x)<1.4);held.add(keys[a.x>x?1:0]);continue}
     }
     // Inspectora: no quedarse delante del sello ni en la fila de las valijas.
     const ins=foes.find(b=>b.leader==='INSPECTORA'&&b.hp>0&&(b.stamp||b.bag))
     if(ins){
      if(ins.bag&&abs(a.z-ins.bag.z)<1.1){held.add(keys[a.z>ins.bag.z?3:2]);continue}
      // Se corre hacia el lado con más lugar (cerca del borde no hay escape).
      if(ins.stamp&&abs(a.z-ins.z)<1.3&&(a.x-ins.x)*ins.dir>-.3&&(a.x-ins.x)*ins.dir<4.5){held.add(keys[ins.z<0?3:2]);continue}
     }
     // Relojero: saltar la onda y la aguja; salir del camino al rebobinar.
     const clock=foes.find(b=>(b.leader==='RELOJERO'||b.clockMoves)&&b.hp>0&&(b.clk||b.wave))
     if(clock){
      const w=clock.wave
      if(w&&a.y===0&&abs(Math.hypot(a.x-w.x,(a.z-w.z)*1.6)-w.r)<1.1)press.add(keys[5])
      const k=clock.clk
      if(k&&k.kind==='leap'&&clock.mark&&abs(a.x-clock.mark.x)<2.2){held.add(keys[a.x<clock.mark.x?0:1]);continue}
      if(k&&k.kind==='needle'){const dist=Math.hypot(a.x-clock.x,(a.z-clock.z)*1.6);if(dist<3.2){held.add(keys[a.x<clock.x?0:1]);if(k.t>.8&&a.y===0&&dist<2.7)press.add(keys[5])}continue}
      if(k&&k.kind==='rewind'){const mz=(k.ghost.z+k.from.z)/2;held.add(keys[a.z>mz?3:2]);continue}
     }
     // Antíoco: durante la embestida, salir de las filas marcadas (o ir al hueco de la falange).
     const anti=foes.find(b=>b.antiochus&&b.charge&&b.hp>0)
     if(anti){
      const k=anti.charge,free=k.gap!=null?k.gap:[-2.2,-.2,1.8].sort((p,q)=>Math.abs(q-k.lanes[0])-Math.abs(p-k.lanes[0]))[0]
      if(abs(free-a.z)>.2)held.add(keys[free>a.z?3:2])
      continue
     }
     // ENE-02: lanzar al que tiene agarrado; salir del mazo del grandote y de la línea del ligero.
     if(a.grip){if(j%8===0)press.add(keys[6]);continue}
     const big=foes.find(b=>b.troop==='grandote'&&b.hp>0&&b.wind>0&&abs(b.x-a.x)<3&&abs(b.z-a.z)<1.5)
     if(big){held.add(keys[a.z>big.z?3:2]);held.add(keys[a.x>big.x?1:0]);continue}
     const dart=foes.find(b=>b.troop==='ligero'&&b.hp>0&&b.wind>0&&abs(b.z-a.z)<.8)
     if(dart){held.add(keys[a.z>dart.z?3:2]);continue}
     const dist=b=>abs(b.x-a.x)+abs(b.z-a.z)*2
     const target=foes.filter(b=>b.hp>0).sort((b,c)=>dist(b)-dist(c))[0]
     if(!target)continue
     const dx=target.x-a.x,dz=target.z-a.z
     // Escudero: de frente no le entra nada; se lo agarra y se lo lanza.
     if(target.troop==='escudero'&&!(target.tired>0)&&abs(dx)<2&&abs(dz)<.8){if(dx*a.dir<0)held.add(keys[dx>0?1:0]);else if(j%5===0)press.add(keys[6]);continue}
     if(abs(dz)>.25)held.add(keys[dz>0?3:2])
     if(abs(dx)>1.6||dx*a.dir<0)held.add(keys[dx>0?1:0])
     if(abs(dx)<2&&abs(dz)<.8&&j%5===0)press.add(keys[4])
    }
    leonFrame(1/60,true)
   }
   held.clear()
   return [leonMode,foes.length,horde,score]
  },
  lose:()=>heroes.forEach(a=>a.hp=0),
  exit:()=>{
   // Calles de Shushán: entregar el mensaje al mensajero real antes de salir.
   if(chapter===plazaIndex){
    for(let j=0;j<5&&!courier;j++)leonFrame(1/60,true)
    if(courier&&!courier.done){const f=courier.figures.find(f=>f.real);heroes[0].x=f.x;heroes[0].z=f.z;useCourier(heroes[0])}
   }
   // El Taller: girar las ruedas de izquierda a derecha.
   if(chapter===workshopIndex){
    for(let j=0;j<5&&!gears;j++)leonFrame(1/60,true)
    if(gears&&!gears.done){const a=heroes[0];for(const g of gears.gears){a.x=g.x;a.z=g.z;while(g.steps%4)useClock(a)}}
   }
   // La Ventana: llevar la vasija con el sello intacto a la lámpara.
   if(chapter===windowIndex){
    for(let j=0;j<5&&!seal;j++)leonFrame(1/60,true)
    if(seal&&!seal.done){const v=seal.jars.find(v=>!v.kind),a=heroes[0];a.x=v.x;a.z=v.z;useSeal(a);useSeal(a);a.x=seal.dest.x;a.z=seal.dest.z;useSeal(a)}
   }
   heroes[0].x=5.1
   held.add('ArrowRight')
   const prev=chapter
   let track
   for(let j=0;j<520&&chapter===prev;j++){
    leonFrame(1/60,true)
    if(desafio?.campana)desafio=null
    if(journey)track=journey.track
   }
   return track
   held.clear()
  }
 }`
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=read('Leon.html').replace(read('game.js'),()=>js)
 // Reloj y azar controlados: la misma corrida da siempre el mismo resultado. SEMILLA=7 prueba otra.
 await page.evaluate(seed=>{
  let q=seed*7919+13,now=0,queue=[]
  Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)
  performance.now=()=>now;window.requestAnimationFrame=f=>{queue.push(f);return 1}
  window.testStep=k=>{while(k--){now+=1000/60;const run=queue;queue=[];run.forEach(f=>f(now))}}
 },+(process.env.SEMILLA||1))
 await page.setContent(html)
 const step=k=>page.evaluate(k=>testStep(k),k)
 const until=async(i,want)=>{for(let j=0;j<60;j++){await step(10);if((await info())[i]===want)return}assert.fail('no llegó a '+want)}
 await page.waitForFunction(()=>window.testPlaza&&[...document.images].every(i=>i.complete),null,{polling:100})
 await step(5)
 const info=()=>page.evaluate(()=>testPlaza.info())
 const press=k=>page.keyboard.press(k)
 for(const n of [1,2]){
  if(n===2)await press('5')
  await press(String(n))
  if(n===1){
   assert.equal((await info())[0],0)
   await page.evaluate(()=>testPlaza.sea())
   await page.keyboard.down('ArrowRight')
   // PROG-03: al llegar a la orilla empieza la transición de imágenes; se saltea con Enter.
   for(let j=0;j<60&&(await info())[0]!==4;j++){await step(10);if((await info())[4]==='trans'){await page.keyboard.up('ArrowRight');await press('Enter');await step(1)}}
   assert.equal((await info())[0],4)
   await page.keyboard.up('ArrowRight')
  }
  assert.deepEqual(await info(),[4,n,1,n+2,'live',false])
  await press('Escape');assert.equal((await info())[4],'pause');await press('Enter')
  await page.evaluate(()=>testPlaza.lose())
  await until(4,'lost')
  await press('Enter')
  assert.deepEqual(await info(),[4,n,1,n+2,'live',false])
  for(const zone of Array.from({length:18},(_,i)=>4+i)){
   await step(2)
   if(process.env.CAPTURAS)await page.screenshot({path:'/tmp/shushan-'+zone+'-'+n+'.png'})
   const total=zone>=7?2:3
   for(let wave=1;wave<=total;wave++){
    const before=await info()
    console.log(before)
    assert.equal(before[0],zone)
    assert.equal(before[2],wave)
    assert.equal(before[5],zone===6||wave===total)
    const result=await page.evaluate(()=>testPlaza.fight())
    console.log(result)
    assert.equal(result[0],zone===21&&wave===total?'finished':'live')
    if(wave<total)assert.equal(result[2],wave+1)
    else assert.equal(result[1],0)
    // Una fiesta por nivel: se espera el final de cada jefe (la octava luz, la fogata,
    // las velas). En Montevideo suben solos al ómnibus, sin pulsar nada.
    if([9,12,15].includes(zone)&&wave===total)await step(240)
    if(zone===18&&wave===total){await step(360);if(await page.evaluate(()=>testPlaza.track())===5)await press("Enter");assert.equal((await info())[0],19);continue}
   }
   if(zone<21&&zone!==18){
    const track=await page.evaluate(()=>testPlaza.exit())
    assert.equal(track,[6,9,12,15,18].includes(zone)?zone/3-1:undefined)
    assert.equal((await info())[0],zone+1)
   }
  }
  assert.equal(await page.evaluate(()=>testPlaza.track()),7)
  await press('Enter')
  assert.equal((await info())[4],'finished')
  await press('Enter')
  assert.equal((await info())[4],'ready')
  console.log('OK',n)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
