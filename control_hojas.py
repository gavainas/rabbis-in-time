# PROG-02 · Control de hojas de sprites. Lo corre build.py antes de armar Leon.html.
# Revisa cada celda declarada en arte/hojas.json:
#  - vacía: la celda no tiene ningún píxel con alfa > ALFA;
#  - recorte: el dibujo toca el borde de su celda (un arma o un pie cortado), con margen menor a MARGEN;
#  - transparencia: la hoja no es RGBA o las esquinas de la celda no son transparentes (fondo pintado);
#  - pie: el ancla queda a más de PIE px del borde inferior del dibujo (flota o se hunde);
#  - deriva: dentro de una misma acción, el borde inferior del dibujo se mueve más de DERIVA px respecto del ancla.
# Uso: python3 control_hojas.py [arte/hojas.json]   (sale con código 1 si hay errores)
import json,sys,pathlib
from PIL import Image

ALFA=16      # alfa mínima para contar un píxel como dibujo
MARGEN=1     # píxeles libres que tiene que haber entre el dibujo y el borde de la celda
PIE=4        # distancia máxima entre el ancla y el borde inferior del dibujo
DERIVA=6     # diferencia máxima de esa distancia entre cuadros de una misma acción

def revisar(spec,base='.'):
    errores=[]
    for hoja in spec['hojas']:
        ruta=pathlib.Path(base,hoja['archivo'])
        im=Image.open(ruta)
        if im.mode!='RGBA':
            errores.append(f'{ruta}: sin transparencia (modo {im.mode})');continue
        a=im.getchannel('A')
        pies={}
        for n,celda in enumerate(hoja['celdas']):
            x,y,w,h,cx,cy=celda['caja']
            nombre=f"{ruta.name} celda {n} ({celda.get('accion','?')})"
            recorte=a.crop((x,y,x+w,y+h))
            caja=recorte.point(lambda v:255 if v>ALFA else 0).getbbox()
            if not caja:
                errores.append(f'{nombre}: vacía');continue
            l,t,r,b=caja
            if l<MARGEN or t<MARGEN or r>w-MARGEN or b>h-MARGEN:
                errores.append(f'{nombre}: el dibujo toca el borde de la celda (izq {l}, arriba {t}, der {w-r}, abajo {h-b})')
            esquinas=[recorte.getpixel(p) for p in ((0,0),(w-1,0),(0,h-1),(w-1,h-1))]
            if max(esquinas)>ALFA:
                errores.append(f'{nombre}: las esquinas no son transparentes (fondo pintado)')
            pie=cy-(y+b-1)  # 0: el ancla está en la última fila con dibujo
            if abs(pie)>PIE:
                errores.append(f'{nombre}: el ancla queda a {pie} px del pie (tolerancia {PIE})')
            pies.setdefault(celda.get('accion'),[]).append(pie)
        for accion,lista in pies.items():
            if accion and len(lista)>1 and max(lista)-min(lista)>DERIVA:
                errores.append(f'{ruta.name} ({accion}): el pie se mueve {max(lista)-min(lista)} px entre cuadros (tolerancia {DERIVA})')
    return errores

if __name__=='__main__':
    archivo=sys.argv[1] if len(sys.argv)>1 else 'arte/hojas.json'
    spec=json.loads(pathlib.Path(archivo).read_text())
    errores=revisar(spec)  # las rutas de hojas.json son relativas a la raíz del repo
    if errores:
        print('Control de hojas: '+str(len(errores))+' errores');print('\n'.join(' - '+e for e in errores));sys.exit(1)
    print(f"Control de hojas: {sum(len(h['celdas']) for h in spec['hojas'])} celdas OK")
