const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:require('../../navegador.cjs'),args:['--no-sandbox']})
 try{
 const p=await b.newPage({reducedMotion:'no-preference'})
 await p.route('https://demo.test/**',r=>r.fulfill({path:process.cwd()+new URL(r.request().url()).pathname}))
 await p.goto('https://demo.test/prototipos/viaje/index.html')
 await p.getByText('Saltear').click({timeout:5000})
 const label=()=>p.locator('button').textContent()
 assert.equal(await label(),'Repetir')
 await p.keyboard.press('Enter')
 assert.equal(await label(),'Saltear')
 await p.keyboard.press('Escape')
 assert.equal(await label(),'Repetir')
 if(process.argv[2])for(let i=0;i<64;i++){
  const data=await p.evaluate(i=>{
   dibujar(i/63)
   const out=document.createElement('canvas');out.width=640;out.height=360
   out.getContext('2d').drawImage(canvas,0,0,640,360)
   return out.toDataURL('image/jpeg',.94)
  },i)
  fs.writeFileSync(process.argv[2]+'/'+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 }
 await p.locator('button').click()
 await p.getByText('Repetir').waitFor({timeout:7000})
 console.log('OK · saltear, repetir y finalizar')
 }finally{await b.close()}
})()
