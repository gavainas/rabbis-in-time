// Modo «Solo jefes» (tecla 6 en el selector): encadena los siete jefes y saltea las
// zonas de paso y la primera oleada. La prueba gana cada pelea de golpe y camina a la
// salida para comprobar el orden de las zonas.
// Uso: node solo-jefes.cjs <pagina con __G y __G.hit> [carpeta de capturas]
const {chromium}=require('/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
let fails=0
const check=(ok,msg)=>{console.log((ok?'ok   ':'FALLA')+'\t'+msg);if(!ok)fails++}
;(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=4;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Digit6');await p.evaluate(()=>__step(3))
 if(out)await p.screenshot({path:`${out}/selector.png`})
 await p.keyboard.press('Enter');await p.evaluate(()=>__step(20))
 const seen=[]
 let firstWaveSkipped=true
 for(let zone=0;zone<9;zone++){
  const ch=await p.evaluate(()=>__G.chapter);if(seen.at(-1)!==ch)seen.push(ch)
  // El jefe tiene que aparecer enseguida (sin la oleada de paso).
  // FI-07: el Mar Rojo es una pelea propia, sin oleadas.
  if(ch!==2&&ch!==3){
   const ok=await p.evaluate(()=>{for(let i=0;i<240;i++){__G.heroes.forEach(h=>{h.hp=120;h.inv=99});if(__G.foes.some(e=>(e.leader||e.antiochus||e.haman)&&e.hp>0))return true;__step(1)}return false})
   if(!ok)firstWaveSkipped=false
  }
  // Ganar la zona: el faraón se queda sin coronas; el resto, todos al piso.
  const done=await p.evaluate(()=>{
   const start=__G.chapter
   let empty=0
   for(let i=0;i<6000;i++){
    if(__G.mode==='finished'||__G.chapter!==start)return true
    __G.heroes.forEach(h=>{h.hp=120;h.inv=99})
    if(start===2)__G.crown=0
    if(start===3&&__G.mar&&__G.mar.fase!=='orilla'){__G.mar.fase='orilla';__G.mar.apertura=1}
    // FI-02 a FI-06: con el jefe vencido, las luces y la fiesta de la época se dan por terminadas.
    if(!__G.foes.some(e=>e.hp>0)){if(__G.luces)__G.luces.fase='listo';if(__G.fiesta){__G.fiesta.fin=Math.max(__G.fiesta.fin||0,99);__G.fiesta.listo=true}}
    for(const e of __G.foes){if(e.hp<=0)continue
     if(e.actHp||e.leader||e.antiochus){e.pause=0;e.tired=0;e.mark=null;e.clk=null;e.charge=null;e.stamp=null;e.inv=0;e.y=0;__G.hit(e,9999,e.dir)}
     else{e.hp=0;e.dead=.001}}
    __step(1)
    // Zona despejada un par de segundos: listo para caminar a la salida.
    if(!__G.foes.length){if(++empty>150)return true}else empty=0
   }
   return false})
  if(!done)break
  // Caminar a la salida.
  await p.keyboard.down('ArrowRight')
  await p.evaluate(()=>{const s=__G.chapter;for(let i=0;i<900&&__G.chapter===s&&__G.mode!=='finished';i++)__step(1)})
  await p.keyboard.up('ArrowRight')
  if(await p.evaluate(()=>__G.mode==='finished'))break
 }
 const ch=await p.evaluate(()=>__G.chapter);if(seen.at(-1)!==ch)seen.push(ch)
 check(JSON.stringify(seen)==='[2,3,6,9,12,15,18,21]',`recorre solo las zonas de jefe: ${seen.join(', ')}`)
 check(firstWaveSkipped,'en cada zona el jefe llega sin la oleada de paso')
 check(await p.evaluate(()=>__G.mode)==='finished','termina con el Coleccionista')
 check(!errs.length,'sin errores '+errs.join(' '))
 await b.close();console.log(fails?fails+' FALLAS':'TODO OK');process.exitCode=fails?1:0})()
