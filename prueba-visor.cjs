// python3 build.py && node prueba-visor.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const read=p=>require('fs').readFileSync(p,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const extra=`
  window.zona=i=>{enterEgypt(i);leonFrame(0)}
  window.ver=()=>({...visor,score,mp:heroes.map(h=>h.mp)})
  window.cerca=()=>{const h=heroes.at(-1);h.x=0;h.z=-2.6;heroes.forEach(a=>a.mp=0)}
  window.paso=(n=1)=>{for(let i=0;i<n;i++)leonFrame(1/60)}
  `
  const js=require('esbuild').buildSync({stdin:{contents:read('main.js')+extra,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
  await p.evaluate(()=>window.requestAnimationFrame=()=>1)
  await p.setContent(read('Leon.html').replace(read('game.js'),()=>js.replace(/<\/script/g,'<\\/script')))
  await p.evaluate(()=>document.fonts.ready)
  const ver=()=>p.evaluate(()=>ver()),key=k=>p.keyboard.press(k)
  for(const k of ['Enter','2']){
   await key(k)
   await p.evaluate(()=>zona(1))
   const base=(await ver()).score
   await key('b')
   await p.evaluate(()=>paso())
   assert.ok((await ver()).activo)
   await p.screenshot({path:'/tmp/visor-'+k+'.jpg'})
   await p.evaluate(()=>cerca())
   await p.mouse.click(1050,132)
   assert.ok((await ver()).mecha)
   await key('Escape')
   await p.evaluate(()=>paso(45))
   assert.equal((await ver()).mecha,.7)
   await key('Escape')
   await p.evaluate(()=>paso(45))
   assert.ok((await ver()).abierto)
   assert.equal((await ver()).score,base+1000)
   assert.deepEqual((await ver()).mp,k==='2'?[100,100]:[100])
   await key('b')
   await p.evaluate(()=>paso(3))
   assert.equal((await ver()).score,base+1000)
   await p.screenshot({path:'/tmp/casete-'+k+'.jpg'})
   await p.evaluate(()=>zona(6))
   assert.ok(!(await ver()).abierto)
   await key('b')
   await p.evaluate(()=>paso(10))
   assert.ok((await ver()).activo)
   await p.screenshot({path:'/tmp/haman-'+k+'.jpg'})
   await key('r')
   console.log(k,'OK')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
