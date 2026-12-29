// FI-01 y FI-07: el faraón mano a mano en el palacio y la batalla final en el Mar Rojo.
// Usa el jugador automático de prueba-egipto.cjs, con teclas, reloj y azar controlados y sin dibujar.
// Uso, después de python3 build.py: node prueba-mar.cjs [semillas]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),semillas=+process.argv[2]||8
;(async()=>{
 const bot=read('prueba-egipto.cjs'),KEYS=bot.match(/^const KEYS=.*$/m)[0]
 const decide=bot.slice(bot.indexOf('function decide('),bot.indexOf('async function play('))
 const see=bot.match(/window\.__see=(.*?)\\?'\n/s)[1].replace(/\\'/g,"'").replace(/;?\\n$/,'')
 const code=read('main.js').replace('function leonFrame(d){','function leonFrame(d,sim=false){').replace(' const {nile,foreground,fighter',' if(sim)return; const {nile,foreground,fighter')+`
 ;{${KEYS}
 ${decide}
 const ver=${see}
 const arrancar=(who,seed)=>{
  window.q=seed*7919+13;n=who==='coop'?2:1;choices[0]=who==='shlomi'?1:0;if(n===2)choices[1]=1
  held.clear();press.clear();leonMode='live';clear();start();practice=true
 }
 window.pelea=(zona,who,seed,torpe)=>{
  arrancar(who,seed);enterEgypt(zona)
  if(zona===2){crown=0;recoil=0}
  let t=0,ini=null,danio=0,golpes=0
  const fin=()=>zona===2?trono?.fase==='huye':mar?.fase==='orilla'
  for(;t<180&&!fin()&&leonMode==='live';t+=1/60){
   const lucha=(zona===2?trono:mar)?.fase==='pelea';if(lucha&&ini==null)ini=t
   if(Math.round(t*60)%4===0){
    held.clear()
    const s=ver();if(torpe){s.mar&&=({...s.mar,g:null});s.foes.forEach(f=>f.charge=null)}
    s.heroes.forEach((_,j)=>{const o=decide(s,j);o.hold.forEach(k=>held.add(k));o.tap.forEach(k=>press.add(k))})
   }
   const antes=heroes.map(a=>a.hp);leonFrame(1/60,true)
   heroes.forEach((a,j)=>{if(a.hp<antes[j]){danio+=antes[j]-a.hp;golpes++}})
  }
  held.clear();return {gana:fin(),s:t-(ini||0),danio:danio/n,mode:leonMode}
 }
 window.casos=()=>{
  const o={},paso=k=>{while(k--)leonFrame(1/60,true)}
  arrancar('borem',1);enterEgypt(3);held.add('ArrowLeft');paso(60)
  o.escenaSinControl=heroes[0].x>-4.3&&mar.fase==='camina'
  leonInput('Enter');paso(2);o.saltar=mar.fase==='pelea';held.clear()
  heroes[0].z=3;paso(1);o.fondo=heroes[0].z<=.55
  mar.x=5;mar.ataque=null;mar.prox=9;impactoMar({from:-5});o.lejosNoCuenta=mar.golpes===0
  impactoMar({from:mar.x});impactoMar({from:mar.x});o.unoPorVez=mar.golpes===1
  for(let i=1;i<9;i++){mar.libre=0;impactoMar({from:mar.x})}
  o.nueveGolpes=mar.fase==='clavado';paso(250);o.orilla=mar.fase==='orilla'&&!foes.some(e=>e.hp>0)
  heroes[0].x=5.4;paso(2);o.practica=leonMode==='finished'
  // En la campaña cruza a Shushán; en Solo jefes, directo al patio de Hamán.
  for(const solo of [false,true]){
   arrancar('borem',1);practice=false;bossRun=solo;enterEgypt(3);mar.fase='orilla';mar.apertura=1;heroes[0].x=5.4;paso(130+300)  // PROG-03: más la transición de imágenes (unos 4,6 s)
   o[solo?'soloJefes':'campania']=chapter===(solo?courtIndex:plazaIndex)&&mar===null
  }
  // Perder en el mar vuelve a empezar el mar.
  arrancar('borem',1);bossRun=false;enterEgypt(3);leonInput('Enter');paso(3);heroes[0].hp=0;paso(3)
  o.derrota=leonMode==='lost';leonInput('Enter');o.reintento=chapter===3&&mar.fase==='camina'&&leonMode==='live'
  // Del palacio al mar.
  arrancar('borem',1);enterEgypt(2);crown=0;recoil=0;paso(80);const f=foes.find(e=>e.leader==='FARAÓN')
  o.baja=!!f&&foes.length===1;hit(f,9999,1);paso(260);o.escapa=chapter===3
  practice=false;return o
 }}`
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=read('Leon.html').replace(read('game.js').replace(/<\/script/g,'<\\/script'),()=>js.replace(/<\/script/g,'<\\/script'))
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  const abrir=async()=>{
   const p=await browser.newPage();p.errores=[];p.on('pageerror',e=>p.errores.push(e.message))
   await p.evaluate(()=>{window.requestAnimationFrame=()=>1;window.q=1;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)})
   await p.setContent(html);await p.waitForFunction(()=>window.casos&&[...document.images].every(i=>i.complete),null,{polling:100});return p
  }
  const p=await abrir(),casos=await p.evaluate(()=>casos())
  console.log(casos);for(const k in casos)assert(casos[k],k)
  assert.deepEqual(p.errores,[])
  let mal=0
  await Promise.all([[2,'Palacio'],[3,'Mar Rojo']].map(async([z,nombre])=>{
   const p=await abrir()
   for(const who of ['borem','shlomi','coop'])for(const torpe of [false,true]){
    const r=await p.evaluate(([z,who,k,torpe])=>Array.from({length:k},(_,i)=>pelea(z,who,i+1,torpe)),[z,who,semillas,torpe])
    const m=k=>(r.reduce((s,o)=>s+o[k],0)/r.length).toFixed(0),gana=r.filter(o=>o.gana).length
    if(!torpe&&gana<r.length)mal++
    console.log([nombre.padEnd(9),who.padEnd(7),torpe?'sin esquivar':'esquiva     ','gana '+gana+'/'+r.length,m('s')+' s','daño '+m('danio')].join('\t'))
   }
   assert.deepEqual(p.errores,[])
  }))
  assert.equal(mal,0,'el jugador que esquiva tiene que ganar siempre')
  console.log('MAR OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
