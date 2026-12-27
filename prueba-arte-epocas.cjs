// Render the production character functions in Chromium and check the campaign entry points.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const out=process.env.PROOF
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://demo.test/**',r=>r.fulfill({path:'Leon.html'}))
  await page.addInitScript(()=>{
   const ctx=CanvasRenderingContext2D.prototype,draw=ctx.drawImage
   ctx.drawImage=function(image,...args){
    if(image.id?.startsWith('fondo'))window.scene=image.id
    return draw.call(this,image,...args)
   }
  })
  await page.goto('https://demo.test/')
  await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth))
  for(const prefix of ['','practica-'])for(const [j,era] of ['judea','roma','jerusalen','presente','grieta'].entries()){
   const name=prefix+era
   await page.goto('https://demo.test/#'+name)
   await page.waitForTimeout(120)
   await page.keyboard.press('2')
   await page.waitForFunction(id=>window.scene===id,'fondo'+(7+3*j+(prefix?2:0)))
   await page.waitForTimeout(prefix?2800:950)
   if(out)await page.screenshot({path:out+'/'+name+'.jpg',quality:90})
   console.log(name,'OK')
  }
  const {outputFiles}=require('esbuild').buildSync({stdin:{contents:`
   export {drawGuard,drawFlight} from './borem2d.js'
   export {drawGear} from './tropas.js'
   export {identity} from './rivales.js'
   export {group} from './epocas.js'
  `,resolveDir:process.cwd()},bundle:true,write:false,format:'iife',globalName:'art'})
  await page.addScriptTag({content:outputFiles[0].text})
  const result=await page.evaluate(()=>{
   const pairs=[['judea','lancero','ANTÍOCO'],['roma','legionario','PREFECTO'],['jerusalen','alabardero','RELOJERO'],['presente','inspector','INSPECTORA'],['grieta','eco','COLECCIONISTA']]
   const sheet=document.createElement('canvas')
   sheet.width=1500;sheet.height=790
   const ctx=sheet.getContext('2d')
   const face=document.createElement('canvas')
   face.width=420;face.height=360
   const c=face.getContext('2d')
   const seen=new Set()
   for(const [j,[era,troop,boss]] of pairs.entries()){
    const soldier={i:5,dir:-1,hp:80,total:80,era,troop,shielded:true}
    const chief={i:6,dir:-1,captain:true,hp:300,total:300}
    if(j===0)chief.antiochus=true
    else art.group(9+j*3,[chief],1,2)
    if(art.identity(chief)!==boss||art.identity(soldier)!==era)throw Error(era)
    if(art.identity({...soldier,era:'grieta'})!==era)throw Error('Mixed troop '+era)
    for(const fly of [.68,.53,.35,.2]){
     c.clearRect(0,0,420,360)
     c.save();c.translate(-110,-30);c.scale(.5,.5)
     art.drawFlight(c,{...soldier,fly,x:0,z:0},0)
     c.restore()
     if(!c.getImageData(0,0,420,360).data.some(v=>v!==0))throw Error('Flight '+era)
    }
    const x=j*300
    ctx.save()
    ctx.beginPath();ctx.rect(x,0,300,790);ctx.clip()
    ctx.drawImage(document.getElementById('fondo'+(9+j*3)),x-550,0,1400,790)
    ctx.fillStyle='#110d28a0';ctx.fillRect(x,0,300,790)
    ctx.fillStyle='#18132d';ctx.fillRect(x,0,300,52);ctx.fillRect(x,429,300,40)
    ctx.textAlign='center';ctx.fillStyle='#ffd267';ctx.font='26px A';ctx.fillText(boss,x+150,36)
    ctx.fillStyle='white';ctx.font='bold 21px sans-serif';ctx.fillText(troop.toUpperCase(),x+150,457)
    for(const actor of [chief,soldier]){
     const big=actor===chief
     for(const state of [{},{walk:1},{wind:.4,windup:.6},{atk:.13},{stun:.21},{dead:.6},{dead:.16},{tired:1}]){
      c.clearRect(0,0,420,360)
      const b={...actor,...state}
      c.save();c.translate(214,295)
      if(!art.drawGuard(c,b,.45))throw Error('Missing '+era)
      art.drawGear(c,b,.45)
      c.restore()
      if(!Object.keys(state).length)seen.add(face.toDataURL())
      if(!c.getImageData(0,0,420,360).data.some(v=>v!==0))throw Error('Empty '+era)
     }
     const u=x+(j===0?194:j===2?167:145),y=big?392:747
     ctx.beginPath();ctx.ellipse(u,y,105,15,0,0,Math.PI*2);ctx.fillStyle='#160e26a0';ctx.fill()
     ctx.save();ctx.translate(u,y);ctx.scale(big?1.14:1.04,big?1.14:1.04)
     art.drawGuard(ctx,actor,1);art.drawGear(ctx,actor,1);ctx.restore()
    }
    ctx.restore()
    ctx.fillStyle='#18132d';ctx.fillRect(x,0,4,790)
   }
   document.body.append(sheet)
   sheet.id='lineup';sheet.style='position:relative;z-index:100;width:100%;height:auto'
   return seen.size
  })
  assert.equal(result,10)
  if(out)await page.locator('#lineup').screenshot({path:out+'/reparto.jpg',quality:96})
  assert.deepEqual(errors,[])
  console.log('OK · 10 diseños distintos, 8 estados por personaje')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
