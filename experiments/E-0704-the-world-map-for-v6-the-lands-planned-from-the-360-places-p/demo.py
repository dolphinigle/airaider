"""demo.py: the places on the painted map as shapes for the page (from places.py's map.npz and map.json) -> raw/plan/demo.json. Units: tenths of a map unit (1600 x 900)."""
import json, re, glob, numpy as np
from scipy import ndimage as nd
from areas import *
z = np.load('raw/plan/map.npz'); M = json.load(open('raw/plan/map.json')); DES = json.load(open('raw/plan/design.json')); KEYS = ['tribes', 'jarldom', 'woods', 'kingdom', 'throne', 'empire', 'horde', 'isles', 'bazaar']; LK = [l['key'] for l in LANDS]
wm = open('../../v5/src/engine/data/worldmap.ts').read(); BON = {k: (u.strip('\'"'), d.strip('\'"')) for k, u, d in re.findall(r"(\w+): \{ name: '[^']+', up: ('[^']+'|\"[^\"]+\"), down: ('[^']+'|\"[^\"]+\")", wm)} | dict(wasteland=('Mine', 'Farm')); BN = dict(plains='Plains', wasteland='Wasteland', forest='Forest', jungle='Jungle', riverlands='Riverlands', savanna='Savanna', hills='Hills', mountains='Mountains', waterside='Coast', marsh='Marsh', taiga='Snowy pine forest', tundra='Snow and ice', desert='Desert', volcanic='Volcanic')
def thin(p, eps):   # Douglas-Peucker
    if len(p) < 3: return p
    a, b = p[0], p[-1]; ab = b - a; n = np.hypot(*ab); d = np.abs(ab[0] * (p[:, 1] - a[1]) - ab[1] * (p[:, 0] - a[0])) / n if n > 1e-6 else np.hypot(*(p - a).T); i = d.argmax()
    return np.vstack([thin(p[:i + 1], eps)[:-1], thin(p[i:], eps)]) if d[i] > eps else np.array([a, b])
def rings(q):   # marching squares at .5: closed rings of (x, y)
    b = q > .5; c = b[:-1, :-1] * 1 + b[:-1, 1:] * 2 + b[1:, 1:] * 4 + b[1:, :-1] * 8; nx = {}; f = lambda u, v: (.5 - u) / (v - u) if v != u else .5
    for y, x in np.argwhere((c > 0) & (c < 15)):
        e = {0: (x + f(q[y, x], q[y, x + 1]), y), 1: (x + 1, y + f(q[y, x + 1], q[y + 1, x + 1])), 2: (x + f(q[y + 1, x], q[y + 1, x + 1]), y + 1), 3: (x, y + f(q[y, x], q[y + 1, x]))}; k = {0: ('h', y, x), 1: ('v', y, x + 1), 2: ('h', y + 1, x), 3: ('v', y, x)}
        for a, z_ in {1: [(3, 0)], 2: [(0, 1)], 3: [(3, 1)], 4: [(1, 2)], 5: [(3, 0), (1, 2)], 6: [(0, 2)], 7: [(3, 2)], 8: [(2, 3)], 9: [(2, 0)], 10: [(0, 1), (2, 3)], 11: [(2, 1)], 12: [(1, 3)], 13: [(1, 0)], 14: [(0, 3)]}[int(c[y, x])]: nx[k[a]] = (k[z_], e[a])
    while nx:
        k0 = k = next(iter(nx)); o = []
        while k in nx: k, p = nx.pop(k); o.append(p)
        o.append(o[0]); yield np.array(o, float)
def shape(m, s, eps, least=60):
    ys, xs = np.nonzero(m)
    if not len(ys): return ''
    y0, x0 = max(0, ys.min() - 12), max(0, xs.min() - 12); q = np.pad(m[y0:ys.max() + 13, x0:xs.max() + 13], 6, mode='constant'); q = nd.gaussian_filter(q.astype(float), s); o = ''
    for p in rings(q):
        if len(p) < 8 or abs(np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1])) / 2 < least: continue
        h = len(p) // 2; t = np.vstack([thin(p[:h + 1], eps)[:-1], thin(p[h:], eps)]) + [x0 - 6 + .5, y0 - 6 + .5]; o += 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y in t[:-1]) + 'Z'
    return o
def calm(m, r=4):   # no thin spikes on a place's ground
    y, x = np.nonzero(m); s = (slice(max(0, y.min() - 9), y.max() + 10), slice(max(0, x.min() - 9), x.max() + 10)); q = np.pad(m[s], 9); q = nd.distance_transform_edt(~(nd.distance_transform_edt(q) > r)) < r; o = np.zeros_like(m); o[s] = q[9:-9, 9:-9]; return o if o.sum() > .7 * m.sum() else m
own, area, ids, sea = z['own'], z['area'], z['ids'], z['sea']; land = area >= 0; MARK = set(map(int, M['box'])); T = {p['n']: p for p in DES['places']}
L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); names = [L[i]['name'] for i in range(360)]; DP = {i: DES['places'][i] for i in range(360)}; assert all(DP[i]['n'] == names[i] for i in range(360))
SHORT = dict(FL.MARK) | {166: 'Slave market', 167: 'Prison castle'}
K = {}
for i, k in enumerate(KEYS):
    m = (own == i) & land; isle = np.isin(ids - 1, [p for p, o in SEA_OWNER.items()]); m &= ~nd.binary_dilation(isle, iterations=2); m = nd.distance_transform_edt(~(nd.distance_transform_edt(m) > 7)) < 7; g, n = nd.label(m); c = np.bincount(g.ravel()); c[0] = 0; m &= (c > 500)[g]   # the mainland and its real islands; a landmark in the sea has only its own outline
    g, n = nd.label(m); c = np.bincount(g.ravel()); c[0] = 0; core = g == c.argmax(); d = nd.distance_transform_edt(core); ys, xs = np.nonzero(m & (nd.distance_transform_edt(~core) < 60)); q = DES['kings'][k]; yy, xx = np.nonzero(d > .8 * d.max()); K[k] = dict(n=q['n'], c=q['c'], p=shape(m, 3, .9), x=round(float(xx.mean())), y=round(float(yy.mean())), b=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())])
def bonus(b): return f'{BON[b][0]} +10%, {BON[b][1]} −10%' if b in BON else 'no bonus'
LA = [dict(k=l['owner'], n=DES['lands'][i]['n'], b=BN[l['biome']], o=bonus(l['biome']), c=int(l['key'] in CITY), p=shape(area == i, 3 if l['key'] in CITY else 2, .8, 300)) if (area == i).any() else None for i, l in enumerate(LANDS)]
P = [dict(n=names[i], s=SHORT.get(i) or re.sub('^The ', '', names[i]), d=DP[i]['d'], m=int(i in MARK), k=M['king'][str(i)], l=LK.index(M['land'][str(i)]) if str(i) in M['land'] else -1, x=round(M['spots'][str(i)][0] * 10), y=round(M['spots'][str(i)][1] * 10), h=round((M['box'][str(i)][3] - M['box'][str(i)][1]) * 5) if str(i) in M['box'] else 0, p=shape(calm(ids == i + 1), 1.6, .7, 20)) for i in range(360)]
for i, p in enumerate(P):   # a name stands on its own ground
    if ids[min(899, p['y']), min(1599, p['x'])] != i + 1 and (ids == i + 1).any(): m = np.pad(ids == i + 1, 1); j = np.unravel_index(nd.distance_transform_edt(m).argmax(), m.shape); p['x'], p['y'], p['h'] = int(j[1] - 1), int(j[0] - 1), 0; print('name moved onto its ground:', p['n'])
for p in P:   # a kingdom's close up takes in its places at sea
    if p['l'] < 0: b = K[p['k']]['b']; n_ = [int(v) for v in re.findall(r'-?\d+', p['p'])]; b[:] = [max(0, min(b[0], *n_[::2])), max(0, min(b[1], *n_[1::2])), min(1600, max(b[2], *n_[::2])), min(900, max(b[3], *n_[1::2]))]
for i, p in enumerate(P): assert ids[min(899, p['y']), min(1599, p['x'])] == i + 1, p['n']   # every place's point lies on its own ground
open('points.txt', 'w').write('place | name | point x,y on the map (0 to 160, 0 to 90); the quest line from the fort ends here\n' + ''.join(f"{i} | {p['n']} | {p['x'] / 10:.1f},{p['y'] / 10:.1f}\n" for i, p in enumerate(P)))
HOME = min((i for i, p in enumerate(P) if not p['m'] and p['k'] == 'kingdom' and p['l'] >= 0 and not LA[p['l']]['c']), key=lambda i: np.hypot(P[i]['x'] - K['kingdom']['x'], P[i]['y'] - K['kingdom']['y'])); print('sample fort at', P[HOME]['n'])
json.dump(dict(f=HOME, k=K, l=LA, p=P), open('raw/plan/demo.json', 'w'), ensure_ascii=False, separators=(',', ':')); import os; print(os.path.getsize('raw/plan/demo.json') >> 10, 'KB; no shape', [p['n'] for p in P if not p['p']]); print({k: (v['n'], v['c'], v['b']) for k, v in K.items()}); print([l['n'] for l in LA if l and l['c']])
