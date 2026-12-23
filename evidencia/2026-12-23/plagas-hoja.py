# EG-08 · Hoja de las tres plagas, antes y ahora, al aparecer el aviso, a mitad y justo antes del daño.
# Uso: python3 hoja.py <carpeta antes> <carpeta ahora> <salida.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
before, after, out = sys.argv[1:4]
f = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 18)
cols = ['aviso', 'mitad', 'antes del daño']
rows = [(3, 'Granizo'), (2, 'Langostas'), (1, 'Oscuridad')]
cw, ch = 420, 236
box = (180, 250, 1100, 767 - 250 + 250)
W = Image.new('RGB', (130 + cw * 6 + 20, 30 + ch * 3), (20, 15, 40))
d = ImageDraw.Draw(W)
for g, (name, folder) in enumerate([('Antes', before), ('Ahora', after)]):
    for k, col in enumerate(cols):
        d.text((130 + g * (cw * 3 + 20) + k * cw + cw // 2, 6), f'{name} · {col}', fill='white', font=f, anchor='ma')
    for r, (crown, label) in enumerate(rows):
        if g == 0: d.text((10, 30 + r * ch + ch // 2 - 10), label, fill=(255, 219, 105), font=f)
        for k in range(3):
            im = Image.open(f'{folder}/c{crown}-{k}.png').crop((180, 220, 1100, 720)).resize((cw, ch))
            W.paste(im, (130 + g * (cw * 3 + 20) + k * cw, 30 + r * ch))
W.save(out, quality=80)
