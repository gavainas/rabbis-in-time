# Hoja de contacto: cuadros elegidos de una carpeta, recortados alrededor del héroe.
# Uso: python3 hoja.py salida.jpg desplazamiento carpeta "Etiqueta" i1 i2 ... [-- carpeta2 "Etiqueta 2" i1 i2 ...]
# desplazamiento: cuadros entre el inicio del registro y la primera captura (para rotular).
import sys, glob
from PIL import Image, ImageDraw, ImageFont
out, off = sys.argv[1], int(sys.argv[2])
groups, cur = [], []
for a in sys.argv[3:]:
    if a == '--':
        groups.append(cur); cur = []
    else:
        cur.append(a)
groups.append(cur)
f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 15)
crop = (80, 230, 400, 500)
cw, ch = 224, 189
cols = max(len(g) - 2 for g in groups)
W = Image.new('RGB', (110 + cw * cols, 24 + (ch + 22) * len(groups)), (20, 15, 40))
dr = ImageDraw.Draw(W)
for r, g in enumerate(groups):
    d, label, idx = g[0], g[1], [int(i) for i in g[2:]]
    files = sorted(glob.glob(d + '/*.png'))
    y0 = 4 + r * (ch + 22)
    dr.multiline_text((8, y0 + 20 + ch // 2 - 18), label.replace('|', '\n'), fill=(255, 219, 105), font=f)
    for k, i in enumerate(idx):
        dr.text((110 + k * cw + cw // 2, y0), 'cuadro %d' % (i + off), fill='white', font=f, anchor='ma')
        W.paste(Image.open(files[i]).crop(crop).resize((cw, ch)), (110 + k * cw, y0 + 20))
W.save(out, quality=80)
