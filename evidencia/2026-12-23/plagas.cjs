// EG-08 · Captura de las tres plagas con los dos jugadores dentro de la zona de peligro.
// Uso: node plagas.cjs <pagina.html> <carpeta>
// Para cada plaga (corona 3 granizo, 2 langostas, 1 oscuridad) coloca a Bórem y Shlomi
// superpuestos en la zona y captura al aparecer el aviso, a mitad y justo antes del daño.
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,out]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch()
for(const crown of [3,2,1]){
 const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1})
 const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
 await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
  window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
 await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
 await p.keyboard.press('Digit2');await p.evaluate(()=>__step(30))
 await p.evaluate(()=>{__G.enter(2)});await p.evaluate(()=>__step(10))
 await p.evaluate(c=>{const G=__G;G.crown=c;G.ward=0;G.curse=.02
  G.foes.forEach(e=>{e.x=e.x>0?9:-9;e.cd=99})
  G.heroes.forEach((a,j)=>{a.x=-.6+j*.35;a.z=.3;a.hp=120;a.inv=99})},crown)
 let shot=0,seen=false
 for(let k=0;k<120;k++){
  await p.evaluate(()=>{__G.heroes.forEach((a,j)=>{a.x=-.6+j*.35;a.z=.3});__G.foes.forEach(e=>{e.cd=99})})
  await p.evaluate(()=>__step(1))
  const h=await p.evaluate(()=>__G.hazard&&{t:__G.hazard.t,x:__G.hazard.x,z:__G.hazard.z,v:__G.hazard.vertical})
  if(h){
   if(!seen){seen=true;console.log('corona',crown,'zona',JSON.stringify(h))}
   if([1.26,.7,.12].some(t=>Math.abs(h.t-t)<1/120))await p.screenshot({path:`${out}/c${crown}-${shot++}.png`})
  }else if(seen)break
 }
 if(errs.length)console.log(errs)
 await p.close()
}
await b.close()})()
