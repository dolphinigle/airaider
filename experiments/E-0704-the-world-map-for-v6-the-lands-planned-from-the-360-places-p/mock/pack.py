"""The page: python3 mock/pack.py -> raw/out/index.html + map-*.jpg. Tabs in tabs.json."""
import base64, json, os, re, io
from PIL import Image; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); import sys
sys.path.insert(0, 'round2'); from areas import LANDS, HOMES
w = json.load(open('round2/world.json')); fs = open('../../v5/src/engine/data/factions.ts').read(); own = {p: l['owner'] for l in LANDS for p in l['places']} | {int(k): v for k, v in w['seaOwner'].items()}
b64 = lambda b, m: f'data:{m};base64,' + base64.b64encode(b).decode(); 
# the painter moved some landmarks: their spots on the page follow the painting (found-2.json, read off grid.py's sheets)
import numpy as np; from areas import MARKS
found = json.load(open('found-2.json')); A = np.array(Image.open('round2/ids.png')).astype(int); ids = A[..., 0] * 256 + A[..., 1]; yy, xx = np.mgrid[0:360, 0:640] / 4
circ = lambda x, y, r: np.hypot(xx - x, yy - y) < r
for k, h in w['homes'].items(): ids[circ(*h['at'])] = 0; h['at'][:2] = found[k]
for p, (t, _) in MARKS.items():
    old = ids == p + 1; c = circ(*found[t], 3.3); v = np.bincount(ids[c & (ids < 1000)].ravel(), minlength=362); v[0] = v[p + 1] = 0
    for q in MARKS: v[q + 1] = 0
    if v.max(): q = int(v.argmax()); ids[old] = q; w['spots'][str(q - 1)], w['spots'][str(p)] = w['spots'][str(p)], found[t]
    ids[c] = p + 1; w['spots'][str(p)] = found[t]
for p, (t, _) in MARKS.items(): ids[circ(*found[t], 2.6)] = p + 1
for i, (k, h) in enumerate(w['homes'].items()): ids[circ(*h['at'])] = 1000 + i
lost = [w['names'][str(i)] for i in range(360) if not (ids == i + 1).any()]; print('places without a spot', lost)
A[..., 0], A[..., 1] = ids // 256, ids % 256; im = Image.fromarray(A.astype('uint8')); o = io.BytesIO(); im.save(o, 'PNG')
F = {}
for k, h in w['homes'].items():
    s = fs[fs.index(f"id: '{k}'"):]; g = lambda r: re.search(r, s)[1]; x, y, r = h['at']; t = h['line'].split(': ')[-1]; F[k] = dict(n=g(r"name: '([^']+)"), h=g(r"home: '([^']+)"), c=g(r"main: '(#\w+)"), x=round(x, 2), y=round(y, 2), r=r, t=t[0].upper() + t[1:] + '.')
P = [dict(n=w['names'][str(i)], d=w['concept'][str(i)], o=own.get(i), x=round(w['spots'][str(i)][0], 2), y=round(w['spots'][str(i)][1], 2)) for i in range(360)]
os.makedirs('raw/out', exist_ok=True); T = json.load(open('mock/tabs.json'))
for t in T:
    a = Image.open(t['img']).convert('RGB'); n = os.path.basename(t['img']).rsplit('.', 1)[0] + '.jpg'; a.save('raw/out/' + n, quality=90); t['img'] = n
B = Image.open('round2/borders.png'); o2 = io.BytesIO(); B.save(o2, 'WEBP', quality=85)
FORT = [41, 34.5]
D = dict(borders=b64(o2.getvalue(), 'image/webp'), ids=b64(o.getvalue(), 'image/png'), factions=F, places=P, tabs=T, fort=FORT, quests=[221, 103, 57, 233])
DES = json.load(open('raw/plan/design.json')); DES['ids'] = b64(open('raw/plan/ids.png', 'rb').read(), 'image/png')
D['des'] = DES; D['demo'] = json.load(open('raw/plan/demo.json'))
h = open('mock/index.html').read().replace('url(mw.woff2)', 'url(' + b64(open('raw/page/mw.woff2', 'rb').read(), 'font/woff2') + ')').replace('<script src="data.js"></script>', '<script>window.MAP=' + json.dumps(D, ensure_ascii=False).replace('</', '<\\/') + '</script>')
open('raw/out/index.html', 'w').write(h); print(len(h) >> 10, 'KB', os.listdir('raw/out'))
