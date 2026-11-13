# E-0206 round 8 (build8.py, from build7.py): builds the review page from raw/frames8 (cut8.py) and page8.html.   python3 build3.py <out.html>
import os, sys, json, base64, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames8')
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
    s, c, w = t.split('-')
    raw = {'r8o': f'r8o-mini-{c}-medsplash', 'r8s': f'r8s-mini-{c}-medsplash-a', 'r8f': f'r8f-mini-{c}-medsplash-a', 'r8c': f'r8c-mini-{c}-medsplash-a'}[w]
    calls = [cost[f'r7-splash-{c}-med'], cost[raw]]
    D[t] = dict(m, f=[uri(os.path.join(FR, f'{t}-{i}.webp')) for i in range(len(m['frames']))], splash=uri(os.path.join(FR, f'{t}-splash.webp'), h=440),
                sheet=uri(os.path.join(HERE, 'raw', raw + '.png'), 'JPEG', q=78, h=640), cost=round(sum(x['cost'] for x in calls), 4))
OLD = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp'), h=440) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80), 'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
     'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
def raw(p, mime):
    return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
MERGE = [uri(os.path.join(HERE, 'raw', f'r8o-mini-{c}-medsplash-merge{t}.png'), 'JPEG', q=72, h=520) for c in ['wolf', 'alch'] for t in ['a', 'b']]
OTHERS = [uri(os.path.join(HERE, 'raw', f), 'JPEG', q=72, h=520) for f in ['r8-mini-wolf.png', 'r8-mini-alch.png', 'r8w-mini-wolf.png', 'r8w-mini-alch.png', 'r8o-mini-wolf.png', 'r8o-mini-alch.png']]
WALK = {'w2p': uri(os.path.join(HERE, 'samples', 'r7-walk-w2p.jpg'), 'JPEG', q=82), 'rest': uri(os.path.join(HERE, 'samples', 'r7-walk-frames.jpg'), 'JPEG', q=80)}
R6 = {'r6-splash': uri(os.path.join(HERE, 'samples', 'r6-splash-models.jpg'), 'JPEG', q=80), 'r6-sprites': uri(os.path.join(HERE, 'samples', 'r6-sprites-models.jpg'), 'JPEG', q=80),
      'r6-gif-s': raw(os.path.join(HERE, 'raw', 'r6-gpt-image-2.6-sunburst-gif-low-f4.gif'), 'image/gif'), 'r6-gif-f': raw(os.path.join(HERE, 'raw', 'r6-gpt-image-2.6-flare-gif-low-f4.gif'), 'image/gif')}
tpl = open(os.path.join(HERE, 'page8.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const OLD=' + json.dumps(OLD) + ';const A=' + json.dumps(A) + ';const OTHERS=' + json.dumps(OTHERS) + ';const MERGE=' + json.dumps(MERGE) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB', len(D), 'sheets')
