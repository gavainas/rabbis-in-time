"""Exporta la misma demo de build.py con imágenes externas livianas para Sites."""
from pathlib import Path
from hashlib import sha256
from subprocess import check_output
import re
import sys

dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
revision = check_output(['git','rev-parse','HEAD'],text=True).strip()

def image(match):
    name = match[1] + '.png'
    data = (Path('arte') / name).read_bytes()
    (dest / name).write_bytes(data)
    return f'<img hidden id="{match[1]}" src="{name}?v={sha256(data).hexdigest()[:10]}">'

html, count = re.subn(r'<img hidden id="(\w+)" src="data:image/png;base64,[^"]+">', image, Path('Leon.html').read_text())
if count != 18 or 'data:image/png;base64,' in html:
    raise SystemExit('Revisar lista de imágenes en build.py')
(dest / 'index.html').write_text(html.replace('<title>', f'<meta name="revision" content="{revision}"><title>', 1))
(dest / 'version.txt').write_text(revision+'\n')
