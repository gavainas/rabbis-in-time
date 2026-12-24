const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://demo.test/**',r=>r.fulfill({path:process.argv[2]+'/'+(new URL(r.request().url()).pathname.slice(1)||'index.html')}))
 await page.goto('https://demo.test/')
 const shot=async name=>{
  await page.waitForTimeout(450)
  assert.deepEqual(errors,[])
  if(process.argv[3])await page.screenshot({path:process.argv[3]+'/'+name+'.jpg',quality:88})
 }
 await shot('menu')
 await page.mouse.click(275,630)
 await page.mouse.click(1050,241)
 await page.mouse.click(630,471)
 const live=()=>page.waitForSelector('body.playing',{state:'attached',timeout:5000})
 await live()
 await shot('duo')
 await page.keyboard.press('Escape')
 await page.waitForSelector('body:not(.playing)',{state:'attached',timeout:5000})
 await shot('pausa')
 await page.mouse.click(640,490)
 await live()
 await page.keyboard.press('r')
 await page.keyboard.press('Enter')
 await live()
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await browser.close()}
})()
