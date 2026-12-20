// Compila main.js + un acceso de solo lectura a los héroes y lo inyecta en una copia de Leon.html.
// Uso: node medir-build.cjs <repo> <salida.html>
const path=require('path'),fs=require('fs')
const [repo,out]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra='\nwindow.__h=()=>heroes.map(a=>({x:a.x,z:a.z,y:a.y,atk:a.atk,len:a.len,kind:a.kind,pending:!!a.pending,dir:a.dir}))\nwindow.__f=()=>foes.map(e=>({x:e.x,z:e.z,hp:e.hp}))\n'
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'medir.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8')
const html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8')
const i=html.indexOf(game)
if(i<0)throw new Error('game.js no aparece en Leon.html: corré python3 build.py antes')
fs.writeFileSync(out,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
console.log('ok',out)
