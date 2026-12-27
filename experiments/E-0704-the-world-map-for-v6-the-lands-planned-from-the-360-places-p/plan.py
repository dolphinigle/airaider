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
KK = list(KING); X = xx + wx * 1.7; Y = yy + wy * 1.7
BIG = 2.6; size = [sum(BIG if q in MARKS else 1 for q in l['places']) + sum(h[3] ** 2 * .75 for h in HOMES.values() if h[0] == l['key']) for l in LANDS]
def grow(mask, mids, sizes, sy, its, drift):
    """a warped power diagram over mask: one region a middle, its share by sizes; sy > 1 makes the regions wider than high"""
    idx = np.flatnonzero(mask.ravel()); P = np.stack([X.ravel()[idx], Y.ravel()[idx]], 1); C = np.array(mids, float); n = len(C); want = np.array(sizes) / sum(sizes) * len(idx); w = np.zeros(n); q = np.array([1, sy])
    sub = P[::max(1, len(P) // 9000)]; ws = want * len(sub) / len(P); D = (((sub[:, None] - C[None]) * q) ** 2).sum(2)
    for it in range(its):
        a = np.argmin(D - w, 1); got = np.bincount(a, minlength=n); w += 12 * np.clip((ws - got) / ws, -1, 1) * (1 if it < its * .6 else .3)
        if drift and it % 3 == 0:
            for i in range(n):
                if got[i] > 5: C[i] = C[i] * (1 - drift) + sub[a == i].mean(0) * drift
            D = (((sub[:, None] - C[None]) * q) ** 2).sum(2)
    a = np.argmin((((P[:, None] - C[None]) * q) ** 2).sum(2) - w, 1); out = np.full(H * W, -1); out[idx] = a; out = out.reshape(H, W)
    for i in range(n):                                             # one piece each: strays join a neighbour
        g, m = nd.label(out == i)
        if m > 1: c = np.bincount(g.ravel()); c[0] = 0; out[(out == i) & (g != np.argmax(c))] = -2
    miss = out == -2
    if miss.any(): ix = nd.distance_transform_edt(out < 0, return_indices=True)[1]; out = np.where(miss, out[ix[0], ix[1]], out)
    return out, C
king, _ = grow(ground, [KING[k] for k in KK], [sum(size[i] for i, l in enumerate(LANDS) if l['owner'] == k) - (9 if k == 'isles' else 0) for k in KK], 1.75, 240, .02)
area = np.full((H, W), -1); C = np.array([l['at'] for l in LANDS], float)
for j, k in enumerate(KK):
    mine = [i for i, l in enumerate(LANDS) if l['owner'] == k]; r, c = grow(king == j, C[mine], [size[i] for i in mine], 1.2, 160, .03)
    for q, i in enumerate(mine): area[(r == q) & (king == j)] = i; C[i] = c[q]
isl = next(i for i, l in enumerate(LANDS) if l['key'] == 'isles'); area[isle] = isl; ground |= isle
for k0, x0, y0 in (('greycoast', 5, 37), ('cliffs', 6, 57)): area[isle & (np.hypot(xx - x0, yy - y0) < 4)] = next(i for i, l in enumerate(LANDS) if l['key'] == k0)
# plots: each land is cut into one plot a place (and its city); places by the sea take the plots on the coast
ids = np.zeros((H, W), int); spots = {}; homes = {}
sea = ~(land | isle); dsea = nd.distance_transform_edt(~sea) / S
wet = set(int(i) for i in range(360) if L[i]['land'] == 'Waterside')
for i, l in enumerate(LANDS):
    m = np.argwhere(area == i)
    if l['key'] == 'isles': ids[isle & (area == i) & (ids == 0)] = 328; m = np.argwhere((area == i) & (~isle | (np.hypot(xx - 87, yy - 82.5) < 9)))
    for o, (ld, x, y, r, t) in HOMES.items():
        if ld != l['key']: continue
        d = np.hypot(m[:, 1] / S - x, m[:, 0] / S - y); s = m[np.argmin(d + 9 * (dsea[m[:, 0], m[:, 1]] < r * .8))] / S; homes[o] = (float(s[1]), float(s[0]), r)
        c = np.hypot(m[:, 1] / S - s[1], m[:, 0] / S - s[0]) < r; ids[m[c, 0], m[c, 1]] = 1000 + list(HOMES).index(o); m = m[~c]
    if l['key'] in ('isles', 'greycoast', 'cliffs'): m = m[~isle[m[:, 0], m[:, 1]]]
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
edge0 = np.zeros((H, W), int)
assert len(spots) == 360, len(spots)
# landmarks keep clear of each other and of the cities: one that is too near changes plots with the freest small place of its own land
gap = lambda p, at: min([np.hypot(at[0] - v[0], at[1] - v[1]) for q, v in spots.items() if q in MARKS and q != p] + [np.hypot(at[0] - h[0], at[1] - h[1]) - h[2] + 3.3 for h in homes.values()])
for go in range(2):
    for l in LANDS:
        for p in l['places']:
            if p in MARKS and p not in SEA and gap(p, spots[p]) < 7.6:
                q = max((q for q in l['places'] if q not in MARKS and q not in SEA and (p not in wet or q in wet)), key=lambda q: gap(p, spots[q]), default=None)
                if q is not None and gap(p, spots[q]) > gap(p, spots[p]) + .6: a0, b0 = ids == p + 1, ids == q + 1; ids[a0], ids[b0] = q + 1, p + 1; spots[p], spots[q] = spots[q], spots[p]
kg = np.where(area >= 0, np.array([KK.index(l['owner']) for l in LANDS])[area], -1)
def edge(i, j):
    """the border between two kingdoms as one smooth line"""
    m = (kg == i) & nd.binary_dilation(kg == j, np.ones((3, 3))); g, n = nd.label(m, np.ones((3, 3)))
    if not n: return None
    m = g == np.argmax(np.bincount(g.ravel())[1:]) + 1; pts = [tuple(p) for p in np.argwhere(m)]; S0 = set(pts)
    def far(s):
        prev = {s: None}; q = [s]
        for u in q:
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v = (u[0] + dy, u[1] + dx)
                    if v in S0 and v not in prev: prev[v] = u; q.append(v)
        return q[-1], prev
    a0, _ = far(pts[0]); b0, prev = far(a0); path = []
    while b0 is not None: path.append(b0); b0 = prev[b0]
    path = np.array(path, float)[:, ::-1] / S
    return np.stack([nd.gaussian_filter1d(path[:, 0], 5, mode='nearest'), nd.gaussian_filter1d(path[:, 1], 5, mode='nearest')], 1) if len(path) > 12 else None
rivers, ridges, edges = [], [], []
for i, a0 in enumerate(KK):
    for j in range(i + 1, 9):
        e = edge(i, j)
        if e is None: continue
        kind = EDGE.get((a0, KK[j])) or EDGE.get((KK[j], a0)) or 'none'; edges.append([a0, KK[j], kind, len(e)])
        if kind == 'river':                                        # it runs on into the sea when the coast is near
            for end in (0, -1):
                x, y = e[end]; d = np.hypot(xx - x, yy - y) + 99 * ~sea; t = np.unravel_index(d.argmin(), d.shape)
                if d.min() < 5: e = np.vstack([[xx[t], yy[t]], e]) if end == 0 else np.vstack([e, [xx[t], yy[t]]])
            rivers.append(e[::2].round(2).tolist())
        elif kind == 'ridge': ridges.append(e[::2].round(2).tolist())
json.dump(dict(W=W, H=H, S=S, lands=[dict(l, at=[float(v) for v in C[i]]) for i, l in enumerate(LANDS)], worlds=WORLDS, homes={o: dict(at=homes[o], land=HOMES[o][0], line=HOMES[o][4]) for o in homes}, spots=spots, rivers=rivers, ridges=ridges, edges=edges, sea={p: v for p, v in SEA.items()}, seaOwner=SEA_OWNER, names={i: L[i]['name'] for i in range(360)}, concept={i: L[i]['concept'] for i in range(360)}, enemy={i: L[i]['enemy'] for i in range(360)}), open('raw/plan/world.json', 'w'))
Image.fromarray(np.dstack([ids // 256, ids % 256, area + 1]).astype('uint8')).save('raw/plan/ids.png'); np.savez_compressed('raw/plan/world.npz', ids=ids, area=area, ground=ground, sea=sea, lakes=lakes, edge=edge0)
print('land share', round((ground.sum()) / (W * H), 3)); g = np.bincount(ids[ids > 0].ravel()); s = g[1:361]; print('plot px', s.min(), int(np.median(s)), s.max(), 'empty', [L[i]['name'] for i in range(360) if s[i] < 60])
for j, k in enumerate(KK): y, x = np.nonzero((area >= 0) & (kg == j)); print(f"{k}: {x.min() / S:.0f}-{x.max() / S:.0f} x {y.min() / S:.0f}-{y.max() / S:.0f} = {(x.max() - x.min()) / S:.0f} x {(y.max() - y.min()) / S:.0f}, places {sum(len(l['places']) for l in LANDS if l['owner'] == k)}")
print(edges)
