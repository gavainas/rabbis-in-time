import subprocess
open('demo.js','w').write(open('main.js').read().replace('antialias:true','antialias:false').replace('gl.shadowMap.enabled=true','gl.shadowMap.enabled=false').split('let last=performance.now()')[0]+open('simulate.js').read()+open('weight.js').read())
subprocess.run(['node_modules/.bin/esbuild','demo.js','--bundle','--minify','--outfile=demo.min.js'],check=True)
open('demo.html','w').write(open('Rabbis.html').read().replace(open('game.js').read(),open('demo.min.js').read()))
