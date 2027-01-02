// Controls use the real selector and compiled game. Record only what was painted.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://demo.test/**',r=>{
   const name=path.basename(new URL(r.request().url()).pathname)||'index.html'
   return r.fulfill({path:process.argv[2]?path.join(process.argv[2],name):'Leon.html'})
  })
  await page.addInitScript(()=>{
   const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage,type=ctx.fillText
   ctx.drawImage=function(image,...args){
    if(image.id?.startsWith('viaje'))window.track=image.id+':'+(args[1]>image.naturalHeight/3?1:0)
    return draw.call(this,image,...args)
   }
   ctx.fillText=function(s,x,y,...args){
    if(y===680&&this.measureText(s).width>902)window.overflow=s
    if(s==='SIN ENCONTRAR')window.track='recuerdos'
    if(s==='ELEGÍ TU RABINO')window.track='selector'
    return type.call(this,s,x,y,...args)
   }
  })
  await page.goto('https://demo.test/')
  await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth))
  await page.evaluate(()=>document.fonts.ready)
  const wait=name=>page.waitForFunction(id=>window.track===id,name,{timeout:8000})
  const press=k=>page.keyboard.press(k)
  const saved=()=>page.evaluate(()=>JSON.stringify(localStorage))
  const before=await saved()
  await wait('selector')
  for(const x of [235,327,417]){
   await page.touchscreen.tap(x,570);await wait('viaje3:0')
   await press('Escape');await wait('selector')
  }
  for(const x of [429,535,641,'m']){
   if(x==='m')await press(x)
   else await page.touchscreen.tap(x,570)
   await wait('recuerdos')
   await press('8')
   await page.waitForTimeout(100)
   assert.equal(await page.evaluate(()=>window.track),'recuerdos')
   await press('Escape');await wait('selector')
  }
  await press('8')
  for(const [i,id] of ['3:0','0:0','0:1','1:0','1:1','2:0','2:1','3:1'].entries()){
   await wait('viaje'+id)
   if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/'+i+'.jpg',quality:91})
   if(i===2){await press('ArrowLeft');await wait('viaje0:0');await press('ArrowRight');await wait('viaje0:1')}
   if(i%2)await page.touchscreen.tap(410,310)
   else await press('Enter')
  }
  await wait('selector')
  await page.touchscreen.tap(327,570);await wait('viaje3:0')
  await press('Escape');await wait('selector')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.setViewportSize({width:800,height:450})
  await press('8');await wait('viaje3:0')
  await page.waitForTimeout(850)
  const first=await page.screenshot()
  await page.waitForTimeout(350)
  assert(!first.equals(await page.screenshot()),'Falta movimiento')
  await page.touchscreen.tap(430,210);await wait('viaje0:0')
  await page.touchscreen.tap(50,210);await wait('viaje3:0')
  await page.touchscreen.tap(746,421);await wait('selector')
  assert.equal(await saved(),before)
  assert.equal(await page.evaluate(()=>window.overflow),undefined)
  assert.deepEqual(errors,[])
  console.log('OK · 8 pistas, teclado, toque, volver, salir, ancho de diálogo y guardado')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
