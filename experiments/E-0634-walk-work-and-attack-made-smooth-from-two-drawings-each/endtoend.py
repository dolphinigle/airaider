"""E-0634, the whole chain on new sheets with no hand corrections: the game's cutter -> ONE Haiku scan (scan.py's prompt) -> code (feet from the pixels, near and far from the walk's order) -> marks for the engine.
  python3 -B endtoend.py CUTDIR NAME..   writes grid/NAME-FRAME.png and NAME-marks.json (the demo's format)"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage
import scan as S
F, G = S.F, S.G; ROLES = [['idle', 'windup', 'attack', 'hurt'], ['walk', 'walk-b', 'work', 'work-b']]; O = '/mnt/work/airaider-splash/pages/scan'
def feet(a):     # soles touching the ground, left to right, from the outline
    y1 = np.where(a.any(1))[0].max(); l, k = ndimage.label(a[y1 - 32:y1 + 1].any(0)); o = [np.where(l == i)[0] for i in range(1, k + 1)]; return [[int(x.mean()), int(y1 - 8)] for x in o if len(x) > 25]
def conv(role, c, im):
    W, H = im.size; a = np.asarray(im.getchannel('A')) > 40; P = {k: [round(v[0] * W), round(v[1] * H)] for k, v in c['points'].items() if isinstance(v, list) and len(v) == 2}; m = {'head': P.get('head'), 'crown': P.get('crown'), 'neck': P.get('neck'), 'chest': P.get('chest'), 'belly': P.get('belt')}
    ys, xs = np.where(a); top, bot, cx = ys.min(), ys.max(), int(xs.mean()); h = bot - top
    for k, f in (('crown', .06), ('head', .24), ('neck', .42), ('chest', .5), ('belly', .68)): m[k] = m[k] or [(P.get('head') or [cx])[0], int(top + f * h)]
    for n, s in (('near', 'F'), ('far', 'B')): m[n + 'Shoulder'], m[n + 'Hand'] = P.get('shoulder' + s), P.get('hand' + s)
    L, R = P.get('footL'), P.get('footR'); px = feet(a)
    if role in ('walk', 'walk-b') and len(px) >= 2: L, R = px[0], px[-1]
    elif L and R and len(px) >= 2 and not c.get('still'): L, R = (min(px, key=lambda q: abs(q[0] - z[0])) for z in (L, R))
    if L and R and L[0] > R[0]: L, R = R, L
    m['nearFoot'], m['farFoot'] = (L, R) if role == 'walk-b' else (R, L)      # Walk B: the near leg is the trailing one
    end = {'tip', 'head', 'emit'}; Z = lambda v: [round(v[0] * W), round(v[1] * H)]; m['tools'] = [{'name': i['shape'], 'grip': Z(i['grip']), 'tip': Z(next(i[e] for e in ('tip', 'head', 'emit') if e in i)), 'butt': None} for i in c.get('items') or [] if i.get('grip') and any(e in i for e in end)]
    m['loose'] = [{'name': l.get('name'), 'root': Z(l['root']), 'end': Z(l['end'])} for l in c.get('loose') or [] if l.get('root') and l.get('end')][:4]; m['still'] = [Z(p) for p in c.get('still') or [] if isinstance(p, list) and len(p) == 2]
    return m
def one(d, n):
    fs = [[(r, f'{d}/u-{r}.webp') for r in g] for g in ROLES]; M = {}; cost = 0
    for i, g in enumerate(fs):
        j = f'{O}/e2e-{n}-{i}.json'
        if not os.path.exists(j):
            p = f'{O}/e2e-{n}-{i}.jpg'; F.montage(g, p, numbered=True); r, c = F.ask(p, [x[0] for x in g]); cost += c; assert 'cells' in r, (n, i, r); json.dump(r, open(j, 'w'))
        for c in json.load(open(j))['cells']:
            q = dict(g)[c['cell']]; im = Image.open(q).convert('RGBA'); im.save(f'{G}/{n}-{c["cell"]}.png'); M[c['cell']] = conv(c['cell'], c, im)
    json.dump(M, open(f'{G}/{n}-marks.json', 'w')); miss = [f'{f}:{k}' for f, m in M.items() for k in ('neck', 'nearHand', 'farHand', 'nearShoulder', 'farShoulder', 'nearFoot', 'farFoot') if not m.get(k)]; return n, len(M), round(cost, 3), miss
if __name__ == '__main__':
    D = sys.argv[1]
    with ThreadPoolExecutor(4) as X:
        for r in X.map(lambda n: one(f'{D}/{n}', n), sys.argv[2:]): print(*r)
