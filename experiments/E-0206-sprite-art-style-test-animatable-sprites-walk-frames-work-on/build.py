# E-0206: builds the review page from raw/frames (data URIs) into the given html path.
#   python3 build.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames')
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
FIG = {}
for line in open(os.path.join(HERE, 'raw', 'fig.txt')): t, f = line.split(); FIG[t] = float(f)
def uri(path, fmt='WEBP', size=None, q=86):
    im = Image.open(path)
    if size: im = im.resize(size, Image.LANCZOS)
    b = io.BytesIO()
    if fmt == 'PNG': im.save(b, 'PNG', optimize=True)
    else: im.save(b, fmt, quality=q)
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
STY = ['hibit', 'lobit', 'mini', 'topview', 'flat2']
PX = {'hibit': 96, 'lobit': 48}
data = {}
for s in STY:
    for c in ['wolf', 'alch']:
        t = f'{s}-{c}'; fr = []
        for i in range(10):
            if s in PX:
                p = os.path.join(FR, f'{t}-{i}-px.png'); fr.append(uri(p, 'PNG'))
            else:
                p = os.path.join(FR, f'{t}-{i}.png'); fr.append(uri(p))
        im = Image.open(p)
        fig = PX[s] if s in PX else FIG[t] / 2
        data[t] = {'f': fr, 'w': im.width, 'h': im.height, 'fig': fig, 'px': s in PX}
splash = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp')) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
old = {}
for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]:
    old[c] = [uri(os.path.join(IMG, 'units', d + f'-{k}.webp')) for k in ['idle', 'walk', 'attack', 'work']]
assets = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80),
          'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
          'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
tpl = open(os.path.join(HERE, 'page.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(data) + ';const SPLASH=' + json.dumps(splash) + ';const OLD=' + json.dumps(old) + ';const A=' + json.dumps(assets) + ';')
open(sys.argv[1], 'w').write(out)
print('wrote', sys.argv[1], round(len(out) / 1e6, 2), 'MB')
