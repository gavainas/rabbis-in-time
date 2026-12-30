// Compila main.js exponiendo héroes y guardias (para mover y leer estado en pruebas) y lo inyecta en una copia de Leon.html.
// Uso: node build.cjs <repo> <salida.html>
const path=require('path'),fs=require('fs')
const [repo,out]=process.argv.slice(2)
const esbuild=require(path.join(repo,'node_modules/esbuild'))
const extra='\nwindow.__G={get heroes(){return heroes},get foes(){return foes},get time(){return time},get next(){return nextStrike},get crown(){return crown},get mar(){return mar},get fiesta(){return fiesta},get luces(){return luces},set crown(v){crown=v},get ward(){return ward},set ward(v){ward=v},get chapter(){return chapter},get mode(){return leonMode},get score(){return score},get notice(){return notice},get recoil(){return recoil},set curse(v){curse=v},get hazard(){return hazard},enter:i=>enterEgypt(i),places,get courier(){return courier},get seal(){return seal},get gears(){return gears},get carts(){return carts},hit:(a,d,dir)=>hit(a,d,dir),get msg(){return ttl>0?msg:\'\'}}\n'
const r=esbuild.buildSync({stdin:{contents:fs.readFileSync(path.join(repo,'main.js'),'utf8')+extra,resolveDir:repo,sourcefile:'g.js'},bundle:true,minify:true,write:false})
const game=fs.readFileSync(path.join(repo,'game.js'),'utf8')
const html=fs.readFileSync(path.join(repo,'Leon.html'),'utf8')
const i=html.indexOf(game)
if(i<0)throw new Error('game.js no aparece en Leon.html: corré python3 build.py antes')
fs.writeFileSync(out,html.slice(0,i)+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script')+html.slice(i+game.length))
console.log('ok',out)
