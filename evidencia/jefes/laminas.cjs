// Genera las láminas de diseño de los jefes. Desde la raíz: node evidencia/jefes/laminas.cjs
const path=require('path'),{chromium}=require('playwright')
;(async()=>{
 const nav=await chromium.launch({executablePath:require('../../navegador.cjs'),args:['--no-sandbox']})
 const p=await nav.newPage({viewport:{width:1720,height:700}});p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
 await p.goto('file://'+path.join(__dirname,'laminas.html'));await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth))
 const foto=async(n,f,a)=>{await p.evaluate(([f,a])=>window.eval(f)(a),[f,a]);await p.locator('canvas').screenshot({path:path.join(__dirname,n+'.jpg'),quality:88,type:'jpeg'})}
 await foto('alineacion','alineacion');await foto('siluetas','siluetas')
 const ids=await p.evaluate(()=>J.map(j=>j.id));for(const [i,id] of ids.entries())await foto((i+1)+'-'+id,'ficha',i)
 await nav.close()
})()
