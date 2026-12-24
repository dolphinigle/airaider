"""E-0658: the question against E-0634's corrected points (three sheets, 8 frames each; figure about 430 px tall on the cut canvas).
  python3 -B bench.py TAG FRAMES_PER_MONTAGE REPEATS [effort] [think]"""
import sys; from fxlib import *
from concurrent.futures import ThreadPoolExecutor
G = '/mnt/work/airaider-splash/pages/anim/grid'; tag, n, k = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); eff = sys.argv[4] if len(sys.argv) > 4 else 'low'; th = int(sys.argv[5]) if len(sys.argv) > 5 else None
FR = ['idle', 'hurt', 'windup', 'attack', 'walk', 'walk-b', 'work', 'work-b']
def run(j):
    u, g, i = j; ims, off = [], {}
    for r in FR[g * n:g * n + n]:
        im = Image.open(f'{G}/{u}-{r}.png').convert('RGBA'); b = im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox(); b = (max(0, b[0] - 8), max(0, b[1] - 8), b[2] + 8, b[3] + 8); ims.append((r, im.crop(b))); off[r] = b
    f = f'{FX}/bench/{tag}-{u}-{g}-{i}'; at = montage(ims, f + '.jpg'); m = {}
    try: t = call([(f + '.jpg', '')], question([r for r, _ in ims], Image.open(f + '.jpg').size), m, eff if eff != '-' else None, th); open(f + '.txt', 'w').write(t); d = js(t)
    except Exception as e: print('ERR', j, repr(e)[:200]); d = None
    return u, d, at, off, m
E = {}; miss = {}
def add(k, a, b):
    if a is None: miss[k] = miss.get(k, 0) + 1; E.setdefault(k, [])
    else: E.setdefault(k, []).append(float(np.hypot(a[0] - b[0], a[1] - b[1])))
with ThreadPoolExecutor(3) as X: R = list(X.map(run, [(u, g, i) for i in range(k) for u in ('wolf', 'orc', 'sabre') for g in range(math.ceil(8 / n))]))
for u, d, at, off, m in R:
    print(u, m)
    if not d: print('  no answer'); continue
    T = json.load(open(f'{G}/{u}-marks.json'))
    for c in d['cells']:
        r = c.get('cell'); t = T.get(r)
        if not t or r not in at: print('  cell?', r); continue
        x0, y0, s = at[r]; b = off[r]; Z = lambda v: [(v[0] - x0) / s + b[0], (v[1] - y0) / s + b[1]] if isinstance(v, list) and len(v) == 2 else None; p = {q: Z(v) for q, v in (c.get('points') or {}).items()}; near = lambda y, L: min((x for x in L if x), key=lambda x: np.hypot(x[0] - y[0], x[1] - y[1]), default=None)
        for a in ('head', 'crown', 'neck', 'chest'): t.get(a) and add(a, p.get(a), t[a])
        t.get('belly') and add('belt', p.get('belt'), t['belly'])
        for a in ('nearHand', 'farHand'): t.get(a) and add('hands', near(t[a], [p.get('handF'), p.get('handB')]), t[a])
        for a in ('nearShoulder', 'farShoulder'): t.get(a) and add('shoulders', near(t[a], [p.get('shoulderF'), p.get('shoulderB')]), t[a])
        q = sorted(t[a] for a in ('nearFoot', 'farFoot') if t.get(a))
        if len(q) == 2: [add('feet', p.get(a), y) for a, y in zip(('footL', 'footR'), q)]
        for x in t.get('tools') or []: x.get('tip') and add('tool end', near(x['tip'], [Z(i[e]) for i in c.get('items') or [] for e in ('tip', 'head', 'emit') if isinstance(i.get(e), list)]), x['tip'])
A = [x for v in E.values() for x in v]; S = [r[4].get('s', 0) for r in R]; print(tag, 'all points: median', round(np.median(A), 1), 'p90', round(np.percentile(A, 90), 1), 'over 60:', round(np.mean(np.array(A) > 60), 3), '| seconds', np.median(S), 'out tokens', np.median([r[4].get('out') or 0 for r in R]))
for a, v in E.items(): v and print(f'  {a:10} n={len(v):3} missing={miss.get(a, 0):2} median={np.median(v):5.1f} p90={np.percentile(v, 90):5.1f}')
