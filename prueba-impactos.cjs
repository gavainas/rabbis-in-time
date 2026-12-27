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
  window.framesCombo={}
  proto.fillText=function(label,...args){
   draw.call(this,label,...args)
   const kind=['¡PÁF!','¡TAC!','¡PUM!'].indexOf(label)
   if(kind>=0&&!window.framesCombo[kind]){
    window.framesCombo[kind]=true
    requestAnimationFrame(()=>window.framesCombo[kind]=this.canvas.toDataURL('image/jpeg',.9))
   }
  }
 })
 await page.goto('https://demo.test/#shushan')
 await page.waitForTimeout(500)
 await page.keyboard.press('2')
 await page.waitForSelector('body.playing',{state:'attached'})
 await page.keyboard.down('f')
 await page.waitForFunction(()=>Object.values(window.framesCombo).filter(x=>typeof x==='string').length===3,null,{timeout:22000})
 assert.deepEqual(errors,[])
 const frames=await page.evaluate(()=>window.framesCombo)
 for(const [i,name] of ['jab','cruzado','patada'].entries())
  require('fs').writeFileSync('evidencia/fx/'+name+'.jpg',Buffer.from(frames[i].split(',')[1],'base64'))
 console.log('Combo de J2 OK')
 }finally{await browser.close()}
})()
