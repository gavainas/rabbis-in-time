// Comprueba que cada época suena distinto y que el audio no falla en ninguna de las 22 zonas.
// Uso, después de python3 build.py: node prueba-musica.cjs
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),read=p=>fs.readFileSync(p,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message))
  const code=read('main.js')+`
  window.listen=zone=>{
   let now=0;const notes=[],param={setValueAtTime:f=>notes.push(Math.round(f*100)),exponentialRampToValueAtTime(){}},quiet={setValueAtTime(){},exponentialRampToValueAtTime(){}}
   start();enterEgypt(zone);leonMode='live'
   ac={get currentTime(){return now},destination:{},createOscillator:()=>({frequency:param,connect:x=>x,start(){},stop(){}}),createGain:()=>({gain:quiet,connect:x=>x})}
   next=0;beat=0;notes.length=0
   while(now<8){music();now+=1/60}
   ac=null
   return [tune(),notes.join()]
  }`
  const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
  await p.setContent(read('Leon.html').replace(read('game.js'),()=>js.replace(/<\/script/g,'<\\/script')))
  await p.waitForFunction(()=>window.listen)
  const all=await p.evaluate(()=>Array.from({length:22},(_,i)=>listen(i)))
  const songs=[0,1,2,3,4,7,10,13,16,19].map(i=>all[i][1])
  assert(songs.every(s=>s.length>200));assert.equal(new Set(songs).size,10)
  for(let i=4;i<22;i++)assert.equal(all[i][1],all[4+3*Math.floor((i-4)/3)][1])
  assert.deepEqual(errors,[]);console.log('OK · melodías por zona:',all.map(a=>a[0]).join(' '))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
