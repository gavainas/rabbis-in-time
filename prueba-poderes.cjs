const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://demo.test/**',r=>r.fulfill({path:process.argv[2]+'/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await page.addInitScript(()=>{
  const proto=CanvasRenderingContext2D.prototype,draw=proto.fillText
  const seen=new Set()
  proto.fillText=function(label,...args){
   draw.call(this,label,...args)
   if(['PULSO DEL NILO','LEÓN DE JUDÁ'].includes(label)&&args[2]===undefined){
    seen.add(label)
    if(seen.size===2&&!window.both){
     window.both=true
     setTimeout(()=>window.capture=this.canvas.toDataURL('image/jpeg',.92),230)
    }
   }
  }
 })
 await page.goto('https://demo.test/#shushan')
 await page.waitForTimeout(600)
 await page.keyboard.press('2')
 await page.waitForSelector('body.playing',{state:'attached'})
 await page.waitForTimeout(600)
 await page.keyboard.down('v')
 await page.keyboard.down('j')
 await page.waitForFunction(()=>window.capture!=null,null,{timeout:5000})
 assert.deepEqual(errors,[])
 const data=await page.evaluate(()=>window.capture)
 require('fs').writeFileSync('evidencia/fx/poderes.jpg',Buffer.from(data.split(',')[1],'base64'))
 console.log('OK')
 }finally{await browser.close()}
})()
