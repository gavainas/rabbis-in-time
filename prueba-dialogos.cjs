const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://demo.test/**',r=>r.fulfill({path:process.argv[2]+'/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.goto('https://demo.test/?dialogos=1')
 const foto=async nombre=>{
  await page.waitForTimeout(300)
  await page.screenshot({path:'evidencia/dia01/'+nombre+'.jpg'})
 }
 await foto('borem')
 await page.mouse.click(640,550)
 await foto('shlomi')
 await page.keyboard.press('ArrowLeft')
 await page.keyboard.press('Space')
 await page.keyboard.press('1')
 await page.waitForSelector('body.playing',{state:'attached',timeout:3000})
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
