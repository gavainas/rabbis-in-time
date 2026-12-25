const {chromium}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs'),args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:960,height:540}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const code=read('main.js')+`
  window.currentZone=()=>chapter
  window.bossTest=()=>{
   enterEgypt(chapter+2)
   for(const b of foes)scene.remove(b.root)
   foes=[];reinforce()
   const b=foes[0],a=heroes[0]
   const check=value=>{if(!value)throw Error(b.leader+' · '+chapter)}
   b.x=1;b.z=1;b.inv=0;a.x=0;a.z=1;a.dir=1;cue=0
   const move=dt=>moveBoss(b,a,dt,heroes,()=>{})
   if(b.leader==='PREFECTO'){
    for(let j=0;j<3;j++){
     b.rest=0;move(.1);check(b.mark&&!b.mark.leap)
     move(.8);check(b.chain===(j+1)%3)
    }
    // JF-01: tras la III queda la lanza clavada (tired) o descansa (rest).
    check(b.rest>2||b.tired>2)
   }else if(b.leader==='RELOJERO'){
    b.rest=0;move(.5);check(b.y>2)
    a.x=4;move(.6);check(!b.mark&&b.y===0&&b.x===0)
   }else if(b.leader==='INSPECTORA'){
    connect(a,0,2)
    const hp=b.hp
    connect(a,0,2);check(hp<b.total&&hp===b.hp)
    connect(a,2,2);check(b.hp<hp)
   }else{
    for(const phase of [1,2,3]){
     b.hp=b.total*(1-(phase-1)*.4)
     move(.1);check(b.phase===phase&&b.mark)
     check(b.mark.leap===(phase===3)&&b.mark.shadow===(phase===1))
     move(1.1)
    }
   }
   return b.leader
  }`
  const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
  const html=read('Leon.html').replace(read('game.js'),()=>js)
  await p.route('https://demo.test/**',route=>route.fulfill({body:html,contentType:'text/html'}))
  for(const [index,name] of ['roma','jerusalen','presente','grieta'].entries()){
   await p.goto('https://demo.test/#'+name)
   await p.waitForFunction(()=>window.currentZone&&[...document.images].every(i=>i.naturalWidth))
   await p.keyboard.press('Enter')
   assert.equal(await p.evaluate(()=>currentZone()),10+3*index)
   console.log(await p.evaluate(()=>bossTest()),'OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
