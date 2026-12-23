// EG-05 · Mide la recuperación del combo mantenido.
// Uso: node salida.cjs <medir.html> <personaje 0|1> <adelante|nada|atras|soltar> [semilla]
// Corre 14 cuadros hacia la derecha, mantiene Z 1,2 s con la flecha según el modo y anota,
// por golpe: desplazamiento antes y después del contacto, impactos (bajadas de vida) y cambios de dirección.
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,who='0',mode='adelante',seedArg='7']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}})
const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.addInitScript(s=>{let r=s;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)},+seedArg)
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
await p.keyboard.down('ArrowRight');await p.evaluate(()=>__step(14))
if(mode!=='adelante')await p.keyboard.up('ArrowRight')
await p.keyboard.down('KeyZ')
const hits=[];let last=null,hpLast=null,idle=0,idleMove=0
for(let k=0;k<84;k++){
 if(mode==='soltar'&&k===40)await p.keyboard.up('KeyZ')
 // Atrás: la flecha contraria entra cuando el primer golpe ya está en curso.
 if(mode==='atras'&&k===2)await p.keyboard.down('ArrowLeft')
 await p.evaluate(()=>__step(1))
 const h=(await p.evaluate(()=>__h()))[0]
 const hp=(await p.evaluate(()=>__f())).map(e=>Math.max(0,e.hp))
 if(h.atk>0&&(last===null||!(last.atk>0)||h.atk>last.atk))hits.push({k,kind:h.kind,pre:0,post:0,impacts:0,flips:0,dir:h.dir})
 const c=hits.at(-1)
 if(last&&h.atk>0&&c){
  const dx=h.x-last.x
  if(h.pending)c.pre+=dx;else c.post+=dx
  if(h.dir!==c.dir){c.flips++;c.dir=h.dir}
 }
 if(last&&!(h.atk>0)&&!h.y){idle++;idleMove+=Math.abs(h.x-last.x)}
 if(hpLast&&c&&h.atk>0)for(let i=0;i<hp.length;i++)if(hp[i]<hpLast[i]){c.impacts++;(c.who=c.who||[]).push(i+'@'+k)}
 hpLast=hp;last=h
}
await p.keyboard.up('KeyZ');await p.keyboard.up('ArrowRight');await p.keyboard.up('ArrowLeft')
for(const c of hits)console.log(['golpe',c.kind,'inicio',c.k,'antes',c.pre.toFixed(3),'después',c.post.toFixed(3),'impactos',c.impacts,(c.who||[]).join(','),'giros',c.flips].join('\t'))
console.log('cuadros sin ataque en el piso',idle,'movimiento',idleMove.toFixed(3))
console.log(errs.length?errs:'sin errores');await b.close()})()
