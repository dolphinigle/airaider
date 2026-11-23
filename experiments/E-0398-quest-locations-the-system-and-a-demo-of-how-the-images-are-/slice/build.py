# E-0398 v25: builds slice/slice.html (the Quest Slice page) from slice.src.html, the central particle system
# (docs/design/particles.js), the round B rooms and curios (slice/cut, keyed and cut by process.py), their Haiku reads
# (*.particles.json) and the demo's unit sprites (assets.js). Images go in as WebP data URIs.
import base64, glob, io, json, os, re, subprocess
from PIL import Image
S = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(S)
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
def webp(path, q=80):
    b = io.BytesIO(); Image.open(path).save(b, 'WEBP', quality=q, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def reads(path):
    p = re.sub(r'\.\w+$', '.particles.json', path)
    return json.load(open(p))['sources'] if os.path.exists(p) else []
loc = json.load(open(os.path.join(E, 'curios', 'out', 'wilderness', 'bandits.json')))
rooms = [{'name': r['name'], 'src': webp(os.path.join(S, 'cut', f"room-{slug(r['name'])}.png")),
          'particles': reads(os.path.join(S, 'raw-b', f"room-{slug(r['name'])}.png"))} for r in loc['rooms']]
curios = {}
for c in loc['curios']:
    st = {}
    for k in ('closed', 'open'):
        # point 234: the curios were drawn facing right; mirrored so they face the squad coming from the left (image and particle x)
        f = os.path.join(S, 'cut', f"curio-{slug(c['name'])}-{k}.png")
        b = io.BytesIO(); Image.open(f).transpose(Image.FLIP_LEFT_RIGHT).save(b, 'WEBP', quality=85, method=4)
        st[k] = {'src': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), 'particles': [dict(q, x=round(1 - q['x'], 4)) for q in reads(f)]}
    w, h = Image.open(f).size; st['w'], st['h'] = w, h; curios[c['name']] = st
A = json.loads(subprocess.run(['node', '-e', 'const fs=require("fs");const A=new Function(fs.readFileSync(process.argv[1],"utf8")+";return A")();'
    'process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(A).filter(([k])=>k.startsWith("u-")).map(([k,v])=>[k.slice(2),v]))))',
    os.path.join(E, 'assets.js')], capture_output=True, text=True, check=True).stdout)
log = json.load(open(os.path.join(E, 'cost.json')))
sl = [e for e in log if e.get('round') == 'slice']
cost = f"{len(sl)} images drawn for the slice (rounds A to C, the trials and the retries), ${sum(e['cost'] for e in sl):.2f} in all, direct (a trial)."
# the designer (E-0398 v26): the wolfkin two-hander replaces the demo's Brann; his game frames, halved to the demo's 320 x 256 cell
WK = os.path.join(E, '..', '..', 'v5', 'public', 'img', 'units', 'wolfkin-man')
for fr in ('idle', 'walk', 'walk-b', 'attack', 'celebrate'):
    im = Image.open(os.path.join(WK, f'two-handed-heavy-{fr}.webp')); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    bb = io.BytesIO(); im.save(bb, 'WEBP', quality=85); A[f'wolf-{fr}'] = 'data:image/webp;base64,' + base64.b64encode(bb.getvalue()).decode()
data = {'loc': loc, 'rooms': rooms, 'curios': curios, 'units': A, 'cost': cost}
s = open(os.path.join(S, 'slice.src.html')).read()
s = s.replace('/*PARTICLES*/', open(os.path.join(E, '..', '..', 'docs', 'design', 'particles.js')).read()).replace('/*DATA*/', 'const DATA = ' + json.dumps(data) + ';')
open(os.path.join(S, 'slice.html'), 'w').write(s)
print('ok slice.html', round(len(s) / 1e6, 2), 'MB;', cost)
