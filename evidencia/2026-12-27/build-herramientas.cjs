// Como evidencia/2026-12-25/build.cjs, pero además expone las herramientas (HERR-01).
// Uso: node build-herramientas.cjs <repo> <salida.html>
const path=require('path'),fs=require('fs')
const [repo,out]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra=`
window.__G={get heroes(){return heroes},get foes(){return foes},get chapter(){return chapter},get mode(){return leonMode},get tools(){return tools},
get loot(){return loot},get notice(){return notice},get msg(){return ttl>0?msg:''},get travel(){return travel},get corte(){return corte},get shots(){return shots},get score(){return score},get des(){return desafio},saltarDesafio(){if(desafio?.campana)desafio=null},enter:i=>enterEgypt(i),spawn:()=>{spawn(0);return foes.at(-1)}}
`
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8')
const html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8')
const i=html.indexOf(game)
if(i<0)throw new Error('game.js no aparece en Leon.html: corré python3 build.py antes')
fs.writeFileSync(out,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
console.log('ok',out)
