// FI-03 a FI-06: Lag BaOmer, Shabat, Sucot y Simjat Torá en las peleas de sus jefes.
// Reglas y peleas completas con el jugador simulado de prueba-shushan.cjs, reloj y azar controlados.
// Uso, después de python3 build.py: node prueba-fiestas.cjs [semillas]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8'),semillas=+process.argv[2]||5
;(async()=>{
 const test=read('prueba-shushan.cjs'),bot=test.slice(test.indexOf('  fight:()=>{'),test.indexOf('  lose:'))
 const code=read('main.js').replace('function leonFrame(d){','function leonFrame(d,sim=false){').replace(' const {nile,foreground,fighter',' if(sim)return; const {nile,foreground,fighter')
  .replace("hit),cartel=(s,t=1.6)=>{notice=s;cue=time+t}","hit),cartel=(s,t=1.6)=>{notice=s;cue=time+t};if(que)(window.L??=[]).push(que)")+`
 const bot={${bot}}
 const paso=k=>{while(k--)leonFrame(1/60,true)}
 const entrar=(z,who='borem',solo=false)=>{
  window.L=[];held.clear();press.clear();n=who==='coop'?2:1;choices[0]=who==='shlomi'?1:0;if(n===2)choices[1]=1
  leonMode='live';clear();start();practice=solo;bossRun=solo;enterEgypt(z);leonMode='live'
  for(const f of foes){f.hp=0;f.dead=.001};paso(10)
 }
 // Deja al jefe solo, en el acto pedido y quieto.
 const jefe=acto=>{const b=foes.find(f=>f.leader);for(const f of foes)if(f!==b){f.hp=0;f.dead=.001};b.act=acto;b.pause=0;b.hp=b.total-acto*b.actHp;b.mark=b.clk=b.stamp=b.wave=null;b.tired=0;b.rest=99;b.cd=99;b.y=0;for(const h of heroes){h.inv=99;h.hp=120};paso(4);return b}
 window.pelea=(z,who,seed)=>{
  window.q=seed*7919+13;entrar(z,who)
  const t=time;bot.fight();const s=time-t,gano=leonMode!=='lost'&&!foes.some(f=>f.hp>0)
  let salio=z===21
  if(gano&&z!==21){heroes[0].x=4;held.add(controls[heroes[0].id][1]);for(let i=0;i<600&&!travel;i++)leonFrame(1/60,true);salio=travel>0;held.clear()}
  return {gano,s,salio,log:L.slice()}
 }
 window.casos=()=>{
  const o={},h=()=>heroes[0]
  // Lag BaOmer.
  entrar(12);let b=jefe(0);const C=()=>{h().x=0;h().z=-2.5;h().cd=0;press.add(controls[h().id][6]);paso(2)}
  o.nombre=notice.includes('TURNO RUFO');C();o.acto1SinFogata=fiesta.prendida==null
  b=jefe(1);h().x=5;h().cd=0;press.add(controls[h().id][6]);paso(12);o.lejosNoPrende=fiesta.prendida==null
  b.x=1;C();o.prende=fiesta.prendida!=null&&!h().grip;const vida=h().hp;h().inv=0;b.x=1;paso(100)
  o.mareado=b.tired>0;o.jugadorSano=h().hp===vida;paso(120);C();o.unaPorActo=fiesta.prendida==null
  b=jefe(2);C();o.otraVezActo3=fiesta.prendida!=null;for(let i=0;i<170;i++){b.x=6;paso(1)};o.afueraNoMarea=!L.slice(-1).includes('mareado')&&!(b.tired>0)
  // Shabat.
  entrar(15);b=jefe(0);paso(60);const sol=fiesta.meta;b.act=1;paso(2);b=jefe(2);b.rest=0;b.turn=1;b.spring=4;h().inv=99;paso(5)
  o.adelanta=L.includes('adelanta');for(let i=0;i<40;i++){fiesta.meta+=.05;paso(1)};o.solVisible=fiesta.meta<.95&&leonMode==='live'
  fiesta.meta=.84;h().inv=999;b.rest=99;b.clk=null;paso(60*30);o.sinDerrota=leonMode==='live'&&fiesta.meta<=.84&&foes.includes(b)
  b.pause=0;b.hp=5;b.clk=b.mark=null;b.y=0;hit(b,99,1);paso(60);o.todaviaNo=!fiesta.listo;paso(190);o.velas=fiesta.velas===2&&fiesta.listo&&L.includes('shabat')
  // Sucot.
  entrar(18);b=jefe(2);paso(60);o.noSube=fiesta.sello===1&&!fiesta.pase;b.hp=5;b.memory='';hit(b,99,1);paso(60);o.pase=!!fiesta.pase&&!travel
  held.add(controls[0][0]);paso(170);o.subeSolo=travel>0&&fiesta.sube===1;held.clear();paso(120);o.sigue=chapter===19&&fiesta===null
  // Simjat Torá.
  entrar(21);b=jefe(1);o.sinRonda=!L.includes('ronda');b=jefe(2);paso(20);o.ronda=L.includes('ronda')
  const empuja=()=>{b.x=4.7;b.z=0;b.inv=0;hit(b,20,1,1);paso(14)}
  empuja();o.devuelve=L.includes('devuelve')&&b.x<4.7&&b.tired>1.5
  const k=L.length;empuja();o.descansa=L.length===k;paso(330);b.tired=0;empuja();o.vuelve=L.length>k
  // Práctica: la escena final se ve y después vuelve al selector.
  for(const z of [12,15,18]){entrar(z,'borem',true);b=jefe(2);b.memory='';b.hp=5;hit(b,99,1);paso(30);const antes=leonMode;paso(260);o['practica'+z]=antes==='live'&&leonMode==='finished'}
  practice=bossRun=false;return o
 }`
 const js=require('esbuild').buildSync({stdin:{contents:code,resolveDir:process.cwd()},bundle:true,minify:true,write:false}).outputFiles[0].text
 const html=read('Leon.html').replace(read('game.js').replace(/<\/script/g,'<\\/script'),()=>js.replace(/<\/script/g,'<\\/script'))
 const browser=await chromium.launch({executablePath:require('./navegador.cjs')})
 try{
  let mal=0
  const abrir=async()=>{
   const p=await browser.newPage();p.errores=[];p.on('pageerror',e=>p.errores.push(e.message))
   await p.evaluate(()=>{window.requestAnimationFrame=()=>1;window.q=1;Math.random=()=>((q=(q*1103515245+12345)%2147483648)/2147483648)})
   await p.setContent(html);await p.waitForFunction(()=>window.casos&&[...document.images].every(i=>i.complete),null,{polling:100});return p
  }
  const p=await abrir(),o=await p.evaluate(()=>casos());console.log(Object.keys(o).length+' reglas',Object.entries(o).filter(([,v])=>!v).map(([k])=>'FALLA '+k).join(', ')||'bien');mal+=Object.values(o).filter(v=>!v).length
  assert.deepEqual(p.errores,[])
  await Promise.all([[12,'Turno Rufo'],[15,'Relojero'],[18,'Inspectora'],[21,'Coleccionista']].map(async([z,nombre])=>{
   const p=await abrir()
   for(const who of ['borem','shlomi','coop']){
    const r=await p.evaluate(([z,w,k])=>Array.from({length:k},(_,i)=>pelea(z,w,i+1)),[z,who,semillas]),cuenta={}
    for(const x of r)for(const q of x.log)cuenta[q]=(cuenta[q]||0)+1
    console.log(nombre.padEnd(14),who.padEnd(7),'gana '+r.filter(x=>x.gano).length+'/'+r.length,(r.reduce((s,x)=>s+x.s,0)/r.length).toFixed(0)+' s',JSON.stringify(cuenta))
    if(r.some(x=>x.gano&&!x.salio)){mal++;console.log('FALLA: no pudo salir')}
   }
   assert.deepEqual(p.errores,[])
  }))
  assert.equal(mal,0);console.log('FIESTAS OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
