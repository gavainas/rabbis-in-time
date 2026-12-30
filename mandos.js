// toolCount: cuántas herramientas tiene J1 (vale también un booleano, como antes).
export function mandos(ui,input,held,keys,getMode,hasGrip,toolCount=()=>1){
 const css=document.createElement('style')
 css.textContent=`
 body{touch-action:none;user-select:none;-webkit-user-select:none;margin:0}
 canvas{cursor:pointer}
 #pad{display:flex;position:fixed;bottom:0;width:100%;justify-content:space-between;align-items:end;pointer-events:none}
 #pad section{display:grid;grid-template-columns:repeat(3,var(--size));gap:3px;pointer-events:auto;padding:6px}
 #pad{--size:clamp(40px,min(9vw,14dvh),64px)}
 #pad button{touch-action:none;cursor:pointer;background:#15112be6;color:#ffdb69;border:1px solid #f5ad40;border-radius:14px;height:var(--size);font:bold calc(var(--size)*.25) sans-serif;padding:0}
 #pad button:active{background:#974129}
 #pad section:first-child button{font-size:22px}
 #pad section:first-child button:first-child{grid-column:2}
 #pad section:first-child button:nth-child(2){grid-column:1}
 @media(min-height:601px) and (min-aspect-ratio:5/4){canvas{top:0;bottom:auto;width:min(100vw,calc(177.77dvh - 196px))}#pad{--size:49px}}
 @media(max-aspect-ratio: 5/4){canvas{bottom:auto;top:8vh}#pad{bottom:4vh}}
 @media(min-aspect-ratio:5/4) and (max-height:600px){canvas{top:0;bottom:auto;width:min(100vw,151dvh)}}
 body:not(.playing) #pad{display:none} body:not(.playing) canvas{top:0;bottom:0;width:min(100vw,177.77dvh)}
 @media(any-pointer:fine) and (hover:hover){body.playing:not(.tactil) #pad{display:none} body.playing:not(.tactil) canvas{top:0;bottom:0;width:min(100vw,177.77dvh)}}
 `
 document.head.append(css)
 if(navigator.maxTouchPoints)document.body.classList.add("tactil")
 const pad=document.createElement('div');pad.id='pad'
 document.body.append(pad)
 const [l,r,u,d,z,x,g,v]=keys
 for(const group of [[['▲',u],['◀',l],['▼',d],['▶',r]],[['Saltar',x],['Agarrar',g],['Pausa','Escape'],['Golpe',z],['Poder',v],['Reiniciar','KeyR'],['Objeto','KeyB'],['Cambiar','KeyN']]]){
  const section=document.createElement('section');pad.append(section)
  for(const [label,key] of group){
   const btn=document.createElement('button')
   btn.textContent=label;section.append(btn)
   // HERR-01: «Objeto» aparece recién cuando el jugador tiene una herramienta.
   // HERR-06: «Cambiar» (la N del teclado), recién cuando tiene dos o más.
   if(key==='KeyB'||key==='KeyN'){
    const refresh=()=>{const show=Number(toolCount())>(key==='KeyN'?1:0);if(btn.hidden===show)btn.hidden=!show;requestAnimationFrame(refresh)}
    refresh()
   }
   if(key===g){
    const refresh=()=>{
     const text=hasGrip()?'Lanzar':'Agarrar'
     if(btn.textContent!==text)btn.textContent=text
     requestAnimationFrame(refresh)
    }
    refresh()
   }
   btn.onpointerdown=e=>{
    e.preventDefault();btn.setPointerCapture(e.pointerId)
    input(key)
   }
   btn.onlostpointercapture=()=>held.delete(key)
   btn.oncontextmenu=e=>e.preventDefault()
  }
 }
 ui.onclick=()=>{if(getMode()!=='live')input('Enter')}
}
