// FI-02: las ocho luces de Janucá en peleas completas contra Antíoco.
// Usa el jugador simulado de prueba-shushan.cjs, con reloj y azar controlados.
// Uso, después de python3 build.py: node prueba-luces.cjs [semillas]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),semillas=+process.argv[2]||6
;(async()=>{
 const test=read('prueba-shushan.cjs'),bot=test.slice(test.indexOf('  fight:()=>{'),test.indexOf('  lose:'))
 const code=read('main.js').replace('function leonFrame(d){','function leonFrame(d,sim=false){').replace(' const {nile,foreground,fighter',' if(sim)return; const {nile,foreground,fighter')
  .replace("if(que==='apaga')sound",";(window.L??=[]).push(que+luces.n+(luces.fase==='final'?'f':''));$&")+`
 const bot={${bot}}
 window.pelea=(who,seed)=>{
  window.q=seed*7919+13;window.L=[]
  n=who==='coop'?2:1;choices[0]=who==='shlomi'?1:0;if(n===2)choices[1]=1
  leonMode='live';clear();start();practice=bossRun=false;enterEgypt(templeIndex);leonMode='live'
  for(const f of foes){f.hp=0;f.dead=.001}
  const luzInicial=luces.n===8;for(let i=0;i<10;i++)leonFrame(1/60,true)
  const t=time;bot.fight();const s=time-t,gano=leonMode!=='lost'&&!foes.length
  // No se puede salir hasta que estén las ocho.
  heroes[0].x=4;held.add(controls[heroes[0].id][1]);const antes=luces.n;leonFrame(1/60,true);const quieto=antes===8||!travel
  for(let i=0;i<300&&!travel;i++)leonFrame(1/60,true)
  const ocho=luces.n===8&&luces.fase==='listo'&&travel>0
  held.clear();return {gano,s,luzInicial,quieto,ocho:!gano||ocho,enPelea:L.filter(x=>/^prende\\d$/.test(x)).length,total:L.filter(x=>/^prende/.test(x)).length}
 }
 window.casos=()=>{
  const o={};n=1;choices[0]=0;leonMode='live';clear();start();enterEgypt(templeIndex)
  for(const f of foes){f.hp=0;f.dead=.001};for(let i=0;i<150;i++){heroes[0].inv=1;leonFrame(1/60,true)}
  const b=foes.find(f=>f.antiochus);o.apagadas=luces.n===0
  for(const f of foes)if(f!==b){f.hp=0;f.dead=.001}
  // Varios cuadros: el golpe congela la imagen un instante.
  const ver=()=>{for(let i=0;i<8;i++)leonFrame(1/60,true)}
  // Una luz por octavo de vida: 20 de daño no alcanza, 85 sí.
  b.charge=null;b.rest=9;b.tired=2.4;ver();hit(b,20,1);ver();o.golpeSuelto=luces.n===0
  hit(b,65,1);ver();o.combo=luces.n===1;o.cae=b.down>time;hit(b,20,1);ver();o.sigueUna=luces.n===1
  enterEgypt(templeIndex);o.reintento=luces.n===8&&luces.fase==='antes';enterEgypt(templeIndex+1);o.otraZona=luces===null
  return o
 }`
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=read('Leon.html').replace(read('game.js').replace(/<\/script/g,'<\\/script'),()=>js.replace(/<\/script/g,'<\\/script'))
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  await Promise.all(['borem','shlomi','coop'].map(async who=>{
   const p=await browser.newPage(),errores=[];p.on('pageerror',e=>errores.push(e.message))
   await p.evaluate(()=>{window.requestAnimationFrame=()=>1;window.q=1;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)})
   await p.setContent(html);await p.waitForFunction(()=>window.casos&&[...document.images].every(i=>i.complete),null,{polling:100})
   if(who==='borem'){const o=await p.evaluate(()=>casos());console.log(o);for(const k in o)assert(o[k],k)}
   const r=await p.evaluate(([w,k])=>Array.from({length:k},(_,i)=>pelea(w,i+1)),[who,semillas])
   console.log(who.padEnd(7),'gana '+r.filter(x=>x.gano).length+'/'+r.length,(r.reduce((s,x)=>s+x.s,0)/r.length).toFixed(0)+' s','luces durante la pelea '+r.map(x=>x.enPelea).join(' '))
   for(const x of r){assert(x.luzInicial&&x.quieto&&x.ocho,JSON.stringify(x));if(x.gano){assert.equal(x.total,8);assert(x.enPelea>=6)}}
   assert.deepEqual(errores,[])
  }))
  console.log('LUCES OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
