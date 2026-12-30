# ART-05 · Mide las hojas de sprites que usa Leon.html: caja con contenido (alfa > 16) de cada celda,
# ancla de pies declarada en el código, distancia del ancla al borde inferior del dibujo y tamaño en pantalla.
# Uso: python3 evidencia/2026-12-29/ART-05/medir-hojas.py
from PIL import Image
import json,sys

# Celdas [x, y, ancho, alto, ancla x, ancla y] copiadas de borem2d.js y egipto.js, con la escala del dibujo.
SHEETS={
 'golpe.png (Bórem, borem2d.js guard)':(.55,[[0,0,626,409,312,395],[627,0,627,409,938,395],[0,418,626,404,312,814],[627,418,627,404,938,814],[0,836,626,418,312,1233],[627,836,627,418,938,1233]]),
 'shlomi.png (Shlomi, egipto.js frames)':(.525,[[0,0,650,419,318,412],[660,0,594,419,963,411],[0,420,650,415,285,816],[660,420,594,415,903,830],[0,836,650,418,337,1244],[660,836,594,418,939,1249]]),
 'guardia.png (guardia, borem2d.js patrol)':(.44,[[0,0,510,508,260,494],[512,0,512,508,752,494],[0,525,510,483,262,977],[512,525,512,483,778,977],[0,1024,510,512,253,1510],[512,1024,512,512,758,1515]]),
}
out={}
for name,(scale,cells) in SHEETS.items():
 im=Image.open('arte/'+name.split(' ')[0]).convert('RGBA');a=im.getchannel('A')
 rows=[]
 for i,(x,y,w,h,cx,cy) in enumerate(cells):
  box=a.crop((x,y,x+w,y+h)).point(lambda v:255 if v>16 else 0).getbbox()
  if not box:rows.append({'celda':i,'vacia':True});continue
  l,t,r,b=box
  rows.append({'celda':i,'contenido':[x+l,y+t,x+r,y+b],'alto':b-t,'ancho':r-l,
   'ancla':[cx,cy],'ancla_menos_pie':cy-(y+b-1),'ancla_x_en_caja':round((cx-(x+l))/(r-l),2),
   'alto_pantalla':round((b-t)*scale),'ancho_pantalla':round((r-l)*scale),
   'corta_borde':l==0 or t==0 or r==w or b==h})
 out[name]={'tamano':im.size,'escala':scale,'celdas':rows}
json.dump(out,sys.stdout,ensure_ascii=False,indent=1)
