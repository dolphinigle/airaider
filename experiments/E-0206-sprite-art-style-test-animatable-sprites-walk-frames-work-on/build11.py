# E-0206 round 13 page (build11.py; designer, 2026-11-13: "trying out different poses for rest (eg wolfkin eating)"): page11.html (from page10.html),
# per merc the two r13 rest variants (raw/r13-mini-<c>-<v>.png), each with the per-merc serious pose.   python3 build11.py <out.html>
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
S13 = json.load(open(os.path.join(HERE, 'specs-r13.json')))
VARS = {'wolf': [('eat', 'Rest: eating'), ('doze', 'Rest: dozing')], 'alch': [('doze', 'Rest: dozing'), ('sip', 'Rest: sipping a potion')]}
D = {}
for c, vs in VARS.items():
    D[c] = {'splashCost': CL[f'r9-splashfaces-{c}-c']['cost'], 'vars': vs, 'serious': S13[c]['serious']}
    for v, _ in vs:
        sheet, tag, m = f'r13-mini-{c}-{v}', f'mini-{c}-r13{v}', M[f'mini-{c}-r13{v}']
        g = subprocess.run(['python3', os.path.join(HERE, 'grid-check.py'), os.path.join(HERE, 'raw', sheet + '.png'), '1,1,1,1,1', '1,1,1,1,1', '1,1,1,2'], capture_output=True, text=True).stdout.split('|', 1)[1].strip()
        r = S13[c]['rest'][v]
        D[c][v] = dict(frames=m['frames'], fig=m['fig'], f=[uri(os.path.join(FR, f'{tag}-{i}.webp')) for i in range(len(m['frames']))], grid=g,
                       cost=CL[sheet]['cost'], imgIn=CL[sheet]['imgIn'], sheet=uri(os.path.join(HERE, 'raw', sheet + '.png'), 'JPEG', q=80, h=800),
                       spec=f"{r['pose']}; A: {r['a']}; B: {r['b']}")
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80)}
out = open(os.path.join(HERE, 'page11.html')).read().replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const A=' + json.dumps(A) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB')
