# E-0206 round 3: builds the review page from raw/frames3 (cut3.py) and page3.html.   python3 build3.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames3')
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
VAR = {'3cl': ('r3c-one-{s}-{c}-low',), '3cm': ('r3c-one-{s}-{c}-medium',),
       'sepl': ('r3-splash-{c}', 'r3-sprites-{s}-{c}'), '3dl': ('r3d-one-{s}-{c}-low',), '3dm': ('r3d-one-{s}-{c}-medium',),
       'sql': ('r3-splash-{c}-1024x1024-a', 'r3-sprites-{s}-{c}-1024x1024'), 'sqr': ('r3-splash-{c}-1024x1024-a', 'r3-spritesref-{s}-{c}'),
       'sqm': ('r3-splash-{c}-1024x1024-med', 'r3-sprites-{s}-{c}-1024x1024-med')}
D = {}
for t, m in M.items():
    s, c, v = t.split('-')
    if v not in VAR: continue
    ext = 'png' if m['px'] else 'webp'
    calls = [cost[k.format(s=s, c=c)] for k in VAR[v]]
    raw = [os.path.join(HERE, 'raw', k.format(s=s, c=c) + '.png') for k in VAR[v]]
    D[t] = dict(m, f=[uri(os.path.join(FR, f'{t}-{i}.{ext}')) for i in range(9)], splash=uri(os.path.join(FR, f'{t}-splash.webp'), h=440),
                sheets=[uri(p, 'JPEG', q=70, h=480) for p in raw],
                cost=round(sum(x['cost'] for x in calls), 4), tokens=[x['out'] for x in calls], sizes=[x['size'] for x in calls])
OLD = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp'), h=440) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80), 'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
     'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
CTL = {c: uri(os.path.join(HERE, 'samples', f'control-splash-{c}.jpg'), 'JPEG', q=80) for c in ['wolf', 'alch']}
CTL['refmed'] = uri(os.path.join(HERE, 'samples', 'r3-squares-ref-and-medium-wolf.jpg'), 'JPEG', q=80)
CTL.update({'r3d' + c: uri(os.path.join(HERE, 'samples', f'r3d-splash-{c}.jpg'), 'JPEG', q=80) for c in ['wolf', 'alch']})
CTL.update({'sz' + c: uri(os.path.join(HERE, 'samples', f'control-splash-size-{c}.jpg'), 'JPEG', q=80) for c in ['wolf', 'alch']})
tpl = open(os.path.join(HERE, 'page3.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const OLD=' + json.dumps(OLD) + ';const A=' + json.dumps(A) + ';const CTL=' + json.dumps(CTL) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB', len(D), 'sheets')
