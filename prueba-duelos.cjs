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
   if(img.id==='duelos'||img.id==='garra')window.card=img.id==='garra'?6:Math.floor(args[1]/418)*2+Math.floor(args[0]/627)
   return draw.call(this,img,...args)
  }
  window.step=(frames,dt)=>{while(frames--){window.card=null;now+=dt;const active=queue;queue=[];active.forEach(f=>f(now))}return window.card}
 })
 await page.goto('https://demo.test/#practica-egipto')
 const step=(frames=1,dt=40)=>page.evaluate(([f,d])=>step(f,d),[frames,dt])
 const press=k=>page.keyboard.press(k)
 const snap=async name=>{
  const b=await page.evaluate(()=>document.querySelectorAll('canvas')[document.querySelectorAll('canvas').length-1].toDataURL('image/jpeg',.91))
  if(process.env.PROOF)fs.writeFileSync(process.env.PROOF+'/'+name+'.jpg',Buffer.from(b.split(',')[1],'base64'))
  return b
 }
 await step(3);await page.evaluate(()=>document.fonts.ready);await step()
 await snap('selector'+n)
 for(let i=0;i<7;i++){
  await press(String(n))
  assert.equal(await step(9),i)
  const early=await snap('entrada'+i+'-'+n)
  await step(20)
  assert.notEqual(await snap('duelo'+i+'-'+n),early)
  await press('Escape');assert.equal(await step(4),i)
  await press('Escape')
  if(n===1)await page.touchscreen.tap(640,360)
  else if(i%2)await press('Enter')
  else await step(75)
  assert.equal(await step(3),null)
  await snap('pelea'+i+'-'+n)
  await press('r');await step(2);await press('5');await step()
 }
 await page.emulateMedia({reducedMotion:'reduce'})
 await press('Enter')
 await step(5)
 const still=await snap('quieto'+n)
 await step(8)
 assert.equal(still===await snap('quieto'+n),true,'Cambio visual con movimiento reducido')
 assert.deepEqual(errors,[])
 console.log('OK',n)
 await page.close()
 }
 }finally{await browser.close()}
})()
