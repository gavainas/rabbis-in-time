const {chromium}=require('playwright')
const fs=require('fs'), path=require('path'), assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'dist')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://demo.test/**',route=>{
   const name=path.basename(new URL(route.request().url()).pathname)||'index.html'
   return route.fulfill({path:path.join(root,name)})
  })
  await page.addInitScript(()=>{
   const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage
   ctx.drawImage=function(image,...args){
    if(image.id?.startsWith('fondo'))window.scene=image.id
    return draw.call(this,image,...args)
   }
  })
  for(const [i,name] of ['shushan','judea','roma','jerusalen','presente','grieta'].entries()){
   await page.goto('https://demo.test/#'+name)
   await page.waitForFunction(()=>[...document.images].every(img=>img.naturalWidth))
   if(i===0)assert.deepEqual(await page.evaluate(()=>Array.from({length:18},(_,i)=>{
    const b=document.getElementById('fondo'+(i+4))
    return [b.naturalWidth,b.naturalHeight]
   })),Array(18).fill([1280,720]))
   await page.keyboard.press('2')
   await page.waitForFunction(id=>window.scene===id,'fondo'+(4+i*3))
   console.log(name,'OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
