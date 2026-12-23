"""E-0634: the effect scan (tools/fx-read.py) asked for the bending points too, in the SAME Haiku call; measured against the corrected points of the demo.
  python3 -B scan.py REPEATS"""
import importlib.util, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE + '/../../tools'); G = '/mnt/work/airaider-splash/pages/anim/grid'; O = '/mnt/work/airaider-splash/pages/scan'
s = importlib.util.spec_from_file_location('fxread', HERE + '/../../tools/fx-read.py'); F = importlib.util.module_from_spec(s); s.loader.exec_module(F)
A = 'Leave out a point you cannot see, except ground.'
MORE = ''' Also in "points", for bending the drawing: crown (the top of the skull, not of a hat, horns or ears), shoulderF (the shoulder of the arm whose hand is handF), shoulderB (the shoulder of the arm whose hand is handB), footR and footL (the middle of the sole of the foot further to the RIGHT and further to the LEFT in the picture; with the feet together, the two soles side by side; leave out a foot hidden by a hem or by the seated body).
- "loose": up to four hanging things that would swing (hair, a braid, a tail, a cape, a sash end, long ears), each {{"name", "root": where it is attached, "end": its free end}}.
- "still": 3 to 8 points spread over whatever stands on the ground or leans and is NOT held (a boulder, a pot, a stool, a leaning weapon): its corners and centre; [] if there is none.'''
assert F.PROMPT.count(A) == 1; F.PROMPT = F.PROMPT.replace(A, A + MORE)
FR = [['idle', 'windup', 'attack', 'hurt'], ['walk', 'walk-b', 'work', 'work-b']]
def run(j):
    u, g, k = j; os.makedirs(O, exist_ok=True); fs = []
    for r in FR[g]:
        p = f'{O}/{u}-{r}.webp'
        if not os.path.exists(p): Image.open(f'{G}/{u}-{r}.png').save(p, lossless=True)
        fs.append((r, p))
    m = f'{O}/{u}-{g}-{k}.jpg'; F.montage(fs, m, numbered=True); d, c = F.ask(m, FR[g]); json.dump(d, open(f'{O}/{u}-{g}-{k}.json', 'w')); return u, g, k, d, c
def score(u, cells, E):
    T = json.load(open(f'{G}/{u}-marks.json'))
    for c in cells:
        r = c['cell']; t = T.get(r); W, H = Image.open(f'{G}/{u}-{r}.png').size
        if not t: continue
        p = {k: (v[0] * W, v[1] * H) for k, v in (c.get('points') or {}).items() if isinstance(v, list) and len(v) == 2}
        d = lambda a, b: float(np.hypot(a[0] - b[0], a[1] - b[1]))
        for k in ('head', 'crown', 'neck', 'chest'):
            if t.get(k): E.setdefault(k, []).append((d(p[k], t[k]) if k in p else None, u, r))
        if t.get('belly'): E.setdefault('belt', []).append((d(p['belt'], t['belly']) if 'belt' in p else None, u, r))
        for ks, ts, nm in ((('handF', 'handB'), ('nearHand', 'farHand'), 'hands'), (('shoulderF', 'shoulderB'), ('nearShoulder', 'farShoulder'), 'shoulders')):   # either order
            a = [p.get(k) for k in ks]; b = [t.get(k) for k in ts]
            for y in b:
                if y: z = [d(x, y) for x in a if x]; E.setdefault(nm, []).append((min(z) if z else None, u, r))
        b = sorted([t[k] for k in ('nearFoot', 'farFoot') if t.get(k)])
        if len(b) == 2:
            for k, y in zip(('footL', 'footR'), b): E.setdefault('feet', []).append((d(p[k], y) if k in p else None, u, r))
        for x in t.get('tools') or []:
            z = [d((i[e][0] * W, i[e][1] * H), x['tip']) for i in c.get('items') or [] for e in ('tip', 'head', 'emit') if isinstance(i.get(e), list) and len(i[e]) == 2]
            if x.get('tip'): E.setdefault('tool end', []).append((min(z) if z else None, u, r))
if __name__ == '__main__':
    J = [(u, g, k) for k in range(int(sys.argv[1])) for u in ('wolf', 'orc', 'sabre') for g in (0, 1)]; E = {}
    with ThreadPoolExecutor(6) as X: R = list(X.map(run, J))
    for u, g, k, d, c in R:
        if 'error' in d: print('ERROR', u, g, k, d); continue
        score(u, d['cells'], E)
    print('cost $', round(sum(r[4] for r in R), 3), 'calls', len(R))
    for k, v in E.items():
        z = [x[0] for x in v if x[0] is not None]; print(f'{k:10} n={len(v):3} missing={len(v)-len(z):2} median={np.median(z):5.1f} p90={np.percentile(z,90):5.1f} over30={sum(q>30 for q in z)}', [(x[1], x[2], round(x[0])) for x in sorted((y for y in v if y[0] is not None), reverse=True)[:4]])
