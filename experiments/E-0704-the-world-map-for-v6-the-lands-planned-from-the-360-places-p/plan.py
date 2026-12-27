"""The plan of the world, from areas.py: land, coast, rivers, 32 lands with natural borders, one plot per place. Writes raw/plan/world.json, ids.png (R,G = place+1) and plan.png."""
import json, glob, re, sys, numpy as np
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
f = 1.09 - (np.abs(xx - 80) / 73) ** 3.4 - (np.abs(yy - 43.5) / 38.5) ** 3.4 + n1 * .1 + n0 * .17 * np.clip(np.maximum(np.abs(xx - 80) / 73, np.abs(yy - 43.5) / 38.5) * 2 - .8, 0, 1)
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
ground = land.copy(); lakes = np.zeros_like(land)
if 'shape' in sys.argv:
    for y in range(4, H, 12): print(''.join('~' if lakes[y, x] else '#' if land[y, x] else 'o' if isle[y, x] else '.' for x in range(2, W, 6)))
    sys.exit()
# the lands: a warped power diagram whose sizes follow the number of places
KK = list(KING); X = xx + wx * 1.7; Y = yy + wy * 1.7
size = [sum((R[q] + GAPC / 2) ** 2 for q in l['places']) * 1.4 + 3.6 if l['key'] in CITY else sum((R[q] + (GAP if q in FL.MARK else GAP0) / 2) ** 2 + .8 for q in l['places']) for l in LANDS]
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
king, _ = grow(ground, [KING[k] for k in KK], [sum(size[i] for i, l in enumerate(LANDS) if l['owner'] == k) - (28 if k == 'isles' else 0) for k in KK], 1.75, 240, .02)
SHORE = dict(jarldom=8, isles=5.2, greycoast=5.2, cliffs=5.2); dshore = nd.distance_transform_edt(land) / S
kg0 = king; area = np.full((H, W), -1); C = np.array([l['at'] for l in LANDS], float)
for j, k in enumerate(KK):
    mine = [i for i, l in enumerate(LANDS) if l['owner'] == k]; me = king == j
    for i in [i for i in mine if LANDS[i]['key'] in CITY and LANDS[i]['key'] != 'harbourcity']:            # a great city: one round piece, well inside its kingdom (two are ports)
        rr = (size[i] * 3.46 / 3.14) ** .5; b = nd.distance_transform_edt(king == j) / S; kb = nd.distance_transform_edt(~((kg0 >= 0) & (kg0 != j))) / S; port = LANDS[i]['key'] in ('jarltown', 'canal'); e = np.hypot(xx - LANDS[i]['at'][0], yy - LANDS[i]['at'][1]) + 20 * np.clip(rr + 1.5 - kb, 0, 9) + (12 * np.abs(b - rr * .75) if port else 20 * np.clip(rr + .8 - b, 0, 9))
        e[~me] = 1e9; y0, x0 = np.unravel_index(e.argmin(), e.shape); d = np.hypot(xx - x0 / S, yy - y0 / S) + n1 * .28; t = me & (d < rr); area[t] = i; me &= ~nd.binary_dilation(t, iterations=0 or 1); C[i] = x0 / S, y0 / S
    me = (king == j) & (area < 0)
    for i in [i for i in mine if LANDS[i]['key'] in SHORE]:           # a coast land is a strip along the beach, never inland
        t = me & (dshore < SHORE[LANDS[i]['key']] + n1 * .5); d = np.hypot(xx - LANDS[i]['at'][0], yy - LANDS[i]['at'][1]); want = size[i] / sum(size[z] for z in mine) * (king == j).sum(); v = np.sort(d[t]); t &= d <= v[min(len(v) - 1, int(want))]
        g, m = nd.label(t); t = g == np.argmax(np.bincount(g.ravel())[1:]) + 1; area[t] = i; me &= ~t
        g, m = nd.label(me); big1 = np.argmax(np.bincount(g.ravel())[1:]) + 1; rest = me & (g != big1); area[rest] = i; me &= ~rest
    mine = [i for i in mine if LANDS[i]['key'] not in SHORE and LANDS[i]['key'] not in CITY]; r, c = grow(me, C[mine], [size[i] for i in mine], 1.2, 160, .03)
    for q, i in enumerate(mine): area[(r == q) & me] = i; C[i] = c[q]
isl = next(i for i, l in enumerate(LANDS) if l['key'] == 'isles'); area[isle] = isl; ground |= isle; area[isle & (np.hypot(xx - 88, yy - 82.5) < 9)] = next(i for i, l in enumerate(LANDS) if l['key'] == 'harbourcity')
for k0, x0, y0 in (('greycoast', 5, 37), ('cliffs', 6, 57)): area[isle & (np.hypot(xx - x0, yy - y0) < 4)] = next(i for i, l in enumerate(LANDS) if l['key'] == k0)
kg = np.where(area >= 0, np.array([KK.index(l['owner']) for l in LANDS])[area], -1)
# where each stands: every place in turn moves to the best spot of its land, until all keep clear of each other, the borders, the cities and the coast
sea = ~(land | isle); B = 2; g0 = (slice(1, None, B), slice(1, None, B)); GX, GY = xx[g0].ravel(), yy[g0].ravel(); ga = area[g0].ravel()
far = lambda m: nd.distance_transform_edt(~m) / S
dsea = far(sea)[g0].ravel(); dland = far(~sea)[g0].ravel(); rimk = np.zeros_like(land); rimk[:, 1:] |= (kg[:, 1:] != kg[:, :-1]) & (kg[:, 1:] >= 0) & (kg[:, :-1] >= 0); rimk[1:] |= (kg[1:] != kg[:-1]) & (kg[1:] >= 0) & (kg[:-1] >= 0); dk = far(rimk)[g0].ravel()
tok = {k: far(kg == j)[g0].ravel() for j, k in enumerate(KK)}
ridge = np.zeros_like(land)
for (a0, b0), v in EDGE.items():
    if v == 'ridge': ridge |= nd.binary_dilation(kg == KK.index(a0), iterations=2) & nd.binary_dilation(kg == KK.index(b0), iterations=2)
dr = far(ridge)[g0].ravel(); homes = {}
MK = np.array([q in FL.MARK for q in range(360)]); place = {q: i for i, l in enumerate(LANDS) for q in l['places']}; FIX = {113, 243, 324, 320, 328}; ALL = list(range(360)); RR = np.array([R[q] for q in ALL]); kind = np.array([[bool(re.search(v, LOOK[q])) for v in KINDS.values()] for q in ALL])
mood = np.array([1 if q in GENTLE else -1 if q in GRIM else 0 for q in ALL]); KD = kind = kind & MK[:, None]; mood = mood * MK; base, cand = {}, {}; ci = [i for i, l in enumerate(LANDS) if l['key'] in CITY]; dcity = far(np.isin(area, ci))[g0].ravel(); dedge = {i: far(area != i)[g0].ravel() for i in ci}
CT = np.array([INCITY.get(q, '') for q in ALL]); GP = np.where((CT[:, None] == CT[None]) & (CT[:, None] != ''), GAPC, np.where(MK[:, None] & MK[None], GAP, GAP0))
for q in ALL:
    r, st = R[q], SITE[q]
    if q in FIX: continue
    if q in SEA: x, y, _ = SEA[q]; c = np.flatnonzero((ga < 0) & (dland > .5) & (np.hypot(GX - x, GY - y) < 9)); e = 40 * np.clip(r + .7 - dland[c], 0, 9) ** 2 + .1 * np.hypot(GX[c] - x, GY[c] - y) + 40 * np.clip(r + .5 - np.minimum.reduce([GX[c], GY[c], 160 - GX[c], 90 - GY[c]]), 0, 9) ** 2
    else:
        c = np.flatnonzero(ga == place[q]); e = 25 * np.clip(r + 1.15 - dk[c], 0, 9) ** 2
        e += 12 * np.clip(dsea[c] - 1.5, 0, 9) ** 2 + 25 * np.clip(1. - dsea[c], 0, 9) ** 2 if st == 'coast' else 25 * np.clip(r + .45 - dsea[c], 0, 9) ** 2
        if st == 'ridge': e += 1.5 * np.clip(dr[c] - r - 1.6, 0, 9) ** 2
        if st.startswith('edge:'): e += .6 * np.clip(tok[st[5:]][c] - r - 2, 0, 12) ** 2
        for o, s in SEAT.items():
            if s == q and q not in INCITY: e += .12 * np.hypot(GX[c] - HOMES[o][1], GY[c] - HOMES[o][2])
        if q in INCITY: e = 16 * np.clip(r * .95 - dedge[place[q]][c], 0, 9) ** 2 + (12 * np.clip(dsea[c] - 2.2, 0, 9) ** 2 if st == 'coast' else 0)
        else: e += 25 * np.clip(r + .7 - dcity[c], 0, 9) ** 2
    cand[q], base[q] = c, e
def run(seed):
    g = np.random.default_rng(seed); P = np.array([(SEA[q][0], SEA[q][1]) if q in FIX else (GX[c := g.choice(cand[q])], GY[c]) for q in ALL], float); near = {q: int(SITE[q][5:]) for q in ALL if SITE[q].startswith('near:')}
    for it in range(26):
        w = min(1, .15 + it / 12)
        for q in g.permutation(list(cand)):
            c = cand[q]; cx, cy = GX[c], GY[c]; o = np.flatnonzero((np.abs(P[:, 0] - cx.mean()) < np.ptp(cx) / 2 + 9) & (np.abs(P[:, 1] - cy.mean()) < np.ptp(cy) / 2 + 9)); o = o[o != q]
            d = np.hypot(cx[:, None] - P[o, 0], cy[:, None] - P[o, 1]); e = base[q] + (30 * w * np.clip(R[q] + RR[o] + GP[q, o] - d, 0, 9) ** 2 + 1.2 * np.exp(-d / 3)).sum(1)
            s = (kind[o] & kind[q]).any(1)
            if s.any(): e = e + .5 * np.clip(9 - d[:, s], 0, 9).sum(1) / 3
            s = mood[o] * mood[q] < 0
            if s.any(): e = e + 1.1 * np.clip(7.5 - d[:, s], 0, 9).sum(1)
            if q in FL.OTHER and not q in near:
                for v in FL.OTHER:
                    if v != q and FL.OTHER[v] == FL.OTHER[q]: e = e + .5 * np.clip(np.hypot(cx - P[v, 0], cy - P[v, 1]) - 2.8, 0, 30)
            if q in near: n = P[near[q]]; e = e + 8 * np.clip(np.hypot(cx - n[0], cy - n[1]) - R[q] - R[near[q]] - GAP - .8, 0, 30) ** 2
            for a0, b0 in near.items():
                if b0 == q: n = P[a0]; e = e + 8 * np.clip(np.hypot(cx - n[0], cy - n[1]) - R[q] - R[a0] - GAP - .8, 0, 30) ** 2
            e = e + g.random(len(c)) * .3 * (1 - w); b = e.argmin(); P[q] = cx[b], cy[b]
    D = np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1]) - RR[:, None] - RR[None]; D[np.arange(360), np.arange(360)] = 99; return P, D
from multiprocessing import Pool
SAME = (CT[:, None] == CT[None]) & (CT[:, None] != '')
def clear(D): E = (D + 9 * SAME)[np.ix_(MK, MK)]; return E.min(1)
def score(D): return (np.clip(1.6 - clear(D), 0, 9) ** 2).sum() + (np.clip(.4 - D.min(1), 0, 9) ** 2).sum()
if 'keep' not in sys.argv:
  with Pool(3) as pool: tries = pool.map(run, range(3))
  P, D = min(tries, key=lambda t: score(t[1])); print('tries', [float(round(score(t[1]), 2)) for t in tries]); np.save('raw/plan/P.npy', P)
else:                                                              # 'keep': only the rivers, plots and files anew
  P = np.load('raw/plan/P.npy'); D = np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1]) - RR[:, None] - RR[None]; D[np.arange(360), np.arange(360)] = 99
spots = {q: (float(P[q, 0]), float(P[q, 1])) for q in ALL}; homes = {o: (*spots[q], R[q]) for o, q in SEAT.items()}
# its own lake for each that needs one
LK = [q for q in ALL if SITE[q] == 'lake']
for q in LK: x, y = spots[q]; lakes |= ((xx - x) / 2.35) ** 2 + ((yy - y) / 1.75) ** 2 + n1 * .13 < 1
lakes &= land
# plots: what the pointer finds, the ground nearest to each place in its own land
ids = np.zeros((H, W), int)
for i, l in enumerate(LANDS):
    m = np.argwhere(area == i); pl = np.array([q for q in l['places']]); d = np.stack([np.hypot(m[:, 1] / S - spots[q][0], m[:, 0] / S - spots[q][1]) - R[q] for q in pl], 1); ids[m[:, 0], m[:, 1]] = pl[d.argmin(1)] + 1
for q in SEA: x, y = spots[q]; ids[(np.hypot(xx - x, yy - y) < R[q] + .5) & ((area < 0) | isle)] = q + 1
edge0 = np.zeros((H, W), int)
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
# inland rivers: through the places that stand on one, down to the sea or a border river, round everything else
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
def route(cost, a, ends):
    c = cost[::2, ::2]; h, w = c.shape; n = np.arange(h * w).reshape(h, w); I, J, V = [], [], []
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        u = (slice(0, h - dy), slice(max(0, -dx), w - max(0, dx))); v = (slice(dy, h), slice(max(0, dx), w + min(0, dx))); s = (c[u] + c[v]) / 2 * np.hypot(dy, dx); I += [n[u].ravel(), n[v].ravel()]; J += [n[v].ravel(), n[u].ravel()]; V += [s.ravel(), s.ravel()]
    t = n[min(a[0] // 2, h - 1), min(a[1] // 2, w - 1)]; d, pre = dijkstra(coo_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), (h * w, h * w)).tocsr(), indices=t, return_predecessors=True)
    e = np.flatnonzero(nd.maximum_filter(ends, 3)[::2, ::2].ravel()); k = e[d[e].argmin()]; path = []
    while k >= 0: path.append(((k % w) / 2, (k // w) / 2)); k = pre[k]
    return np.array(path[::-1], float)
sink = sea.copy(); streams = []
for e in rivers:
    for x, y in e: sink[min(int(y * S), H - 1), min(int(x * S), W - 1)] = 1
rp = [q for q in ALL if SITE[q] == 'river']
for k in KK:
    todo = [q for q in rp if LANDS[place[q]]['owner'] == k]; cost = 1 + 60. * rimk + 0 * xx
    for q in ALL:
        dq = np.hypot(xx - spots[q][0], yy - spots[q][1])
        if q not in todo: cost += 40 * (dq < R[q] + .25) + 6 * (dq < R[q] + .6)
    for h in (): cost += 40 * (np.hypot(xx - h[0], yy - h[1]) < h[2] + .3)
    cost += 30 * (np.isin(area, ci) & ~np.isin(area, [place[q] for q in todo]))
    cost += 200 * (kg != KK.index(k)) * ~sink; cost += 1.5 * np.clip(n1, -1, 1) + 1.5; dsk = far(sink)
    todo.sort(key=lambda q: dsk[int(spots[q][1] * S), int(spots[q][0] * S)]); own = sink.copy()
    for q in todo:                                                  # the one nearest the water first; the next flows into it when that is shorter
        at = (int(spots[q][1] * S), int(spots[q][0] * S)); r = route(cost, at, own); src = (kg == KK.index(k)) & (np.abs(np.hypot(xx - spots[q][0], yy - spots[q][1]) - 6.5) < .4) & (dsk > dsk[at] + 1.5)
        if not src.any():                                           # no higher ground: it comes from the side away from where it flows to
            t = r[min(len(r) - 1, 12)] - np.array(spots[q]); src = (kg == KK.index(k)) & (np.abs(np.hypot(xx - spots[q][0], yy - spots[q][1]) - 5.5) < .5) & (((xx - spots[q][0]) * t[0] + (yy - spots[q][1]) * t[1]) < -.3 * 5.5 * np.hypot(*t)) & ~sink
        up = route(cost, at, src) if src.any() else r[:1]
        line = np.vstack([up[::-1], r[1:]]) if len(up) > 1 else r
        own_before = own.copy()
        for x, y in r: own[int(y * S), int(x * S)] = 1
        pass
        line = np.stack([nd.gaussian_filter1d(line[:, 0], 3, mode='nearest'), nd.gaussian_filter1d(line[:, 1], 3, mode='nearest')], 1); hit = np.argwhere(own_before)[::1]; k0 = np.hypot(hit[:, 1] / S - line[-1, 0], hit[:, 0] / S - line[-1, 1]).argmin(); line = np.vstack([line, [[hit[k0, 1] / S, hit[k0, 0] / S]]]); streams.append(np.vstack([line[:-1:2], line[-1:]]).round(2).tolist())
json.dump(dict(streams=streams, W=W, H=H, S=S, lands=[dict(l, at=[float(v) for v in C[i]]) for i, l in enumerate(LANDS)], worlds=WORLDS, homes={o: dict(at=homes[o], land=HOMES[o][0], line=HOMES[o][4]) for o in homes}, spots=spots, rivers=rivers, ridges=ridges, edges=edges, sea={p: v for p, v in SEA.items()}, seaOwner=SEA_OWNER, names={i: L[i]['name'] for i in range(360)}, concept={i: L[i]['concept'] for i in range(360)}, enemy={i: L[i]['enemy'] for i in range(360)}), open('raw/plan/world.json', 'w'))
Image.fromarray(np.dstack([ids // 256, ids % 256, area + 1]).astype('uint8')).save('raw/plan/ids.png'); np.savez_compressed('raw/plan/world.npz', ids=ids, area=area, ground=ground, sea=sea, lakes=lakes, edge=edge0)
dm = np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1]); print('gentle beside grim', [(i, j) for i in ALL for j in ALL if mood[i] == 1 and mood[j] == -1 and dm[i, j] < 5.6], '; alike side by side', [(i, j) for i in ALL for j in range(i) if (KD[i] & KD[j])[:3].any() and dm[i, j] < 5.6])
print('land share', round((ground.sum()) / (W * H), 3)); g = np.bincount(ids[ids > 0].ravel()); s = g[1:361]; print('plot px', s.min(), int(np.median(s)), s.max(), 'empty', [L[i]['name'] for i in range(360) if s[i] < 60])
for j, k in enumerate(KK): y, x = np.nonzero((area >= 0) & (kg == j)); print(f"{k}: {x.min() / S:.0f}-{x.max() / S:.0f} x {y.min() / S:.0f}-{y.max() / S:.0f} = {(x.max() - x.min()) / S:.0f} x {(y.max() - y.min()) / S:.0f}, places {sum(len(l['places']) for l in LANDS if l['owner'] == k)}")

ix = np.flatnonzero(MK); E = (D + 9 * SAME)[np.ix_(MK, MK)]; print('inside cities least', (D + 99 * ~SAME).min().round(2)); print('landmarks', len(ix), 'clear space: least', E.min().round(2), 'median', np.median(E.min(1)).round(2), 'under 1.3', sorted({tuple(sorted((int(ix[a]), int(ix[E[a].argmin()])))) for a in range(len(ix)) if E[a].min() < 1.3}))
for kk in SHORE: m = area == [l['key'] for l in LANDS].index(kk); print(kk, 'farthest from the beach', dshore[m & ~isle].max().round(1), 'size', int(m.sum() / 16), end='; ')
c = D.min(1) + 1; print('clear space between drawings (units): least', c.min().round(2), 'median', np.median(c).round(2), '; under 1.2:', sorted({tuple(sorted((int(i), int(D[i].argmin())))) for i in ALL if c[i] < 1.2}))
def at(m, q): return m[min(int(spots[q][1] * S), H - 1), min(int(spots[q][0] * S), W - 1)]
fs, fk = far(sea), far(rimk); print('too near the coast', [q for q in ALL if q not in SEA and SITE[q] != 'coast' and at(fs, q) < R[q] + .1], '; coast ones inland', [q for q in ALL if SITE[q] == 'coast' and at(fs, q) > 2.2], '; on a border', [q for q in ALL if q not in SEA and at(fk, q) < R[q] + .5], '; near ones far', [(q, int(SITE[q][5:])) for q in ALL if SITE[q].startswith('near:') and D[q, int(SITE[q][5:])] > 4.2])
for k in KK: q = [i for i in ALL if i not in SEA and LANDS[place[i]]['owner'] == k]; print(k, 'land a place', round((kg == KK.index(k)).sum() / S / S / len(q), 1), end='; ')
