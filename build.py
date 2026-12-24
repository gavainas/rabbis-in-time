import base64,glob,subprocess,pathlib
subprocess.run(['node_modules/.bin/esbuild','main.js','--bundle','--minify','--outfile=game.js'],check=True)
html='<!doctype html><html lang="es"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Rabbis in Time — Siete épocas</title><style>body{background:#100c21;margin:0;overflow:hidden}canvas{position:absolute;inset:0;margin:auto;width:min(100vw,177.777vh);height:auto}'
for name,f in zip('AB',['anton-latin-400','barlow-condensed-latin-700']):
 html+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+base64.b64encode(open(glob.glob('node_modules/@fontsource/*/files/'+f+'-normal.woff2')[0],'rb').read()).decode()+')}'
html+='</style><body><script>'+open('game.js').read().replace('</script','<\\/script')+'</script><!--'+''.join(open(f).read() for f in glob.glob('node_modules/@fontsource/*/LICENSE')+['node_modules/three/LICENSE']).replace('--','—')+'-->'
open('Rabbis.html','w').write(html)
sprites=''.join(f'<img hidden id="{name}" src="data:image/png;base64,{base64.b64encode(pathlib.Path("arte",name+".png").read_bytes()).decode()}">' for name in ('golpe','paso','guardia','nilo','remate','cruzado','pulso','rodilla','orilla','vuelo','shlomi','rey','mercado','palacio','mar','agil','carrera','reaccion'))
for zone in range(4,22):
    data=pathlib.Path('arte','fondos',f'fondo{zone}.webp').read_bytes()
    sprites+=f'<img hidden id="fondo{zone}" src="data:image/webp;base64,{base64.b64encode(data).decode()}">'
open('Leon.html','w').write(html.replace('<body>','<body data-leon>'+sprites,1).replace('Siete épocas','León de Judá',1))
