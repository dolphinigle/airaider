# E-0206 the chosen layout (build9.py, from build8.py): page9.html, the 5x3 sheet with only the attack wide (r8s), both draws, both trades on tiles.   python3 build3.py <out.html>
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
    if w != 'r8s': continue
    calls = [cost[f'r7-splash-{c}-med'], cost[f'r8s-mini-{c}-medsplash-a']]
    D[t] = dict(m, f=[uri(os.path.join(FR, f'{t}-{i}.webp')) for i in range(len(m['frames']))], splash=uri(os.path.join(FR, f'{t}-splash.webp'), h=440),
                sheet=uri(os.path.join(HERE, 'raw', f'r8s-mini-{c}-medsplash-a.png'), 'JPEG', q=78, h=640), cost=round(sum(x['cost'] for x in calls), 4))
SHEETS_B = {c: [uri(os.path.join(HERE, 'raw', f'r8s-mini-{c}-medsplash-b.png'), 'JPEG', q=74, h=640)] for c in ['wolf', 'alch']}
TILES = {'wolf': [uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85), uri(os.path.join(IMG, 'tiles', 'smithy-iron.jpg'), 'JPEG', q=85)],
         'alch': [uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85), uri(os.path.join(IMG, 'tiles', 'kitchen-meal.jpg'), 'JPEG', q=85)]}
OLD = {c: uri(os.path.join(IMG, 'units', d + '-splash.webp'), h=440) for c, d in [('wolf', 'wolfkin-man/two-handed'), ('alch', 'human-woman/alchemy')]}
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80), 'tileWolf': uri(os.path.join(IMG, 'tiles', 'mine-stone.jpg'), 'JPEG', q=85),
     'tileAlch': uri(os.path.join(IMG, 'tiles', 'alchemylab-potion.jpg'), 'JPEG', q=85)}
def uim(im, q=84):
    b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
# round 9 (gen9.mjs): the splash with four face portraits on one 1024x1024 medium image; faces cut from the right column (lines at x 768, y 256/512/768)
R9 = {}
DR = [('c', 'r9-splashfaces-{}-c', 'draw c: angled, happy = confident grin, shocked/flustered'), ('b', 'r9-splashfaces-{}-b', 'draw b: angled, happy = the spec\'s own look'), ('a', 'r9-splashfaces-{}', 'draw a: straight on, sad (dropped)')]
CL = {x['tag']: x for x in json.load(open(os.path.join(HERE, 'cost.json'))) if x.get('ok')}
for c in ['wolf', 'alch']:
    R9[c] = []
    for k, t, lab in DR:
        im = Image.open(os.path.join(HERE, 'raw', t.format(c) + '.png')).convert('RGB')
        R9[c].append(dict(k=k, lab=lab, new=uim(im.resize((560, 560), Image.LANCZOS)), faces=[uim(im.crop((772, 4 + 256 * i, 1020, 252 + 256 * i))) for i in range(4)],
                          ex=['neutral', 'happy / confident', 'serious / angry', 'sad / hurt' if k == 'a' else 'shocked / flustered'], cost=CL[t.format(c)]['cost']))
import subprocess
SH = []  # rounds 10-11 raw sheets with their grid check
for t, lab in [('r12s-mini-alch', 'latest layout (walk at the bottom), alchemist a'), ('r12s-mini-alch-b', 'latest layout, alchemist b'), ('r12s-mini-wolf', 'latest layout, wolf'), ('r11s-mini-alch', 'new layout (rest on top), splash only, alchemist a'), ('r11s-mini-alch-b', 'new layout, splash only, alchemist b (wrote box numbers)'), ('r11s-mini-wolf', 'new layout, splash only, wolf'),
               ('r10-mini-alch', 'old layout (rest at bottom), splash + faces, alchemist a'), ('r10-mini-alch-b', 'old layout, splash + faces, alchemist b'), ('r10s-mini-alch', 'old layout, splash only, alchemist'),
               ('r10-mini-wolf', 'old layout, splash + faces, wolf a'), ('r10-mini-wolf-b', 'old layout, splash + faces, wolf b'), ('r10s-mini-wolf', 'old layout, splash only, wolf')]:
    g = subprocess.run(['python3', os.path.join(HERE, 'grid-check.py'), os.path.join(HERE, 'raw', t + '.png'), '1,1,1,1,1', '1,1,1,1,1', '1,1,1,2'], capture_output=True, text=True).stdout.split('|', 1)[1].strip()
    SH.append(dict(t=t, lab=lab, grid=g, cost=CL[t]['cost'], img=uri(os.path.join(HERE, 'raw', t + '.png'), 'JPEG', q=76, h=560)))
def raw(p, mime):
    return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
tpl = open(os.path.join(HERE, 'page9.html')).read()
out = tpl.replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const OLD=' + json.dumps(OLD) + ';const A=' + json.dumps(A) + ';const SHEETS_B=' + json.dumps(SHEETS_B) + ';const TILES=' + json.dumps(TILES) + ';const R9=' + json.dumps(R9) + ';const SH=' + json.dumps(SH) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB', len(D), 'sheets')
