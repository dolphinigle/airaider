# E-0206 round 4 (build4.py, from build3.py): builds the review page from raw/frames4 (cut4.py) and page4.html.   python3 build3.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames4')
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
def uri(path, fmt=None, size=None, q=86, h=None):
    im = Image.open(path); fmt = fmt or ('PNG' if path.endswith('.png') else 'WEBP')
    if h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    if size: im = im.resize(size, Image.LANCZOS)
    if fmt == 'JPEG': im = im.convert('RGB')
    b = io.BytesIO(); im.save(b, fmt, **({'optimize': True} if fmt == 'PNG' else {'quality': q}))
    return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
M = json.load(open(os.path.join(FR, 'meta.json')))
cost = {}
for x in json.load(open(os.path.join(HERE, 'cost.json'))):
    if x.get('ok'): cost[x['tag']] = x
D = {}
for t, m in M.items():
    s, c, w = t.split('-'); ext = 'png' if m['px'] else 'webp'
    calls = [cost[f'r3-splash-{c}-1024x1024-a'], cost[f'r4-{s}-{c}-{w}']]
    D[t] = dict(m, f=[uri(os.path.join(FR, f'{t}-{i}.{ext}')) for i in range(9)], splash=uri(os.path.join(FR, f'{t}-splash.webp'), h=440),
                sheet=uri(os.path.join(HERE, 'raw', f'r4-{t}.png'), 'JPEG', q=78, h=640), cost=round(sum(x['cost'] for x in calls), 4))
OLD = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp'), h=440) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80), 'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
     'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
def raw(p, mime):
    return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
R6 = {'r6-splash': uri(os.path.join(HERE, 'samples', 'r6-splash-models.jpg'), 'JPEG', q=80), 'r6-sprites': uri(os.path.join(HERE, 'samples', 'r6-sprites-models.jpg'), 'JPEG', q=80),
      'r6-gif-s': raw(os.path.join(HERE, 'raw', 'r6-gpt-image-2.6-sunburst-gif-low-f4.gif'), 'image/gif'), 'r6-gif-f': raw(os.path.join(HERE, 'raw', 'r6-gpt-image-2.6-flare-gif-low-f4.gif'), 'image/gif')}
tpl = open(os.path.join(HERE, 'page4.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const OLD=' + json.dumps(OLD) + ';const A=' + json.dumps(A) + ';const R6=' + json.dumps(R6) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB', len(D), 'sheets')
