// Verificación del paquete real. El reloj manual permite comparar el mismo instante.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 for(const n of [1,2]){
 const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:n===1})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://demo.test/**',r=>r.fulfill({path:process.argv[2]+'/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await page.addInitScript(()=>{
  let now=0,queue=[]
  performance.now=()=>now
  window.requestAnimationFrame=f=>queue.push(f)
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage
  proto.drawImage=function(img,...args){
   if(img.id==='umbral'&&args[0]===0)window.door=true
   return draw.call(this,img,...args)
  }
  window.step=(frames,dt)=>{while(frames--){window.card=null;now+=dt;const active=queue;queue=[];active.forEach(f=>f(now))}return window.card}
 })
 await page.goto('https://demo.test/#herramientas')
 const step=(frames=1,dt=40)=>page.evaluate(([f,d])=>step(f,d),[frames,dt])
 const press=k=>page.keyboard.press(k)
 const snap=async name=>{
  const b=await page.evaluate(()=>document.querySelectorAll('canvas')[document.querySelectorAll('canvas').length-1].toDataURL('image/jpeg',.92))
  if(process.env.PROOF)fs.writeFileSync(process.env.PROOF+'/'+name+'.jpg',Buffer.from(b.split(',')[1],'base64'))
  return b
 }
 await step(3);await page.evaluate(()=>document.fonts.ready)
 for(const id of ['herramientas','shushan','judea','roma','jerusalen','presente','grieta','egipto']){
  await page.evaluate(id=>{location.hash=id},id)
  await page.waitForTimeout(100);await step(2)
  await press(String(n));await step(5)
  const early=await snap('inicio-'+id+n)
  await page.keyboard.down('ArrowRight')
  await step(8,20)
  await page.keyboard.up('ArrowRight')
  assert.notEqual(early,await snap('paso-'+id+n))
  if(id==='herramientas'){
   await page.keyboard.down('ArrowUp');await step(13);await page.keyboard.up('ArrowUp')
   await page.keyboard.down('ArrowRight');await step(17);await page.keyboard.up('ArrowRight')
   if(n===1)await page.getByText('Objeto',{exact:true}).tap({timeout:3000});else await press('b')
   await step(11)
   await snap('uso-'+id+n)
   if(n===1){
    assert(await page.evaluate(()=>window.door))
    await page.setViewportSize({width:844,height:390})
    await step(2)
    if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/movil.jpg'})
    await page.setViewportSize({width:1280,height:720})
   }
  }
  await press('r');await step()
 }
 assert.deepEqual(errors,[])
 console.log('OK',n)
 await page.close()
 }
 }finally{await browser.close()}
})()
