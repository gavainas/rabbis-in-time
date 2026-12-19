// EG-01 · Prueba táctil del selector de Leon.html (844 × 390, emulación táctil).
// Uso: python3 build.py && mkdir -p /tmp/eg01 && node evidencia/2026-12-16/EG-01-prueba-tactil.cjs $PWD/Leon.html /tmp/eg01
// Toca ayuda, separación, hueco entre tarjetas, borde y bajo botón (el selector debe seguir abierto),
// después cada botón, Enter y la tecla 2. Las capturas quedan numeradas en la carpeta de salida.
const {chromium}=require('playwright');const fs=require('fs')
const out=process.argv[3]
;(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1})
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message))
await p.goto('file://'+process.argv[2]);await p.waitForTimeout(800)
const tap=async(x,y)=>{const r=await p.evaluate(()=>{const u=[...document.querySelectorAll('canvas')].at(-1).getBoundingClientRect();return [u.left,u.top,u.width,u.height]});await p.touchscreen.tap(r[0]+x*r[2]/1280,r[1]+y*r[3]/720);await p.waitForTimeout(400)}
const shot=async n=>{await p.screenshot({path:out+'/'+n+'.jpg',quality:70})}
const reset=async()=>{await p.keyboard.press('KeyR');await p.waitForTimeout(300)}
// Pasos de QA: elegir Shlomi, tocar ayuda (935,682)
await tap(892,300);await tap(935,682);await shot('1-ayuda')
await tap(640,580);await shot('2-separacion')     // entre los dos botones
await tap(660,300);await shot('3-entre-tarjetas') // hueco entre tarjetas
await tap(1200,600);await shot('4-borde')
await tap(300,632);await shot('5-bajo-boton')
await tap(400,587);await shot('6-solo')            // botón Jugar solo
await reset();await tap(388,300);await tap(892,587);await shot('7-coop') // botón cooperativo
await reset();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(400);await shot('8-enter')
await reset();await p.keyboard.press('Digit2');await p.waitForTimeout(400);await shot('9-tecla2')
console.log(errs.length?errs:'sin errores');await b.close()})()
