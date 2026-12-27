const {chromium}=require('playwright')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('https://demo.test/**',r=>r.fulfill({path:'Leon.html'}))
 await page.goto('https://demo.test/#shushan')
 await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth))
 await page.keyboard.press('2')
 await page.waitForSelector("body.playing",{state:"attached"})
 await page.waitForTimeout(2200)
 if(process.env.PROOF)await page.screenshot({path:process.env.PROOF+'/calles.jpg'})
 const js=buildSync({entryPoints:['borem2d.js'],bundle:true,write:false,format:'iife',globalName:'guards'}).outputFiles[0].text
 await page.addScriptTag({content:js})
 const result=await page.evaluate(()=>{
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=235
  const c=canvas.getContext('2d')
  const sheet=document.createElement('canvas')
  sheet.width=5*320;sheet.height=4*235
  const pen=sheet.getContext('2d')
  pen.drawImage(document.getElementById('fondo6'),0,0,sheet.width,sheet.height)
  function pose(actor,t=0){
   c.clearRect(0,0,canvas.width,canvas.height)
   c.save();c.translate(160,224)
   guards.drawGuard(c,{persian:true,dir:-1,hp:100,total:100,...actor},t)
   c.restore()
   return canvas.toDataURL()
  }
  const checks=[]
  const walking={walk:1,courtMask:2,hp:90,haman:true,revelado:1}
  checks.push(pose(walking,0)!==pose(walking,.09))
  for(const state of [{walk:1},{wind:1},{atk:.3},{stun:.2},{dead:.25}]){
   const hidden=pose({...state,haman:true,courtMask:2})
   checks.push(hidden===pose({...state,double:true,courtMask:2}),hidden!==pose({...state,persian:false}))
  }
  for(let courtMask=1;courtMask<=3;courtMask++){
   const boss=pose({haman:true,courtMask})
   checks.push(boss===pose({double:true,courtMask}),boss!==pose({haman:true,courtMask,hp:99,revelado:1}))
  }
  if(!checks.every(Boolean))throw Error("Vestuario o identidad del jefe incorrectos")
  const poses=[{},{courtMask:1},{courtMask:2},{courtMask:3},{haman:true,hp:90,revelado:1},{dir:1},
   {walk:1},{walk:1},{wind:1},{atk:.3},{stun:.04},{stun:.2},
   {stun:.2,bodyBlow:true},{stun:.15,hp:20},{dead:.54},{dead:.24}]
  poses.forEach((p,i)=>{pose(p,i===7?.15:0);pen.drawImage(canvas,(i%5)*320,Math.floor(i/5)*235)})
  for(let i=0;i<4;i++){
   c.clearRect(0,0,canvas.width,canvas.height);c.save();c.translate(160,118)
   const u=[0,.22,.48,.68][i], s=.32/(.345+1.55*u**2.65)
   c.scale(s,s);c.translate(-640,-426+155*Math.sin(Math.PI*u)-860*u**9)
   guards.drawFlight(c,{persian:true,dir:-1,x:0,z:0,fly:.68*(1-u)},0)
   c.restore();pen.drawImage(canvas,((16+i)%5)*320,Math.floor((16+i)/5)*235)
  }
  checks.push(new Set([1,2,3].map(courtMask=>pose({courtMask}))).size===3)
  sheet.id='poses';sheet.style="position:relative;z-index:100;width:100%;height:auto"
  document.body.append(sheet)
  return checks
 })
 assert(result.every(Boolean))
 assert.deepEqual(errors,[])
 if(process.env.PROOF)await page.locator('#poses').screenshot({path:process.env.PROOF+'/poses.jpg',quality:95})
 console.log('OK · tres máscaras distintas, dobles idénticos y revelación tras daño')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
