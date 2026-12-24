// Mide cuánto dura hoy cada jefe con un jugador automático simple que se acerca y mantiene golpe.
// No esquiva y no puede caer: anota los golpes recibidos. Uso, desde la raíz y con la demo compilada:
// node evidencia/jefes/medir.cjs
const path=require('path'),fs=require('fs'),raiz=path.join(__dirname,'../..')
const {chromium}=require('playwright')
const read=p=>fs.readFileSync(path.join(raiz,p),'utf8')
const extra=`
window.medir=(zona,quien,poder)=>{
 clear();n=1;choices=[quien,1-quien];start();enterEgypt(zona);leonMode='live'
 const esJefe=e=>e.haman||e.antiochus||e.leader
 const limpiar=()=>{for(const b of foes)scene.remove(b.root);foes=[]}
 if(zona!==courtIndex)limpiar()
 let t=0,golpes=0,vivo=0,contacto=0,rondas=0,antes=null
 while(t<240){
  const a=heroes[0],[l,h,u,b,z,x,v,m]=controls[0]
  if(a.hp<120){golpes++;a.hp=120}
  const jefe=foes.find(e=>esJefe(e)&&e.hp>0)
  if(!jefe&&rondas&&(zona!==courtIndex?true:horde>=3&&!foes.some(esJefe)))break
  if(jefe!==antes&&jefe)rondas++
  antes=jefe
  held.clear()
  if(jefe){
   vivo+=1/60
   const dx=jefe.x-a.x,dz=jefe.z-a.z
   if(abs(dx)>1.8)held.add(dx>0?h:l)
   else if(Math.sign(dx)!==a.dir&&!a.atk)held.add(dx>0?h:l)
   if(abs(dz)>.3)held.add(dz>0?b:u)
   if(abs(dx)<2.2&&abs(dz)<.9){held.add(z);press.add(z);if(poder&&a.mp>=100)press.add(m)}
  }else for(const e of foes)if(zona===courtIndex&&e.hp>0){e.hp=0;e.dead=.1}
  time+=1/60;tick(1/60);press.clear();t+=1/60
 }
 held.clear()
 return {segundos:+vivo.toFixed(1),golpes,rondas,cortado:t>=240}
}`
;(async()=>{
 const js=require(path.join(raiz,'node_modules/esbuild')).buildSync({stdin:{contents:read('main.js')+extra,resolveDir:raiz},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=read('Leon.html').replace(read('game.js'),()=>js)
 const nav=await chromium.launch({executablePath:require(path.join(raiz,'navegador.cjs')),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await nav.newPage();p.on('pageerror',e=>console.log('ERROR',e.message))
 await p.route('https://demo.test/**',r=>r.fulfill({body:html,contentType:'text/html'}))
 await p.goto('https://demo.test/');await p.waitForFunction(()=>window.medir&&[...document.images].every(i=>i.naturalWidth))
 for(const [jefe,z] of [['Hamán (3 máscaras)',6],['Antíoco',9],['Prefecto',12],['Relojero',15],['Inspectora',18],['Coleccionista',21]])
  for(const [q,quien] of ['Bórem','Shlomi'].entries())for(const poder of [false,true]){
   const s=[];for(let i=0;i<5;i++)s.push(await p.evaluate(a=>medir(...a),[z,q,poder]))
   const m=k=>s.map(v=>v[k]).sort((a,b)=>a-b)
   console.log(jefe.padEnd(20),quien.padEnd(7),poder?'con poder':'sin poder','segundos',m('segundos').join(' '),'| golpes recibidos',m('golpes').join(' '),s.some(v=>v.cortado)?'| CORTADO':'')
  }
 await nav.close()
})()
