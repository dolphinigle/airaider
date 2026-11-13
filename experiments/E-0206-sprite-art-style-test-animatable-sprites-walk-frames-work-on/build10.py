# E-0206 round 12 comparison (build10.py; designer, 2026-11-13: "next create an artifact with the one supplied witha ll faces and one with just the
# splash", "pls make it so the artifact shows the price, the sprite as it after got cut and animated, and the spritesheet too"): page10.html, per merc
# the r12 sheet with splash + faces supplied (raw/r12-mini-<c>.png) and with the splash only (raw/r12s-mini-<c>.png).   python3 build10.py <out.html>
import os, sys, json, base64, io, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames8'); IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
def uri(path, fmt='WEBP', q=86, h=None):
    im = Image.open(path)
    if h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    if fmt == 'JPEG': im = im.convert('RGB')
    b = io.BytesIO(); im.save(b, fmt, quality=q); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
M = json.load(open(os.path.join(FR, 'meta.json')))
CL = {x['tag']: x for x in json.load(open(os.path.join(HERE, 'cost.json'))) if x.get('ok')}
D = {}
for c in ['wolf', 'alch']:
    D[c] = {'splashCost': CL[f'r9-splashfaces-{c}-c']['cost']}
    for v, sheet, tag, inp in [('faces', f'r12-mini-{c}', f'mini-{c}-r12', f'r9-splashfaces-{c}-c.png'), ('splash', f'r12s-mini-{c}', f'mini-{c}-r12s', f'r9-splash-{c}-c.png')]:
        m = M[tag]
        g = subprocess.run(['python3', os.path.join(HERE, 'grid-check.py'), os.path.join(HERE, 'raw', sheet + '.png'), '1,1,1,1,1', '1,1,1,1,1', '1,1,1,2'], capture_output=True, text=True).stdout.split('|', 1)[1].strip()
        D[c][v] = dict(frames=m['frames'], fig=m['fig'], f=[uri(os.path.join(FR, f'{tag}-{i}.webp')) for i in range(len(m['frames']))], grid=g,
                       cost=CL[sheet]['cost'], imgIn=CL[sheet]['imgIn'], sheet=uri(os.path.join(HERE, 'raw', sheet + '.png'), 'JPEG', q=80, h=800),
                       input=uri(os.path.join(HERE, 'raw', inp), 'JPEG', q=80, h=168))
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80)}
out = open(os.path.join(HERE, 'page10.html')).read().replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const A=' + json.dumps(A) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB')
