import base64,glob,hashlib,json,subprocess,pathlib
# PROG-02: las hojas de sprites declaradas en arte/hojas.json tienen que pasar el control antes de armar el juego.
subprocess.run(['python3','control_hojas.py'],check=True)
subprocess.run(['node_modules/.bin/esbuild','main.js','--bundle','--minify','--outfile=game.js'],check=True)
html='<!doctype html><html lang="es"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Rabbis in Time — Siete épocas</title><style>body{background:#100c21;margin:0;overflow:hidden}canvas{position:absolute;inset:0;margin:auto;width:min(100vw,177.777vh);height:auto}'
for name,f in zip('AB',['anton-latin-400','barlow-condensed-latin-700']):
 html+='@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+base64.b64encode(open(glob.glob('node_modules/@fontsource/*/files/'+f+'-normal.woff2')[0],'rb').read()).decode()+')}'
html+='</style><body><script>'+open('game.js').read().replace('</script','<\\/script')+'</script><!--'+''.join(open(f).read() for f in glob.glob('node_modules/@fontsource/*/LICENSE')+['node_modules/three/LICENSE']).replace('--','—')+'-->'
open('Rabbis.html','w').write(html)
light=json.loads(pathlib.Path('arte','web','origen.json').read_text())
def picture(name):
    # Copia liviana de aligerar.py, solo si corresponde al PNG actual; si no, el original.
    data=pathlib.Path('arte',name+'.png').read_bytes();kind='png'
    if light.get(name)==hashlib.sha256(data).hexdigest():
        data=pathlib.Path('arte','web',name+'.webp').read_bytes();kind='webp'
    else:print(f'Aviso: {name}.png cambió. Corré python3 aligerar.py para que el juego pese menos.')
    return f'<img hidden id="{name}" src="data:image/{kind};base64,{base64.b64encode(data).decode()}">'
sprites=''.join(picture(name) for name in ('golpe','paso','guardia','nilo','remate','cruzado','pulso','rodilla','orilla','vuelo','shlomi','rey','mercado','palacio','mar','agil','carrera','reaccion'))
for i in range(4):
    data=pathlib.Path('arte','viajes',f'viaje{i}.webp').read_bytes()
    sprites+=f'<img hidden id="viaje{i}" src="data:image/webp;base64,{base64.b64encode(data).decode()}">'
for name in ("duelos","garra","objetos","umbral"):
    data=pathlib.Path("arte","viajes",name+".webp").read_bytes()
    sprites+=f'<img hidden id="{name}" src="data:image/webp;base64,{base64.b64encode(data).decode()}">'
for zone in range(4,22):
    data=pathlib.Path('arte','fondos',f'fondo{zone}.webp').read_bytes()
    sprites+=f'<img hidden id="fondo{zone}" src="data:image/webp;base64,{base64.b64encode(data).decode()}">'
open('Leon.html','w').write(html.replace('<body>','<body data-leon>'+sprites,1).replace('Siete épocas','León de Judá',1))
