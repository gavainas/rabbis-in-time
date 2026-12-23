const {chromium}=require("playwright"),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM||"/usr/bin/chromium",args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:960,height:540}})
 const code=fs.readFileSync('main.js','utf8')+`
 window.zone=()=>chapter
 window.shield=()=>{
 enterEgypt(templeIndex)
 for(let a of foes)scene.remove(a.root)
 foes=[];reinforce()
 const e=foes[0]
 e.x=1;e.z=1;e.dir=-1;e.wind=.8;e.inv=0
 const hp=e.hp
 hit(e,10,1)
 const guard=e.hp===hp
 hit(e,10,-1)
 const rear=e.hp<hp
 e.hp=hp;e.wind=.8;e.stun=e.vx=e.inv=0;cue=0
 leonFrame(0)
 return [guard,rear]
 }`
 const script=require("esbuild").buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=fs.readFileSync('Leon.html','utf8').replace(fs.readFileSync('game.js','utf8'),()=>script)
 await p.route('https://game.test/**',r=>r.fulfill({body:html,contentType:'text/html'}))
 await p.goto('https://game.test/#judea')
 await p.keyboard.press('Enter')
 assert.equal(await p.evaluate(()=>zone()),7)
 assert.deepEqual(await p.evaluate(()=>shield()),[true,true])
 console.log('Judea, escudo y espalda OK')
}finally{await b.close()}
})()
