# E-0206 round 2: builds the review page from raw/frames2 (cut2.py) and page2.html.   python3 build2.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames2')
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
def uri(path, fmt=None, size=None, q=86):
    im = Image.open(path); fmt = fmt or ('PNG' if path.endswith('.png') else 'WEBP')
    if size: im = im.resize(size, Image.LANCZOS)
    if fmt == 'JPEG': im = im.convert('RGB')
    b = io.BytesIO(); im.save(b, fmt, **({'optimize': True} if fmt == 'PNG' else {'quality': q}))
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
M = json.load(open(os.path.join(FR, 'meta.json')))
D = {}
for t, m in M.items():
    ext = 'png' if m['px'] else 'webp'
    D[t] = dict(m, f=[uri(os.path.join(FR, f'{t}-{i}.{ext}')) for i in range(9)], splash=uri(os.path.join(FR, f'{t}-splash.webp')),
                sheet=uri(os.path.join(HERE, 'raw', f'r2-one-{t}.png'), 'JPEG', (1536, 512), 80))
OLD = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp')) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80), 'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
     'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
tpl = open(os.path.join(HERE, 'page2.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const OLD=' + json.dumps(OLD) + ';const A=' + json.dumps(A) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB')
