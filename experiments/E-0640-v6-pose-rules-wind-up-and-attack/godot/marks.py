"""E-0640 round 15: the walk pictures on the cutter's canvas (640 x 512, ground at 505) and one Haiku scan for the bending points (E-0634's scan and code, no hand corrections).
  python3 -B marks.py PREFIX   ->  gd/PREFIX/<unit>-{a,b}.png, gd/PREFIX/marks.json"""
import glob, importlib.util, json, os, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
X = glob.glob('/home/irvan/airaider/4/experiments/E-0634-*')[0]; sys.path.insert(0, X); v = sys.argv[1]; sys.argv = ['x']
import endtoend as N
F = N.F; W = '/mnt/work/airaider-splash/pages/pose4/'; O = f'{W}gd/{v}/'; os.makedirs(O, exist_ok=True)
def one(u):
    fs = []
    for r, i in (('walk', 10), ('walk-b', 11)):
        im = Image.open(f'{W}pub/s/{v}-{u}-{i}.webp').convert('RGBA'); a = im.getchannel('A').point(lambda z: 255 * (z > 60)).getbbox(); c = Image.new('RGBA', (640, 512)); c.paste(im, (320 - (a[0] + a[2]) // 2, 505 - a[3])); p = f'{O}{u}-{r}.webp'; c.save(p, lossless=True); c.save(f'{O}{u}-{"ab"[i - 10]}.png'); fs.append((r, p))
    j = f'{O}{u}.json'; cost = 0
    if not os.path.exists(j):
        m = f'{O}{u}.jpg'; F.montage(fs, m, numbered=True); d, cost = F.ask(m, ['walk', 'walk-b']); assert 'cells' in d, d; json.dump(d, open(j, 'w'))
    M = {c['cell']: N.conv(c['cell'], c, Image.open(dict(fs)[c['cell']])) for c in json.load(open(j))['cells']}
    return u, M, cost
U = sorted(os.path.basename(f)[len(v) + 1:-8] for f in glob.glob(f'{W}pub/s/{v}-*-11.webp'))
with ThreadPoolExecutor(6) as ex: R = list(ex.map(one, U))
json.dump({u: M for u, M, _ in R}, open(O + 'marks.json', 'w'), indent=1); print('cost $', round(sum(r[2] for r in R), 3))
for u, M, _ in R: print(u, {k: [x for x in ('neck', 'nearHand', 'farHand', 'nearShoulder', 'farShoulder', 'nearFoot', 'farFoot') if not m.get(x)] for k, m in M.items()}, [abs(m['nearFoot'][0] - m['farFoot'][0]) if m['nearFoot'] and m['farFoot'] else None for m in M.values()], [len(m['tools']) for m in M.values()])
