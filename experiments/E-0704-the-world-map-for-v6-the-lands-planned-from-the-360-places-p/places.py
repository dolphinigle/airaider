"""places.py: the 360 places on the painted map (round 17). Landmarks lie where they were painted (read/*.txt through join.py's boxes and warp.py's bend); the lands follow them (each kingdom's plan is bent until its landmarks lie on the painted ones); the ordinary places get free ground in their own land, spread out, on coast or river where they need it. -> raw/plan/map.npz (own = kingdom, area = land, ids = place + 1; 10 px a unit), raw/plan/map.json (spots, boxes, candidates), raw/look-r/pl-<kingdom>.png to look at. A hand choice of the ordinary spots is read from spots.txt (place | x,y)."""
import json, os, re, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator
from areas import *
import warp
import importlib.util; s_ = importlib.util.spec_from_file_location('tr', 'trace.py'); tr = importlib.util.module_from_spec(s_); s_.loader.exec_module(tr)
KEYS = ['tribes', 'jarldom', 'woods', 'kingdom', 'throne', 'empire', 'horde', 'isles', 'bazaar']; PIC = dict(tribes=3, jarldom=3, woods=6, kingdom=9, throne=3, empire=3, horde=3, isles=4, bazaar=4); H, W, K = 900, 1600, 10
import glob; L = json.load(open(glob.glob('../E-0676*/locations.json')[0])); w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); BX = json.load(open('raw/plan/boxes.json')); F = {k: warp.field(k) for k in KEYS}
# what tile.py changed: one great city holds all its places
MERGE = dict(siege='royal', canal='imperial'); CITYOF = {p: MERGE.get(k, k) for p, k in INCITY.items()} | {p: 'royal' for p in (118, 117, 114, 35, 115)} | {67: 'nightcity', 358: 'plague', 155: 'plague', 308: 'jarltown', 47: 'hell', 258: 'bazaarcity', 79: 'masters', 166: 'masters', 167: 'masters', 309: 'jarltown'}   # the hall of heroes was painted inside the jarl's town
LK = [l['key'] for l in LANDS]; LANDOF = {q: i for i, l in enumerate(LANDS) for q in l['places']}
for q in list(LANDOF):
    k = LK[LANDOF[q]]; k = MERGE.get(k, k); k = CITYOF.get(q, k); LANDOF[q] = LK.index(k)
KING_OF = {q: LANDS[i]['owner'] for q, i in LANDOF.items()} | dict(SEA_OWNER)
MARK = dict(FL.MARK) | {166: 'Slave market', 167: 'Prison castle'}
# 1. boxes on the map
def on_map(k, v):
    b = BX[k]; x0, y0, x1, y1 = v[0] / 1672 * b[2] + b[0], v[1] / 941 * b[3] + b[1], v[2] / 1672 * b[2] + b[0], v[3] / 941 * b[3] + b[1]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; px, py = cx, cy
    for _ in range(12): d = F[k][min(int(max(py, 0) * 10), 899), min(int(max(px, 0) * 10), 1599)]; px, py = cx - d[0], cy - d[1]
    return [x0 + px - cx, y0 + py - cy, x1 + px - cx, y1 + py - cy]
BOX = {}; CBOX = {}
for k in KEYS:
    for r in open(f'read/{k}-{PIC[k]}.txt'):
        c = [q.strip() for q in r.split('|')]
        if len(c) > 2 and c[1].count(',') == 3 and (c[0].isdigit() or c[0].startswith('CITY')):
            v = on_map(k, list(map(float, c[1].split(','))))
            if c[0].isdigit(): BOX[int(c[0])] = v
            elif c[0].startswith('CITY'): CBOX[c[0][5:]] = v
BOX[311] = [34.2, 59.2, 38.9, 65.1]   # the forge was painted anew beside the giant bridge (patches.json)
CBOX.pop('siege', None)   # inside the royal city; the canal city is the Empire's lower city
mid = lambda v: ((v[0] + v[2]) / 2, (v[1] + v[3]) / 2)
# 2. land and sea of the painting: blue that hangs together with the edge of the map
yy, xx = np.mgrid[0:H, 0:W] / K; a = np.array(Image.open('raw/pics/world-6.png').convert('RGB').resize((W, H), Image.BOX)).astype(float); lo = nd.gaussian_filter(a, (6, 6, 0)); wat = (lo[..., 2] > lo[..., 0] + 28) & (lo[..., 2] > lo[..., 1] - 6); plan_sea = np.kron(z['sea'], np.ones((5, 5), bool))[::2, ::2]
far_in = nd.distance_transform_edt(~plan_sea) / K; wat &= far_in < 5; wat |= nd.distance_transform_edt(plan_sea) / K > 5; g, n = nd.label(nd.binary_opening(np.pad(wat, 12, constant_values=True), iterations=4)); sea = (g == g[8, 8])[12:-12, 12:-12]; sea = nd.gaussian_filter(sea.astype(float), 3) > .5
fix = Image.new('L', (W, H)); [ImageDraw.Draw(fix).polygon([tuple(float(v) * K for v in q.split(',')) for q in l.split()], fill=1) for l in open('coast.txt').read().splitlines()[1:]]; sea &= ~(nd.gaussian_filter(np.array(fix, dtype=float), 2) > .4)
g, n = nd.label(~sea); c = np.bincount(g.ravel()); c[0] = 0; sea |= (c < 150)[g] & ~sea
# 3. kingdoms: the pieces of the join, smoothed
pc = np.array(Image.open('raw/plan/pieces.png')).astype(int) - 1; ix = nd.distance_transform_edt(pc > 8, return_indices=True)[1]; pc = pc[ix[0], ix[1]]; own = np.stack([nd.gaussian_filter((pc == i).astype('float32'), 6) for i in range(9)]).argmax(0)
for p, k in KING_OF.items():   # a landmark's own ground is its kingdom's
    if p in BOX: v = BOX[p]; e = ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2)) ** 2; own[(e < .8)] = KEYS.index(k)
own = np.stack([nd.gaussian_filter((own == i).astype('float32'), 4) for i in range(9)]).argmax(0)
for i in range(9):
    g, n = nd.label((own == i) & ~sea)
    if n > 1:
        c = np.bincount(g.ravel()); c[0] = 0; bad = np.isin(g, [j for j in range(1, n + 1) if c[j] < 400 and j != c.argmax()]); t = own.copy(); t[bad] = -1; ix = nd.distance_transform_edt((t < 0) | sea, return_indices=True)[1]; near = t[ix[0], ix[1]]; touch = nd.binary_dilation(bad, iterations=3) & ~bad & ~sea
        own[bad] = np.where(near[bad] >= 0, near[bad], i)
# 4. lands: the plan bent onto the painting
area = np.full((H, W), -1); ga = z['area']
for i, k in enumerate(KEYS):
    ms = [p for p in BOX if KING_OF.get(p) == k and p in LANDOF]; A = np.array([mid(BOX[p]) for p in ms]); B = np.array([w['spots'][str(p)] for p in ms]); q = json.load(open(f'raw/plan/{k}-{dict(isles=3, woods=5).get(k, PIC[k])}.json')); qb = q['box']
    for j, p in enumerate(ms):
        if str(p) in q['at']: t = q['at'][str(p)]; B[j] = t[0] / 1672 * qb[2] + qb[0], t[1] / 941 * qb[3] + qb[1]
    r = RBFInterpolator(A, B - A, smoothing=6, kernel='thin_plate_spline', degree=1); m = np.argwhere((own == i) & ~sea); sub = np.argwhere(np.ones((H // 10, W // 10))) * 1.0 + .5; f = r(sub[:, ::-1]).reshape(H // 10, W // 10, 2); f = np.stack([nd.zoom(f[..., q_], 10, order=1) for q_ in (0, 1)], -1)
    mine = [j for j, l in enumerate(LANDS) if l['owner'] == k and l['key'] not in CITY]; d, ix = nd.distance_transform_edt(~np.isin(ga, mine), return_indices=True); near = ga[ix[0], ix[1]]; X = np.clip((m[:, 1] / K + f[m[:, 0], m[:, 1], 0]) * 4, 0, 639).astype(int); Y = np.clip((m[:, 0] / K + f[m[:, 0], m[:, 1], 1]) * 4, 0, 359).astype(int); area[m[:, 0], m[:, 1]] = near[Y, X]
for p, i in LANDOF.items():
    if p in BOX and LK[i] not in CITY: v = BOX[p]; e = ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2 + .3)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2 + .3)) ** 2; t = (e < 1) & (own == KEYS.index(KING_OF[p])) & ~sea; area[t] = i
def smooth(s):
    global area
    u = [i for i in np.unique(area) if i >= 0]; q = np.stack([nd.gaussian_filter((area == i).astype('float32'), s) - 9 * (own != KEYS.index(LANDS[i]['owner'])) for i in u]); area = np.where(sea, -1, np.array(u)[q.argmax(0)])
smooth(7)
for k, v in CBOX.items():
    i = LK.index(MERGE.get(k, k)); e = np.abs((xx - mid(v)[0]) / ((v[2] - v[0]) / 2)) ** 3 + np.abs((yy - mid(v)[1]) / ((v[3] - v[1]) / 2)) ** 3; t = (e < 1) & (own == KEYS.index(LANDS[i]['owner'])) & ~sea; area[t] = i
for p, i in LANDOF.items():   # and every landmark of a city lies in it, every other outside
    if p in BOX: v = BOX[p]; e = ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2 + (.5 if LK[i] in CITY else 0))) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2 + (.5 if LK[i] in CITY else 0))) ** 2; t = (e < 1) & (own == KEYS.index(KING_OF[p])) & ~sea; area[t] = i
smooth(4)
for i in np.unique(area[area >= 0]):   # one piece each; strays join what lies beside them
    g, n = nd.label(area == i)
    if n > 1: c = np.bincount(g.ravel()); c[0] = 0; big = c.argmax(); bad = np.isin(g, [j for j in range(1, n + 1) if j != big and c[j] < .25 * c[big]]); area[bad] = -2
bad = area == -2
if bad.any():
    for i in range(9): t = bad & (own == i); v = (area >= 0) & (own == i); ix = nd.distance_transform_edt(~v, return_indices=True)[1]; area[t] = area[ix[0], ix[1]][t]
ds = nd.distance_transform_edt(~sea) / K; jf, jj = LK.index('frost'), LK.index('jarldom'); area[(area == jf) & (ds < 4.5) & (yy < 14)] = jj   # the snowy shore is a land of its own, all along Jarldom's coast
for p, i in LANDOF.items():   # a landmark's picture always stands in its own land, also in the water
    if p in BOX: v = BOX[p]; e = ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2)) ** 2; m_ = e < .62; area[m_] = i; own[m_] = KEYS.index(KING_OF[p])
# a city's outline is calm: no spurs, no notches but where another land's landmark stands
disk = lambda r: np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r
for i, l in enumerate(LANDS):
    m_ = area == i
    if l['key'] not in CITY or not m_.any(): continue
    k_ = KEYS.index(l['owner']); other = np.zeros((H, W), bool)
    for p, v in BOX.items():
        if LANDOF.get(p) != i: other |= ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2)) ** 2 < .8
    q = nd.distance_transform_edt(~m_) < 14; q = nd.distance_transform_edt(np.pad(q, 20))[20:-20, 20:-20] > 14; q &= (own == k_) & ~sea & ~other; q = nd.distance_transform_edt(np.pad(q, 20))[20:-20, 20:-20] > 9; q = nd.distance_transform_edt(~q) < 9; g, n = nd.label(q); c = np.bincount(g.ravel()); c[0] = 0; q = g == c.argmax()
    for p, v in BOX.items():
        if LANDOF.get(p) == i: q |= ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2)) ** 2 < .8
    loose = m_ & ~q; area[q] = i
    if loose.any(): v = (area >= 0) & ~loose & (own == k_) & (area != i); ix = nd.distance_transform_edt(~v, return_indices=True)[1]; area[loose] = area[ix[0], ix[1]][loose]
# ground read off the painting (ground.txt, by Sonnet): a city along its wall, a place along its own buildings; it overrules all distances
POLY, TOWNS = {}, {}
for l in open('ground.txt').read().splitlines()[1:] if os.path.exists('ground.txt') else []:
    c = l.split(' | '); im_ = Image.new('L', (W, H)); ImageDraw.Draw(im_).polygon([tuple(float(v) * K for v in q.split(',')) for q in c[1].split()], fill=1); (TOWNS if c[0].startswith('CITY') else POLY)[c[0][5:] if c[0].startswith('CITY') else int(c[0])] = np.array(im_) > 0
for k, m in TOWNS.items():
    i = LK.index(k); k_ = KEYS.index(LANDS[i]['owner']); m = m.copy()
    for p in POLY:
        if LANDOF.get(p) == i: m |= POLY[p]
    m = nd.gaussian_filter(m.astype(float), 2) > .5; g, n = nd.label(m); c = np.bincount(g.ravel()); c[0] = 0; m &= (c > 400)[g]; m &= (own == k_) & ~sea; loose = (area == i) & ~m
    if loose.any(): v = (area >= 0) & (area != i) & (own == k_); ix = nd.distance_transform_edt(~v, return_indices=True)[1]; area[loose] = area[ix[0], ix[1]][loose]
    area[m] = i
missing = [LK[i] for i in range(len(LANDS)) if LK[i] not in MERGE and not (area == i).any()]
print('sea', round(sea.mean(), 3), 'lands without ground', missing); print({LK[i]: round((area == i).sum() / 100, 1) for i in range(len(LANDS)) if (area == i).any()})
print('landmarks off their land', [(p, L[p]['name'], LK[LANDOF[p]]) for p in BOX if p in LANDOF and area[int(np.clip(mid(BOX[p])[1] * 10, 0, 899)), int(np.clip(mid(BOX[p])[0] * 10, 0, 1599))] != LANDOF[p]])
# 5. ordinary places: free ground
river = tr.water(a.astype(int)) > .5; river &= ~sea; g, n = nd.label(nd.binary_dilation(river, iterations=2)); c = np.bincount(g.ravel()); river &= (c > 260)[g]; dr = nd.distance_transform_edt(~river) / K; ds = nd.distance_transform_edt(~sea) / K; dl = nd.distance_transform_edt(~np.pad((nd.maximum_filter(area, 3) != nd.minimum_filter(area, 3)), 0)) / K
block = np.full((H, W), 99.)
for p, v in BOX.items(): e = np.hypot((xx - mid(v)[0]) / ((v[2] - v[0]) / 2), (yy - mid(v)[1]) / ((v[3] - v[1]) / 2)); block = np.minimum(block, (e - 1) * min(v[2] - v[0], v[3] - v[1]) / 2)
spots = {p: mid(v) for p, v in BOX.items()}; free = [p for p in range(360) if p not in BOX]; hand = {}
if os.path.exists('spots.txt'): hand = {int(r.split('|')[0]): tuple(map(float, r.split('|')[1].split(','))) for r in open('spots.txt') if r.strip() and r[0].isdigit()}
CAND = {}
for i in sorted({LANDOF[p] for p in free}) if 'look' in sys.argv or len(hand) < len(free) - 4 else []:   # only when places are still to be chosen
    ps = [p for p in free if LANDOF[p] == i]; m = np.argwhere(area == i)[::7]; P = m[:, ::-1] / K; b = block[m[:, 0], m[:, 1]]; e = dl[m[:, 0], m[:, 1]]; val = np.minimum(b, 2.2) + .6 * np.minimum(e, 1.5); got = []; want = len(ps) + 4 + sum(SITE[p] in ('coast', 'river') for p in ps)
    base = np.minimum(b, e + .4)
    for t in range(want):
        d = np.min([np.hypot(P[:, 0] - x, P[:, 1] - y) for x, y in got], 0) if got else np.full(len(P), 9.); s = np.minimum(base, d * .62); s[(b < .15)] -= 3; j = s.argmax(); got.append(tuple(P[j].round(1)))
    CAND[i] = got
    # the plain first choice: coast to the coast, river to the river, the rest as it comes
    left = list(range(len(got)))
    for p in sorted(ps, key=lambda p: SITE[p] not in ('coast', 'river')):
        f = {'coast': ds, 'river': dr}.get(SITE[p]); j = min(left, key=lambda j: (f[int(got[j][1] * 10), int(got[j][0] * 10)] if f is not None else 0) + .35 * j); left.remove(j); spots[p] = got[j]
spots.update(hand)
def win(q, pad=20): y_, x_ = np.nonzero(q); return (slice(max(0, y_.min() - pad), y_.max() + pad + 1), slice(max(0, x_.min() - pad), x_.max() + pad + 1))
for p in free:
    if p in POLY: w_ = win(POLY[p]); d_ = nd.distance_transform_edt(POLY[p][w_]); j = np.unravel_index(d_.argmax(), d_.shape); spots[p] = ((j[1] + w_[1].start) / K, (j[0] + w_[0].start) / K)
for p in free:   # a coast place stands at the sea, a river place at a river, in its own land, clear of the landmarks and of the others
    if SITE[p] in ('coast', 'river') and p not in POLY: to = ds if SITE[p] == 'coast' else dr; m = np.argwhere((area == LANDOF[p]) & (block > .5))[::3]; P = m[:, ::-1] / K; o_ = np.min([np.hypot(P[:, 0] - x, P[:, 1] - y) for q, (x, y) in spots.items() if q != p and q not in BOX], 0); c_ = np.abs(to[m[:, 0], m[:, 1]] - 1.1) * 2 + .12 * np.hypot(P[:, 0] - spots[p][0], P[:, 1] - spots[p][1]) + 2 * np.clip(2.6 - o_, 0, None); spots[p] = tuple(P[c_.argmin()])
spots[343] = hand[343] = (31.9, 12.5)   # the salmon river: at its rapids, read off the painting (the colour test does not see this narrow river)
for p in hand:   # a spot chosen on the painting stays where it is: its land comes to it
    x, y = hand[p]; iy, ix_ = int(y * 10), int(x * 10)
    if p in POLY or area[iy, ix_] == LANDOF[p] or sea[iy, ix_] or own[iy, ix_] != KEYS.index(KING_OF[p]) or LK[area[iy, ix_]] in CITY: continue
    area[(np.hypot(xx - x, yy - y) < 2.1) & (own == KEYS.index(KING_OF[p])) & ~sea & (block > .3) & ~np.isin(area, [LK.index(k) for k in TOWNS])] = LANDOF[p]; print('land brought to', L[p]['name'])
for p in free:   # a place that has its ground stands in the middle of it; one whose land has moved away goes to the nearest free ground of its land
    if p in POLY: continue
    x, y = spots[p]
    if area[int(y * 10), int(x * 10)] != LANDOF[p]: m = np.argwhere((area == LANDOF[p]) & (block > .4))[::3]; P = m[:, ::-1] / K; o_ = np.min([np.hypot(P[:, 0] - a_, P[:, 1] - b_) for q, (a_, b_) in spots.items() if q != p and q not in BOX], 0); spots[p] = tuple(P[(np.hypot(P[:, 0] - x, P[:, 1] - y) + 3 * np.clip(3 - o_, 0, None) + 2 * np.clip(1.2 - np.minimum(ds, dl)[m[:, 0], m[:, 1]], 0, None)).argmin()]); print('moved onto its land', L[p]['name'], (x, y), '->', spots[p])
print('ordinary spots outside their land', [(p, L[p]['name']) for p in free if area[int(spots[p][1] * 10), int(spots[p][0] * 10)] != LANDOF[p]]); print('coast places from the sea', {L[p]['name']: round(float(ds[int(spots[p][1] * 10), int(spots[p][0] * 10)]), 1) for p in free if SITE[p] == 'coast'}, 'river places from a river', {L[p]['name']: round(float(dr[int(spots[p][1] * 10), int(spots[p][0] * 10)]), 1) for p in free if SITE[p] == 'river'})
# 6. every place its own ground: in each land the ground nearest to it, a landmark's picture is always its own
ids = np.zeros((H, W), int)
for i in np.unique(area[area >= 0]):
    ps = [p for p in range(360) if LANDOF.get(p) == i]; m = np.argwhere(area == i); x, y = m[:, 1] / K, m[:, 0] / K; D = []; w_ = win(area == i)
    for p in ps:
        if p in POLY: q_ = POLY[p][w_]; assert q_.any(), p; e = nd.distance_transform_edt(~q_) - nd.distance_transform_edt(q_); e = e[m[:, 0] - w_[0].start, m[:, 1] - w_[1].start]; D.append(e / K - (e < 0) * 50)
        elif p in BOX: v = BOX[p]; rx, ry = (v[2] - v[0]) / 2, (v[3] - v[1]) / 2; e = np.hypot((x - mid(v)[0]) / rx, (y - mid(v)[1]) / ry); D.append((e - 1) * min(rx, ry))
        else: D.append(np.hypot(x - spots[p][0], y - spots[p][1]) - .9)
    ids[m[:, 0], m[:, 1]] = np.array(ps)[np.argmin(D, 0)] + 1
gl, _ = nd.label(~sea); inring = np.zeros((H, W), bool)   # a small island under a landmark of the sea belongs to that landmark, not to a place on the mainland
for p in SEA_OWNER: v = BOX[p]; inring |= ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2 + .2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2 + .2)) ** 2 < 1.15
cl = np.bincount(gl.ravel()); cl[0] = 1; isle_ = (np.bincount(gl.ravel(), weights=inring.ravel()) / cl > .5)[gl] & ~sea
for p in SEA_OWNER:
    if p in POLY: ids[ids == p + 1] = 0; ids[POLY[p]] = p + 1; own[POLY[p]] = KEYS.index(SEA_OWNER[p]); continue
    v = BOX[p]; e = ((xx - mid(v)[0]) / ((v[2] - v[0]) / 2 + .2)) ** 2 + ((yy - mid(v)[1]) / ((v[3] - v[1]) / 2 + .2)) ** 2; t = (e < 1) | (isle_ & (e < 1.5))
    for q, u in BOX.items():   # beside another landmark each keeps the side nearer to its own middle
        if q != p and u[0] < v[2] + 1 and u[2] > v[0] - 1 and u[1] < v[3] + 1 and u[3] > v[1] - 1: t &= (e < ((xx - mid(u)[0]) / ((u[2] - u[0]) / 2)) ** 2 + ((yy - mid(u)[1]) / ((u[3] - u[1]) / 2)) ** 2)
    ids[t] = p + 1; own[(e < 1.2) & sea] = KEYS.index(SEA_OWNER[p])
# every place is one piece: what hangs loose, or only by a thread, goes to the place beside it (inside a city to one of the city), a lone rock to nobody
town = np.where(np.isin(area, [LK.index(k) for k in TOWNS]), area, -2); atsea = np.isin(ids, [p + 1 for p in SEA_OWNER])
for turn in range(5):
    loose = np.zeros((H, W), bool)
    for i, w_ in enumerate(nd.find_objects(ids, 360)):
        if w_ is None: continue
        m = np.pad(ids[w_] == i + 1, 6); t = nd.distance_transform_edt(m) > 4; g, n = nd.label(t if t.any() else m); c = np.bincount(g.ravel()); c[0] = 0; x, y = spots[i]; j = g[int(np.clip(y * 10 - w_[0].start + 6, 0, g.shape[0] - 1)), int(np.clip(x * 10 - w_[1].start + 6, 0, g.shape[1] - 1))]; j = j if j and c[j] > .25 * c.max() else c.argmax()
        loose[w_] |= (m & (nd.distance_transform_edt(g != j) > 6))[6:-6, 6:-6]
    g, n = nd.label(loose, np.ones((3, 3))); c = np.bincount(g.ravel()); loose &= (c > 12)[g]
    print('loose ground', int(loose.sum()))
    if not loose.any(): break
    if turn == 4:   # a strip between a city's wall and the river or border goes to the nearest places of its kingdom, whatever they are
        for k_ in np.unique(own[loose]):
            l = loose & (own == k_); src = (ids > 0) & ~loose & (own == k_) & ~atsea; ix = nd.distance_transform_edt(~src, return_indices=True)[1]; ids[l] = ids[ix[0], ix[1]][l]; area[l] = np.array([LANDOF.get(p, -1) for p in range(360)])[ids[l] - 1]
        for i, w_ in enumerate(nd.find_objects(ids, 360)):   # crumbs left over belong to nobody
            g, n = nd.label(ids[w_] == i + 1); c = np.bincount(g.ravel()); c[0] = 0; ids[w_][(g > 0) & (g != c.argmax())] = 0
        break
    for t in np.unique(town[loose]):
        for k_ in np.unique(own[loose & (town == t)]):
            l = loose & (town == t) & (own == k_); src = (ids > 0) & ~loose & (town == t) & (own == k_) & ~atsea
            if src.any(): ix = nd.distance_transform_edt(~src, return_indices=True)[1]; ids[l] = ids[ix[0], ix[1]][l]
            if t == -2 and src.any(): area[l] = np.array([LANDOF.get(p, -1) for p in range(360)])[ids[l] - 1]
size = np.bincount(ids.ravel(), minlength=361)[1:] / 100; print('own ground, units²: least', size.min(), 'median', np.median(size).round(1), 'most', size.max(), 'small', [(p, L[p]['name'], LK[LANDOF[p]] if p in LANDOF else 'sea', round(size[p], 1)) for p in range(360) if size[p] < 2])
print('ordinary places too near a landmark', [(p, L[p]['name'], round(float(block[int(spots[p][1] * 10), int(spots[p][0] * 10)]), 1)) for p in free if block[int(spots[p][1] * 10), int(spots[p][0] * 10)] < .5]); print('ordinary', len(free), 'landmarks', len(BOX))
np.savez_compressed('raw/plan/map.npz', own=own, area=area, ids=ids, sea=sea); json.dump(dict(spots={p: [round(float(v), 2) for v in s] for p, s in spots.items()}, box={p: [round(float(q), 2) for q in v] for p, v in BOX.items()}, city={k: [round(float(q), 2) for q in v] for k, v in CBOX.items()}, land={p: LK[i] for p, i in LANDOF.items()}, king=KING_OF, cand={LK[i]: [[round(float(v), 1) for v in q] for q in c] for i, c in CAND.items()}, free=free), open('raw/plan/map.json', 'w'))
# 7. pictures to choose by: a kingdom at a time, the lands' edges white, landmarks ringed grey, free spots numbered
if 'look' in __import__('sys').argv:
    J = Image.open('raw/pics/world-6.png').convert('RGB'); F_ = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s); num = {}; edge = Image.fromarray(((nd.maximum_filter(area, 3) != nd.minimum_filter(area, 3)) & ~sea).astype('uint8') * 255).resize((4000, 2250), 0); J.paste((255, 255, 255), mask=edge); d = ImageDraw.Draw(J); txt = {k: [] for k in KEYS}; n = 0
    for i in sorted(CAND, key=lambda i: (KEYS.index(LANDS[i]['owner']), i)):
        k = LANDS[i]['owner']; ps = [p for p in free if LANDOF[p] == i]; first = n + 1
        for x, y in CAND[i]: n += 1; num[n] = [round(float(x), 1), round(float(y), 1)]; t = str(n); d.ellipse([x * 25 - 17, y * 25 - 17, x * 25 + 17, y * 25 + 17], fill=(255, 235, 60), outline=(0, 0, 0), width=3); d.text((x * 25, y * 25), t, fill=(0, 0, 0), font=F_(17), anchor='mm')
        txt[k].append(f"{NAME.get(LK[i], LK[i])} ({SEEN[ps[0]]}): spots {first} to {n}\n" + '\n'.join(f"  {p} | {L[p]['name']} | {L[p].get('desc') or L[p].get('look') or LOOK[p]}" + {'coast': ' | must touch the sea', 'river': ' | must touch a river'}.get(SITE[p], '') for p in ps))
    json.dump(num, open('raw/plan/num.json', 'w'))
    for k in KEYS:
        i = KEYS.index(k); ys, xs = np.nonzero((own == i) & (area >= 0)); b = [max(0, int(xs.min() * 2.5 - 30)), max(0, int(ys.min() * 2.5 - 30)), min(4000, int(xs.max() * 2.5 + 30)), min(2250, int(ys.max() * 2.5 + 30))]; J.crop(b).save(f'raw/look-r/pl-{k}.png'); open(f'raw/look-r/pl-{k}.txt', 'w').write('\n'.join(txt[k])); print(k, b, len([p for p in free if KING_OF[p] == k]))
