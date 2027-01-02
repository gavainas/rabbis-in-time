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
 @media(min-aspect-ratio:5/4) and (max-height:600px){
  body.tactil{--key:clamp(40px,5.2vw,54px)}
  body.playing.tactil canvas{bottom:0;width:min(177.77dvh,calc(100vw - 6 * var(--key) - 32px))}
  body.tactil #pad{--size:var(--key);bottom:8dvh}
  body.tactil #pad section{padding:4px;gap:3px}
  body.tactil #pad button{font:clamp(13px,1.7vw,18px) B;background:linear-gradient(#352447,#160f2a);box-shadow:inset 0 -4px #0b071b;border-radius:11px;color:#fff2cc}
  body.tactil #pad section:last-child button:nth-child(6){font-size:clamp(11px,1.35vw,15px)}
  body.tactil #pad section:first-child button{font-size:0}
  body.tactil #pad section:first-child button::after{content:'';display:block;margin:auto;width:12px;height:12px;border:solid #ffdc65;border-width:4px 4px 0 0;transform:rotate(-45deg)}
  body.tactil #pad section:first-child button:nth-child(2)::after{transform:rotate(-135deg)}
  body.tactil #pad section:first-child button:nth-child(3)::after{transform:rotate(135deg)}
  body.tactil #pad section:first-child button:nth-child(4)::after{transform:rotate(45deg)}
  body.tactil #pad button:active{background:#a22439;box-shadow:none}
 }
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
