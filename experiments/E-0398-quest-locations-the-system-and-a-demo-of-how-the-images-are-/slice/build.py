# E-0398 v25: builds slice/slice.html (the Quest Slice page) from slice.src.html, the central particle system
# (docs/design/particles.js), the round B rooms and curios (slice/cut, keyed and cut by process.py), their Haiku reads
# (*.particles.json) and the demo's unit sprites (assets.js). Images go in as WebP data URIs.
import base64, glob, io, json, os, re, subprocess
from PIL import Image
S = os.path.dirname(os.path.abspath(__file__)); E = os.path.dirname(S)
slug = lambda s: re.sub(r'^-|-$', '', re.sub(r'[^a-z0-9]+', '-', s.lower()))
def shrink(im, maxside):  # the page holds every image inline: rooms at 1440 wide, curios at most 640 (the 16 MB page cap, two LOCATIONs)
    k = maxside / max(im.size); return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS) if k < 1 else im
def webp(path, q=78, maxside=1440):
    b = io.BytesIO(); shrink(Image.open(path), maxside).save(b, 'WEBP', quality=q, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def reads(path):
    p = re.sub(r'\.\w+$', '.particles.json', path)
    return json.load(open(p))['sources'] if os.path.exists(p) else []
# the LOCATIONs in the slice: their file, where their rooms and curio sheets were drawn, and where they were cut (point 239)
LOCS = [
    {'file': 'curios/out/wilderness/bandits.json', 'rooms': 'slice/raw-b', 'cut': 'slice/cut'},
    {'file': 'curios/out/stronghold/vampires.json', 'rooms': 'slice/stronghold-vampires/raw', 'cut': 'slice/stronghold-vampires/cut'},
]
# v34: a samples page from the bulk run (D-1103 point 242: a few samples, never the whole set): SAMPLES="type/enemy,type/enemy"
OUT = 'slice.html'
if os.environ.get('SAMPLES'):
    LOCS = [{'file': f'curios/out/{k}.json', 'rooms': f'bulk/{k}/cut', 'cut': f'bulk/{k}/cut'} for k in os.environ['SAMPLES'].split(',')]
    OUT = 'samples.html'
locs = []
for L in LOCS:
    if not os.path.exists(os.path.join(E, L['file'])) or not os.path.exists(os.path.join(E, L['cut'])): continue
    loc = json.load(open(os.path.join(E, L['file']))); C = os.path.join(E, L['cut'])
    rooms = [{'name': r['name'], 'src': webp(os.path.join(C, f"room-{slug(r['name'])}.png")),
              'particles': reads(os.path.join(E, L['rooms'], f"room-{slug(r['name'])}.png"))} for r in loc['rooms']]
    curios = {}
    for c in loc['curios']:
        st = {}
        for k in ('closed', 'open'):
            # point 234: the curios were drawn facing right; mirrored so they face the squad coming from the left (image and particle x)
            f = os.path.join(C, f"curio-{slug(c['name'])}-{k}.png")
            if not os.path.exists(f): break  # not drawn (refused, awaiting its retry)
            bb = io.BytesIO(); shrink(Image.open(f).transpose(Image.FLIP_LEFT_RIGHT), 640).save(bb, 'WEBP', quality=82, method=4)
            st[k] = {'src': 'data:image/webp;base64,' + base64.b64encode(bb.getvalue()).decode(), 'particles': [dict(q, x=round(1 - q['x'], 4)) for q in reads(f)]}
        if len(st) < 2: continue
        w, h = Image.open(f).size; st['w'], st['h'] = w, h; curios[c['name']] = st
    locs.append({'loc': loc, 'rooms': rooms, 'curios': curios})
A = json.loads(subprocess.run(['node', '-e', 'const fs=require("fs");const A=new Function(fs.readFileSync(process.argv[1],"utf8")+";return A")();'
    'process.stdout.write(JSON.stringify(Object.fromEntries(Object.entries(A).filter(([k])=>k.startsWith("u-")).map(([k,v])=>[k.slice(2),v]))))',
    os.path.join(E, 'assets.js')], capture_output=True, text=True, check=True).stdout)
log = json.load(open(os.path.join(E, 'cost.json')))
sl = [e for e in log if e.get('round') == 'slice']
if os.environ.get('SAMPLES'):
    bk = [e for e in log if e.get('round') == 'bulk']
    sl = sl + bk
cost = f"{len(sl)} images drawn for the slice (rounds A to C, the trials and the retries), ${sum(e['cost'] for e in sl):.2f} in all, direct (a trial)."
if os.environ.get('SAMPLES'):
    cost = f"{len(bk)} images drawn for all 230 LOCATIONs on the Batch API, ${sum(e['cost'] for e in bk):.2f}; with the slice's {len(sl) - len(bk)} trial images, ${sum(e['cost'] for e in sl):.2f} in all."
# the designer (E-0398 v26): the wolfkin two-hander replaces the demo's Brann; his game frames, halved to the demo's 320 x 256 cell
WK = os.path.join(E, '..', '..', 'v5', 'public', 'img', 'units', 'wolfkin-man')
for fr in ('idle', 'walk', 'walk-b', 'attack', 'celebrate'):
    im = Image.open(os.path.join(WK, f'two-handed-heavy-{fr}.webp')); im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    bb = io.BytesIO(); im.save(bb, 'WEBP', quality=85); A[f'wolf-{fr}'] = 'data:image/webp;base64,' + base64.b64encode(bb.getvalue()).decode()
data = {'locs': locs, 'units': A, 'cost': cost}
s = open(os.path.join(S, 'slice.src.html')).read()
if os.environ.get('SAMPLES'):  # v34: its own name, so the samples page is told apart from the slice in the gallery
    s = s.replace('<title>Quest Slice</title>', '<title>Quest Location Samples</title>').replace('<h1>Quest Slice</h1>', '<h1>Quest Location Samples</h1>')
s = s.replace('/*PARTICLES*/', open(os.path.join(E, '..', '..', 'v5', 'src', 'web', 'stage', 'particles.js')).read()).replace('/*DATA*/', 'const DATA = ' + json.dumps(data) + ';')
open(os.path.join(S, OUT), 'w').write(s)
print('ok', OUT, round(len(s) / 1e6, 2), 'MB;', cost)
