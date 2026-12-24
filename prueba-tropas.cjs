// Comprueba cómo se vence a cada rival de época con la lógica del juego y posiciones controladas.
// Uso, después de python3 build.py: node prueba-tropas.cjs
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const read=p=>fs.readFileSync(p,'utf8')
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const code=read('main.js')+`
  window.troopTest=()=>{
   const out={},dt=1/60
   const set=(kind,x,z)=>{
    enterEgypt(oliveIndex)
    for(const b of foes.slice(1))scene.remove(b.root)
    foes=foes.slice(0,1)
    const b=foes[0],a=heroes[0]
    Object.assign(b,{troop:kind,windup:{lancero:.7,alabardero:.8,inspector:.6}[kind]||.51,shielded:kind==='legionario',captain:false,flank:false,evade:false,x,z,cd:0,wind:0,stun:0,inv:0,hp:72,total:72,blink:9,seen:72,dir:-1})
    Object.assign(a,{x:0,z:0,y:0,vy:0,dir:1,hp:120,inv:0,stun:0,atk:0,cd:0,roll:0,mp:0});nextStrike=0;shots=[];freeze=0
    return [a,b]
   }
   const run=(s,each)=>{for(let i=0;i<s*60;i++){each?.(i);held.clear();press.clear();time+=dt;tick(dt)}}
   let [a,b]=set('lancero',2.8,0);run(1);out.lanzaPega=a.hp<120
   ;[a,b]=set('lancero',2.8,0);run(1,()=>{a.z=b.wind>0&&b.wind<.4?1.4:a.z});out.lanzaSeEsquiva=a.hp===120
   ;[a,b]=set('legionario',1.8,0);connect(a,0,1.89);connect(a,1,1.89);out.escudoFrenaPunos=b.hp===72&&b.shielded
   connect(a,2,2.32);out.patadaRompe=!b.shielded&&b.hp<72
   const left=b.hp;b.stun=0;b.dir=-1;connect(a,0,3);out.sinEscudoRecibe=b.hp<left
   ;[a,b]=set('legionario',1.8,0);b.dir=1;connect(a,0,1.89);out.porLaEspaldaRecibe=b.hp<72
   ;[a,b]=set('alabardero',1.8,0);run(1.1);out.barridoPega=a.hp<120
   ;[a,b]=set('alabardero',1.8,0);let jumped=false;run(1.1,()=>{if(b.wind>0&&b.wind<.3&&!jumped){jumped=true;a.vy=8.9}});out.barridoSeSalta=jumped&&a.hp===120
   ;[a,b]=set('inspector',5,0);run(2);out.multaPega=a.hp===112
   ;[a,b]=set('inspector',5,0);b.cd=9;shots.push({x:1.2,z:0,dir:-1,t:0});connect(a,0,1.89);run(.5);out.multaSeRompe=a.hp===120&&!shots.length
   ;[a,b]=set('inspector',2,0);b.cd=9;run(.8);out.inspectorRetrocede=b.x>2.6
   ;[a,b]=set('eco',5,0);b.blink=0;run(.7);out.ecoPorLaEspalda=b.x<a.x&&b.wind>0
   run(.8);out.ecoPega=a.hp<120
   enterEgypt(oliveIndex);const w1=foes.filter(e=>e.troop).length;for(const f of foes)scene.remove(f.root);foes=[];reinforce()
   out.unoYDespuesDos=w1===1&&foes.filter(e=>e.troop).length===2
   for(let z=oliveIndex;z<=finalZone;z++){enterEgypt(z);foes=[];reinforce();if(foes.some(e=>e.troop&&(e.captain||e.leader||e.antiochus)))out.jefeConTropa=false}
   // Sello en cooperativo: los dos pulsan a la vez y igual se levanta.
   n=2;clear();start();enterEgypt(windowIndex);foes=[];startSeal();const j=seal.jars[0]
   for(const h of heroes){h.x=j.x;h.z=j.z}
   for(let k=0;k<2;k++)for(const h of heroes)useSeal(h)
   out.selloDeADos=j.held===0
   return out
  }`
  const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
  const html=read('Leon.html').replace(read('game.js'),()=>js.replace(/<\/script/g,'<\\/script'))
  await p.route('https://demo.test/**',r=>r.fulfill({body:html,contentType:'text/html'}))
  await p.goto('https://demo.test/#judea')
  await p.waitForFunction(()=>window.troopTest&&[...document.images].every(i=>i.naturalWidth))
  await p.keyboard.press('Enter')
  const out=await p.evaluate(()=>troopTest());console.log(out)
  assert.deepEqual(errors,[]);assert(Object.values(out).every(Boolean),'hay comprobaciones en false')
  console.log('OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
