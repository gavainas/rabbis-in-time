// EG-06 · ¿Qué golpes del combo mantenido conectan con un guardia quieto enfrente?
// Uso: node fallos.cjs <pagina.html> <personaje 0|1> [distancia inicial]
const {chromium}=require(process.env.PW||'/opt/node-tools/node_modules/playwright')
const [file,who='0',gap='1.7']=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}})
await p.addInitScript(()=>{let r=7;Math.random=()=>((r=(r*1103515245+12345)%2147483648)/2147483648)})
await p.addInitScript(()=>{let now=0,cbs=[];performance.now=()=>now;window.requestAnimationFrame=f=>{cbs.push(f);return 1}
 window.__step=n=>{for(let i=0;i<n;i++){now+=1000/60;const c=cbs;cbs=[];c.forEach(f=>f(now))}}})
await p.goto('file://'+file);await p.waitForTimeout(1500);await p.evaluate(()=>__step(5))
if(who==='1'){await p.keyboard.press('ArrowRight');await p.evaluate(()=>__step(2))}
await p.keyboard.press('Enter');await p.evaluate(()=>__step(150))
await p.evaluate(gap=>{const G=__G,h=G.heroes[0];h.x=-1;h.z=0;h.hp=120;h.inv=99
 const g=G.foes.find(e=>e.hp>0&&!e.role);G.foes.forEach(e=>{if(e!==g){e.x=40;e.hp=0;e.dead=.001}})
 window.__T=g;g.x=h.x+gap;g.z=0;g.cd=9;g.hp=999;g.total=999;g.flank=false;g.evade=false},+gap)
await p.keyboard.down('KeyZ')
let prev=null,att=[]
for(let k=0;k<150;k++){
 await p.evaluate(()=>{window.__T.cd=9});await p.evaluate(()=>__step(1))
 const s=await p.evaluate(()=>{const h=__G.heroes[0],g=window.__T;return {atk:h.atk,len:h.len,kind:h.kind,pend:!!h.pending,dx:g.x-h.x,hp:g.hp,stun:g.stun}})
 if(s.atk>0&&(!prev||!(prev.atk>0)||s.atk>prev.atk))att.push({k,kind:s.kind,dx0:s.dx,hit:false})
 const a=att.at(-1)
 if(a&&prev&&prev.pend&&!s.pend){a.dxc=s.dx;a.hit=s.hp<prev.hp}
 prev=s
}
await p.keyboard.up('KeyZ')
for(const a of att)console.log(['ataque cuadro',a.k,'tipo',a.kind,'distancia al empezar',a.dx0.toFixed(2),'al contacto',a.dxc?.toFixed(2),a.hit?'CONECTA':'falla'].join('\t'))
await b.close()})()
