# EG-06 · Caída del guardia en tres profundidades, en ms desde el golpe final (una captura cada 50 ms).
# Uso: python3 caida-hoja.py <carpeta> <salida.jpg>
import sys, glob
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 15)
frames = [0, 3, 6, 9, 11, 13, 15]
rows = [('-2.6', 'Fondo'), ('0', 'Centro'), ('2.6', 'Frente')]
cw = ch = 210
W = Image.new('RGB', (90 + cw * len(frames), 24 + ch * len(rows)), (20, 15, 40))
dr = ImageDraw.Draw(W)
for k, i in enumerate(frames):
    dr.text((90 + k * cw + cw // 2, 4), 'golpe' if i == 0 else '+%d ms' % (i * 50), fill='white', font=f, anchor='ma')
for r, (z, name) in enumerate(rows):
    dr.text((8, 24 + r * ch + ch // 2 - 8), name, fill=(255, 219, 105), font=f)
    y = 476 + float(z) * 24
    box = (610, int(y - 250), 910, int(y + 50))
    for k, i in enumerate(frames):
        W.paste(Image.open('%s/z%s-%02d.png' % (d, z, i)).crop(box).resize((cw, ch)), (90 + k * cw, 24 + r * ch))
W.save(out, quality=80)
