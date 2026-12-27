// Mide la dificultad de cada jefe con un jugador simulado sencillo: porcentaje de victorias, segundos y vida que queda.
// Reloj y azar controlados: con los mismos argumentos da siempre lo mismo.
// VIDA=60 mide cómo sale quien llega golpeado.
// Uso, después de python3 build.py: node medir-jefes.cjs [peleas por caso]
const {chromium}=require('playwright'),fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const runs=+process.argv[2]||20
;(async()=>{
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  const test=read('prueba-shushan.cjs'),from=test.indexOf('  fight:()=>{'),to=test.indexOf('  lose:')
  const code=read('main.js').replace('function leonFrame(d){','function leonFrame(d,sim=false){').replace(' const {nile,foreground,fighter',' if(sim)return; const {nile,foreground,fighter').replace('function hit(a,d,dir,force=.33,kind,actor){',`$&if(a.i<4&&!(a.inv>0||a.hp<=0)){const k=d===12&&force===.7?'lanza':d===8&&force===.4?'multa':d>=12?'especial '+d:'golpe '+d;dealt[k]=(dealt[k]||0)+Math.min(d,a.hp)}`)+`
  let dealt={}
  const bot={${test.slice(from,to)}}
  window.trial=(zone,who,seed,mode)=>{
   window.q=seed*7919+13
   n=who==='coop'?2:1;choices[0]=who==='shlomi'?1:0;if(n===2)choices[1]=1
   leonMode='live';clear();start();opening=0;enterEgypt(zone);leonMode='live'
   while(horde<wavesHere()){for(const f of foes)scene.remove(f.root);foes=[];reinforce()}
   for(const a of heroes)a.hp=${+process.env.VIDA||0}||120
   // Cada pelea arranca desde lugares algo distintos.
   for(const a of [...heroes,...foes]){a.x+=Math.random()*2-1;a.z=Math.max(-3,Math.min(3,a.z+Math.random()*1.6-.8))}
   dealt={};const t=time,b=foes.find(f=>f.leader||f.antiochus||f.haman)
   bot.fight()
   return {dealt,win:leonMode!=='lost'&&!foes.length,stuck:leonMode!=='lost'&&!!foes.length,s:time-t,hp:heroes.reduce((s,a)=>s+Math.max(0,a.hp),0)/heroes.length,boss:!!b,left:b?Math.max(0,b.hp/b.total):0}
  }`
  const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
  const html=read('Leon.html').replace(read('game.js'),()=>js.replace(/<\/script/g,'<\\/script'))
  const zones=[[6,'Hamán'],[9,'Antíoco'],[12,'Prefecto'],[15,'Relojero'],[18,'Inspectora'],[21,'Coleccionista']]
  await Promise.all([0,1,2].map(async w=>{
   const p=await browser.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>1})
   await p.evaluate(()=>{window.requestAnimationFrame=()=>1;window.q=1;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)})
   await p.setContent(html);await p.waitForFunction(()=>window.trial&&[...document.images].every(i=>i.complete),null,{polling:100})
   for(const [z,name] of zones.filter((_,i)=>i%3===w))for(const who of ['borem','shlomi','coop']){
    const r=await p.evaluate(([z,who,runs])=>Array.from({length:runs},(_,i)=>trial(z,who,i+1)),[z,who,runs])
    const avg=k=>r.reduce((s,o)=>s+o[k],0)/r.length
    const from={};for(const o of r)for(const k in o.dealt)from[k]=(from[k]||0)+o.dealt[k]/r.length/(who==='coop'?2:1)
    console.log([name.padEnd(14),who.padEnd(7),'gana '+Math.round(100*avg('win'))+'%',avg('s').toFixed(0)+' s','vida '+avg('hp').toFixed(0),'daño '+Object.entries(from).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v.toFixed(0)).join(', '),r.some(o=>o.stuck)?'SIN TERMINAR '+r.filter(o=>o.stuck).length:''].join('\t'))
   }
  }))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
