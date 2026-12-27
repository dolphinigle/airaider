"""The plan of the world, from areas.py: land, coast, rivers, 32 lands with natural borders, one plot per place. Writes raw/plan/world.json, ids.png (R,G = place+1) and plan.png."""
import json, glob, sys, numpy as np
from scipy import ndimage as nd
from scipy.optimize import linear_sum_assignment
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from areas import *
S = 4; W, H = 160 * S, 90 * S; rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 4)
L = json.load(open(glob.glob('../E-0676*/locations.json')[0]))
yy, xx = np.mgrid[0:H, 0:W] / S
def noise(scale, seed):
    r = np.random.default_rng(seed); n = 0; a = 1
    for k in range(4):
        g = nd.gaussian_filter(r.standard_normal((H + 80, W + 80)), scale * S / 2 ** k)[40:-40, 40:-40]; n = n + a * g / g.std(); a *= .5
    return n / 1.6
n0, n1, wx, wy = noise(9, int(sys.argv[2]) if len(sys.argv) > 2 else 23), noise(3.5, 11), noise(4, 12), noise(4, 13)
# land: one continent, with a bay in the south for the Isles
f = 1.04 - (np.abs(xx - 80) / 73) ** 3.4 - (np.abs(yy - 43.5) / 38.5) ** 3.4 + n1 * .1 + n0 * .17 * np.clip(np.maximum(np.abs(xx - 80) / 73, np.abs(yy - 43.5) / 38.5) * 2 - .8, 0, 1)
for cx, cy in ((0, 0), (160, 0), (0, 90), (160, 90)): f -= 1.2 * np.clip(1.1 - np.hypot((xx - cx) / 21, (yy - cy) / 15), 0, 1)
f -= 1.1 * np.exp(-(((xx - 88) / 17) ** 2 + ((yy - 85) / 6.5) ** 2))           # the Isles' bay
f -= .75 * np.exp(-(((xx - 101) / 4.5) ** 2 + ((yy - 6) / 7) ** 2))                # the iceberg bay
f -= .6 * np.exp(-(((xx - 149) / 7) ** 2 + ((yy - 43) / 4) ** 2))                # the sunken city's bay
for x, y, a, b, h in ((12, 39, 12, 2.6, 1.3), (150, 57, 13, 2.4, 1.3), (46, 82, 4, 8, 1.2), (72, 4, 3.4, 8, 1.2), (131, 82, 4, 7, 1.1), (118, 4, 4, 6, 1.0), (156, 27, 8, 2.6, 1.0)): f -= h * np.exp(-(((xx - x - wx * 1.2) / a) ** 2 + ((yy - y - wy) / b) ** 2))   # gulfs
land = f > 0
lab, n = nd.label(land); big = np.argmax(np.bincount(lab.ravel())[1:]) + 1; land = nd.binary_fill_holes(lab == big)
isle = np.zeros_like(land)
for x, y, a, b in ISLES: isle |= ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2 + n1 * .18 < 1
land &= ~nd.binary_dilation(isle, iterations=5)
lakes = np.zeros_like(land)
for x, y, a, b in ((114, 53, 4.6, 2.7), (124, 54, 2.2, 1.5), (39, 53, 2.2, 1.3), (110, 22, 2.0, 1.2), (71, 36, 1.9, 1.2), (62, 74, 1.6, 1.0)): lakes |= ((xx - x) / a) ** 2 + ((yy - y) / b) ** 2 + n1 * .2 < 1
lakes &= land; ground = land & ~lakes
if 'shape' in sys.argv:
    for y in range(4, H, 12): print(''.join('~' if lakes[y, x] else '#' if land[y, x] else 'o' if isle[y, x] else '.' for x in range(2, W, 6)))
    sys.exit()
# the lands: a warped power diagram whose sizes follow the number of places
k = len(LANDS); X = xx + wx * 1.5; Y = yy + wy * 1.5; idx = np.flatnonzero(ground.ravel()); P = np.stack([X.ravel()[idx], Y.ravel()[idx]], 1)
C = np.array([l['at'] for l in LANDS]); BIG = 3.4; own = [sum(BIG if q in MARKS else 1 for q in l['places']) + sum(h[3] ** 2 * .75 for h in HOMES.values() if h[0] == l['key']) for l in LANDS]
want = np.array(own) / sum(own) * len(idx); w = np.zeros(k); D = ((P[:, None] - C[None]) ** 2).sum(2)
for it in range(240):
    a = np.argmin(D - w, 1); got = np.bincount(a, minlength=k); w += 14 * np.clip((want - got) / want, -1, 1) * (1 if it < 150 else .3)
    if it % 3 == 0:                                            # each middle drifts a little to its land's own middle
        for i in range(k):
            if got[i] > 50: C[i] = C[i] * .97 + P[a == i].mean(0) * .03
        D = ((P[:, None] - C[None]) ** 2).sum(2)
area = np.full(H * W, -1); area[idx] = a; area = area.reshape(H, W)
for i in range(k):                                             # one piece each: strays join a neighbour
    q, m = nd.label(area == i)
    if m > 1: c = np.bincount(q.ravel()); c[0] = 0; area[(area == i) & (q != np.argmax(c))] = -2
miss = area == -2
if miss.any(): ix = nd.distance_transform_edt(area < 0, return_indices=True)[1]; area = np.where(miss, area[ix[0], ix[1]], area)
isl = next(i for i, l in enumerate(LANDS) if l['key'] == 'isles'); area[isle] = isl; ground |= isle
# plots: each land is cut into one plot a place (and its city); places by the sea take the plots on the coast
ids = np.zeros((H, W), int); spots = {}; homes = {}
sea = ~(land | isle); dsea = nd.distance_transform_edt(~sea) / S
wet = set(int(i) for i in range(360) if L[i]['land'] == 'Waterside')
for i, l in enumerate(LANDS):
    m = np.argwhere(area == i)
    if l['key'] == 'isles': ids[isle & (ids == 0)] = 328; m = np.argwhere((area == i) & (~isle | (np.hypot(xx - 87, yy - 82.5) < 9)))
    for o, (ld, x, y, r, t) in HOMES.items():
        if ld != l['key']: continue
        d = np.hypot(m[:, 1] / S - x, m[:, 0] / S - y); s = m[np.argmin(d + 9 * (dsea[m[:, 0], m[:, 1]] < r * .8))] / S; homes[o] = (float(s[1]), float(s[0]), r)
        c = np.hypot(m[:, 1] / S - s[1], m[:, 0] / S - s[0]) < r; ids[m[c, 0], m[c, 1]] = 1000 + list(HOMES).index(o); m = m[~c]
    if l['key'] == 'isles': m = m[~isle[m[:, 0], m[:, 1]]]
    pl = [q for q in l['places'] if q != 327]; n = len(pl); cap = np.array([BIG if q in MARKS else 1. for q in pl]); Q = m[:: max(1, len(m) // 1500)].astype(float); best = -1
    for go in range(6):
        c = Q[rng.choice(len(Q), n, replace=False)]; ww = np.zeros(n)
        for it in range(70):
            a = np.argmin(((Q[:, None] - c[None]) ** 2).sum(2) - ww, 1); g = np.bincount(a, minlength=n); want1 = cap / cap.sum() * len(Q); ww += 9 * np.clip((want1 - g) / want1, -1.5, 1) * S * cap ** .5
            for j in range(n):
                if g[j]: c[j] = Q[a == j].mean(0)
                else: c[j] = Q[rng.integers(len(Q))]; ww[j] = 0
        sc = (g / want1).min()
        if sc > best: best, bc, bw = sc, c.copy(), ww.copy()
        if best > .7: break
    c, ww = bc, bw
    a = np.argmin(((m[:, None].astype(float) - c[None]) ** 2).sum(2) - ww, 1)
    mid = np.array([m[a == j][np.argmin(((m[a == j] - m[a == j].mean(0)) ** 2).sum(1))] if (a == j).any() else c[j] for j in range(n)]).astype(int)
    ds = np.array([dsea[m[a == j, 0], m[a == j, 1]].min() if (a == j).any() else 9 for j in range(n)])
    for j in range(n):                                          # a landmark stands at the roomiest point of its plot
        if cap[j] > 1: k0 = a == j; t = np.zeros((H, W), bool); t[m[k0, 0], m[k0, 1]] = 1; dd = nd.distance_transform_edt(t); mid[j] = np.unravel_index(np.argmax(dd), dd.shape)
    cost = np.array([[min(ds[j], 9) if p in wet else 1.2 * (ds[j] < 1) for j in range(n)] for p in pl]) + 99. * np.array([[(p in MARKS) != (cap[j] > 1) for j in range(n)] for p in pl]) + rng.random((n, n)) * .5
    for p, j in zip(*linear_sum_assignment(cost)): pid = pl[p]; ids[m[a == j, 0], m[a == j, 1]] = pid + 1; spots[pid] = (float(mid[j][1] / S), float(mid[j][0] / S))
spots[327] = (83.5, 81.5)
for p, (x, y, r) in SEA.items(): ids[(np.hypot(xx - x, yy - y) < r) & (area < 0) | (np.hypot(xx - x, yy - y) < r) & isle] = p + 1; spots[p] = (x, y)
cornerd = {'sky': (0, 0), 'night': (160, 0), 'hell': (0, 90), 'fairy': (160, 90)}; edge = np.zeros((H, W), int)
for q, wd in enumerate(WORLDS):
    cx, cy = cornerd[wd['key']]; rr = np.hypot((xx - cx) / 29, (yy - cy) / 21.5) + n1 * .03; m = np.argwhere((rr < 1) & ~ground & (ids == 0)); edge[m[:, 0], m[:, 1]] = q + 1
    n = len(wd['places']); c = m[rng.choice(len(m), n, replace=False)].astype(float)
    for it in range(60):
        a = np.argmin(((m[:, None] - c[None]) ** 2).sum(2), 1); c = np.array([m[a == j].mean(0) if (a == j).any() else c[j] for j in range(n)])
    for j, p in enumerate(wd['places']): ids[m[a == j, 0], m[a == j, 1]] = p + 1; spots[p] = (float(c[j][1] / S), float(c[j][0] / S))
assert len(spots) == 360, len(spots)
# landmarks keep clear of each other and of the cities: one that is too near changes plots with the freest small place of its own land
gap = lambda p, at: min([np.hypot(at[0] - v[0], at[1] - v[1]) for q, v in spots.items() if q in MARKS and q != p] + [np.hypot(at[0] - h[0], at[1] - h[1]) - h[2] + 3.3 for h in homes.values()])
for go in range(2):
    for l in LANDS:
        for p in l['places']:
            if p in MARKS and p not in SEA and gap(p, spots[p]) < 7.6:
                q = max((q for q in l['places'] if q not in MARKS and q not in SEA and (p not in wet or q in wet)), key=lambda q: gap(p, spots[q]), default=None)
                if q is not None and gap(p, spots[q]) > gap(p, spots[p]) + .6: a0, b0 = ids == p + 1, ids == q + 1; ids[a0], ids[b0] = q + 1, p + 1; spots[p], spots[q] = spots[q], spots[p]
RIVERS = [[(66, 44), (60, 50), (63, 57), (69, 63), (73, 70), (80, 77)], [(108, 40), (116, 46), (124, 48), (131, 51), (139, 49), (150, 50)], [(62, 24), (50, 27), (38, 29), (27, 30), (17, 30)], [(43, 40), (40, 47), (38, 53), (30, 58), (22, 62)], [(118, 32), (113, 25), (109, 20), (106, 14), (104, 8)], [(97, 55), (106, 56), (113, 55), (124, 54), (133, 53)]]
def smooth(p):
    p = np.array(p, float)
    for _ in range(3): q = np.empty((2 * len(p), 2)); q[0::2] = np.vstack([p[:1], .75 * p[:-1] + .25 * p[1:]])[: len(p)]; q[1::2] = np.vstack([.25 * p[:-1] + .75 * p[1:], p[-1:]]); p = q
    return p
json.dump(dict(W=W, H=H, S=S, lands=[dict(l, at=[float(v) for v in C[i]]) for i, l in enumerate(LANDS)], worlds=WORLDS, homes={o: dict(at=homes[o], land=HOMES[o][0], line=HOMES[o][4]) for o in homes}, spots=spots, rivers=[smooth(r).round(2).tolist() for r in RIVERS], sea={p: v for p, v in SEA.items()}, seaOwner=SEA_OWNER, names={i: L[i]['name'] for i in range(360)}, concept={i: L[i]['concept'] for i in range(360)}, enemy={i: L[i]['enemy'] for i in range(360)}), open('raw/plan/world.json', 'w'))
Image.fromarray(np.dstack([ids // 256, ids % 256, area + 1]).astype('uint8')).save('raw/plan/ids.png'); np.savez_compressed('raw/plan/world.npz', ids=ids, area=area, ground=ground, sea=sea, lakes=lakes, edge=edge)
print('land share', round((ground.sum()) / (W * H), 3)); g = np.bincount(ids[ids > 0].ravel()); s = g[1:361]; print('plot px', s.min(), int(np.median(s)), s.max(), 'empty', [L[i]['name'] for i in range(360) if s[i] < 60])
for i, l in enumerate(LANDS): print(l['key'], int((area == i).sum()), int(want[i]), C[i].round(), end='; ')
