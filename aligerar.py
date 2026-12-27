"""Crea en arte/web una copia WebP liviana de cada PNG de arte. Los PNG siguen siendo los originales.

Uso, después de cambiar o sumar un dibujo: pip install pillow && python3 aligerar.py
Si no se corre, build.py usa el PNG original: el juego se ve bien, pero pesa más.
"""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import json
from PIL import Image

web = Path('arte/web')
web.mkdir(exist_ok=True)
index = web / 'origen.json'
known = json.loads(index.read_text()) if index.exists() else {}
def convert(png):
    digest = sha256(png.read_bytes()).hexdigest()
    out = web / (png.stem + '.webp')
    if known.get(png.stem) != digest or not out.exists():
        # La transparencia queda idéntica; use_sharp_yuv cuida los bordes de color del dibujo.
        Image.open(png).save(out, 'webp', quality=95, alpha_quality=100, method=6, use_sharp_yuv=True)
        print(f'{png.name}: {png.stat().st_size//1024} kB -> {out.stat().st_size//1024} kB')
    return png.stem, digest

with ThreadPoolExecutor() as pool: # varios dibujos a la vez
    result = dict(pool.map(convert, sorted(Path('arte').glob('*.png'))))
index.write_text(json.dumps(result, indent=1) + '\n')
