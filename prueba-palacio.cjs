// Salta al palacio en el paquete de prueba. No agrega atajos al juego.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const code=read('main.js')+`
 window.palacio=(accion)=>{
  switch(accion){
   case 'cerrar':
    // Práctica del faraón: palacio, huida y mar. Acá se salta al final de cada pelea.
    if(chapter===2){enterEgypt(3);mar.fase='orilla';mar.apertura=1;heroes[0].x=5.3}
    // FI-02 a FI-06: las luces de Janucá y la fiesta de cada época también se dan por terminadas.
    else{foes=[];horde=wavesHere();if(luces)luces.fase='listo';if(fiesta){fiesta.fin=99;fiesta.listo=true}}
    break
   case 'noche':enterEgypt(6);corte.edad=2.31;cue=0;break
   case 'suertes':enterEgypt(6);foes=[];reinforce();corte.edad=2.12;cue=0;break
   case 'resolver':{
    const rojas=corte.dados.rojas
    for(const a of heroes){
     const i=a.id?[0,1,2,3,4,5].find(v=>!rojas.includes(v)):rojas[0]
     a.inv=0;a.hp=120;a.x=(i%3-1)*5;a.z=i<3?-2:2
    }
    corte.dados.t=.001;break
   }
   case 'amanecer':enterEgypt(6);foes=[];horde=2;reinforce();cue=0;break
   case 'granizo':enterEgypt(2);curse=0;break
   case 'golpear':{
    const e=foes[0];e.x=hazard.x;e.z=0;e.wind=.8;hazard.t=.001
    heroes.forEach(a=>a.y=1)
    break
   }
   case 'langostas':enterEgypt(2);crown=2;curse=0;break
   case 'oscuridad':enterEgypt(2);crown=1;ward=2;curse=0;break
   case 'caer':hazard.t=.001;break
  }
  if(duelCard)leonInput("Enter")
  return {chapter,practice,bossRun,leonMode,hp:heroes.map(a=>a.hp),ward,hazard,stun:foes[0]?.stun,
   p:corte&&{dobles:foes.filter(e=>e.double&&e.hp>0).length,ruido:corte.sonaron.size,
    mareo:corte.mareo,dados:corte.dados,x:corte.real.x,dest:corte.cruce?.[1].x}}
 }`
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 await page.addInitScript(()=>{
  let cola=[],now=0
  performance.now=()=>now
  window.requestAnimationFrame=f=>cola.push(f)
  window.paso=n=>{while(n--){now+=40;const tareas=cola;cola=[];tareas.forEach(f=>f(now))}}
 })
 await page.route('https://palacio.test/**',r=>r.fulfill({contentType:'text/html',body:read('Leon.html').replace(read('game.js'),()=>js)}))
 await page.goto('https://palacio.test/')
 await page.evaluate(()=>paso(2))
 await page.keyboard.press('2')
 const run=(act,n=1)=>page.evaluate(([act,n])=>{palacio(act);paso(n);return palacio()},[act,n])
 const shot=name=>page.screenshot({path:'evidencia/jf03/'+name+'.jpg',quality:88})
 assert.equal((await run('noche')).p.dobles,3)
 await shot('noche')
 await page.keyboard.press('c')
 const solo=(await run()).p
 assert.equal(solo.dobles,0);assert.equal(solo.ruido,1)
 await page.keyboard.press('h')
 const duo=(await run()).p
 assert.equal(duo.ruido,2);assert(duo.mareo>solo.mareo)
 await shot('matraca')
 const dados=(await run('suertes')).p.dados
 assert.equal(new Set(dados.rojas).size,3)
 await shot('suertes')
 const {hp}=await run('resolver')
 assert(hp[0]<120);assert.equal(hp[1],120)
 const {dest}= (await run('amanecer')).p
 assert.equal((await run(null,36)).p.x,dest)
 await shot('amanecer')
 assert((await run('granizo')).hazard.vertical)
 await shot('granizo')
 assert((await run('golpear')).stun>1)
 assert(!(await run('langostas')).hazard.vertical)
 const antes=await run('oscuridad'),otra=await run('caer')
 assert(otra.hazard.segunda);assert.notEqual(otra.hazard.z,antes.hazard.z);assert.equal(otra.ward,2)
 assert.equal((await run('caer')).ward,1)
 const save=await page.evaluate(()=>localStorage.rabbisLeonPartida)
 assert(save)
 await page.keyboard.press('r')
 await page.keyboard.press('7')
 await run()
 await shot('practica')
 for(const [i,zone] of [2,6,9,12,15,18,21].entries()){
  await page.mouse.click(100+176*i,620)
  await page.keyboard.press(i%2?'2':'1')
  const current=await run(null,4)
  assert.equal(current.chapter,zone);assert(current.practice)
  assert.equal(current.leonMode,'live')
  assert.equal((await run('cerrar')).leonMode,'finished')
  await page.keyboard.press('Enter')
  await run()
  assert.equal(await page.evaluate(()=>localStorage.rabbisLeonPartida),save)
 }
 await page.keyboard.press('c')
 const resumed=await run()
 assert.equal(resumed.chapter,JSON.parse(save).chapter)
 assert(!resumed.practice)
 await page.evaluate(()=>location.hash='practica-shushan');await page.waitForTimeout(100)
 await run(null,2)
 await page.keyboard.press('Enter')
 const direct=await run()
 assert.equal(direct.chapter,6);assert(direct.practice)
 assert.deepEqual(errors,[])
 console.log('JF-03 OK')
 }finally{await browser.close()}
})()
