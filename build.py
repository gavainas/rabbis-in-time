import base64,glob,subprocess,pathlib
subprocess.run(['node_modules/.bin/esbuild','main.js','--bundle','--minify','--outfile=game.js'],check=True)
html='<!doctype html><html lang="es"><meta charset=utf-8><title>Rabbis in Time — Siete épocas</title><style>body{background:#100c21;margin:0;overflow:hidden}canvas{position:absolute;inset:0;margin:auto;width:min(100vw,177.777vh);height:auto}'
for name,f in zip('AB',['anton-latin-400','barlow-condensed-latin-700']):
 html+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+base64.b64encode(open(glob.glob('node_modules/@fontsource/*/files/'+f+'-normal.woff2')[0],'rb').read()).decode()+')}'
html+='</style><body><script>'+open('game.js').read().replace('</script','<\\/script')+'</script><!--'+''.join(open(f).read() for f in glob.glob('node_modules/@fontsource/*/LICENSE')+['node_modules/three/LICENSE']).replace('--','—')+'-->'
open('Rabbis.html','w').write(html)
