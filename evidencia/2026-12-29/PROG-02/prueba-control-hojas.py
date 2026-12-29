# PROG-02 · Prueba del control de hojas: una hoja válida pasa y una defectuosa falla con cada error.
# Uso: python3 evidencia/2026-12-29/PROG-02/prueba-control-hojas.py
import sys,pathlib,tempfile
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[3]))
from PIL import Image,ImageDraw
from control_hojas import revisar

fallas=0
def check(ok,msg):
    global fallas
    print(('ok   ' if ok else 'FALLA')+'\t'+msg);fallas+=0 if ok else 1

def figura(d,x,y,pie):
    # Un muñeco de 60 × 160 con los pies en y+pie.
    d.rectangle([x-30,y+pie-160,x+30,y+pie],fill=(80,40,20,255))

tmp=pathlib.Path(tempfile.mkdtemp())
# Hoja válida: dos celdas de 200 × 200 con el pie justo en el ancla.
ok=Image.new('RGBA',(400,200),(0,0,0,0));d=ImageDraw.Draw(ok)
figura(d,100,190,0);figura(d,300,190,-2)
ok.save(tmp/'valida.png')
valida={'hojas':[{'archivo':str(tmp/'valida.png'),'celdas':[{'accion':'caminar','caja':[0,0,200,200,100,190]},{'accion':'caminar','caja':[200,0,200,200,300,190]}]}]}
errores=revisar(valida)
check(not errores,'la hoja válida pasa '+'; '.join(errores))

# Hoja defectuosa: celda vacía, arma recortada, fondo pintado, pie flotando y deriva.
mala=Image.new('RGBA',(1000,200),(0,0,0,0));d=ImageDraw.Draw(mala)
# celda 1: arma que sale por el borde derecho
figura(d,300,190,0);d.rectangle([300,60,399,70],fill=(200,200,200,255))
# celda 2: fondo pintado
d.rectangle([400,0,599,199],fill=(255,240,200,255));figura(d,500,190,0)
# celda 3: pie a 12 px por encima del ancla (flota)
figura(d,700,190,-12)
# celda 4: misma acción que la 3, con el pie bien: deriva de 12 px
figura(d,900,190,0)
mala.save(tmp/'mala.png')
defectuosa={'hojas':[{'archivo':str(tmp/'mala.png'),'celdas':[
 {'accion':'vacia','caja':[0,0,200,200,100,190]},
 {'accion':'arma','caja':[200,0,200,200,300,190]},
 {'accion':'fondo','caja':[400,0,200,200,500,190]},
 {'accion':'salto','caja':[600,0,200,200,700,190]},
 {'accion':'salto','caja':[800,0,200,200,900,190]}]}]}
errores=revisar(defectuosa);texto='\n'.join(errores)
check('celda 0 (vacia): vacía' in texto,'detecta la celda vacía')
check('celda 1 (arma): el dibujo toca el borde' in texto,'detecta el arma recortada')
check('celda 2 (fondo): las esquinas no son transparentes' in texto,'detecta el fondo pintado')
check('celda 3 (salto): el ancla queda a 12 px' in texto,'detecta el pie flotando')
check('(salto): el pie se mueve 12 px' in texto,'detecta la deriva del pie entre cuadros')

# Hoja sin canal alfa.
Image.new('RGB',(200,200),(255,255,255)).save(tmp/'rgb.png')
errores=revisar({'hojas':[{'archivo':str(tmp/'rgb.png'),'celdas':[{'caja':[0,0,200,200,100,190]}]}]})
check(any('sin transparencia' in e for e in errores),'detecta una hoja sin transparencia')

# Las hojas reales del juego pasan.
import json
real=json.loads((pathlib.Path(__file__).resolve().parents[3]/'arte'/'hojas.json').read_text())
import os;os.chdir(pathlib.Path(__file__).resolve().parents[3])
errores=revisar(real)
check(not errores,'las hojas del juego pasan '+'; '.join(errores))
print(f'{fallas} FALLAS' if fallas else 'TODO OK');sys.exit(1 if fallas else 0)
