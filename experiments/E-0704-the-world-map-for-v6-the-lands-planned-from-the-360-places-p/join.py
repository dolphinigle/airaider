"""join.py [px a unit = 25]: the nine paintings of round 13 as one map -> raw/pics/joined.png. Labels: every kingdom keeps its own land and all its landmarks (read/<kingdom>-<picture>.txt), even where they were painted over the border. In a band along each border the seam runs where the two paintings are most alike (watershed); the pieces are blended in bands (Laplacian pyramid), so that colours meet softly and lines stay sharp. Open sea that no painting covers is filled with their own waves."""
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from areas import *
K = int(sys.argv[1]) if len(sys.argv) > 1 else 25; W, H = 160 * K, 90 * K; Q = 10; h, wd = 90 * Q, 160 * Q; BAND = 1.3
PIC = dict(tribes=3, jarldom=3, woods=6, kingdom=9, throne=3, empire=3, horde=3, isles=4, bazaar=4); keys = list(PIC)
box = {k: json.load(open(f'raw/plan/{"woods-3" if k == "woods" else k + "-1"}.json'))['box'] for k in keys}
# the painter spread each kingdom over its whole picture (landmarks AND coasts 3 to 27 % apart, all a little too high): every painting is fitted back onto the plan by its landmarks -> its true box
def fit(k):
    p = json.load(open(f'raw/plan/{k}-{dict(isles=3, woods=5).get(k, PIC[k])}.json'))['at']; A = []; B = []
    for r in open(f'read/{k}-{PIC[k]}.txt'):
        c = [q.strip() for q in r.split('|')]
        if len(c) > 2 and c[0] in p and c[1].count(',') == 3: v = list(map(float, c[1].split(','))); A.append(p[c[0]][:2]); B.append([(v[0] + v[2]) / 2, (v[1] + v[3]) / 2])
    A, B = np.array(A, float), np.array(B); wt = np.ones(len(A))
    for _ in range(8):   # the few that were painted elsewhere count less and less
        a, b = np.average(A, 0, wt), np.average(B, 0, wt); sc = ((A - a) * (B - b) * wt[:, None]).sum(0) / ((A - a) ** 2 * wt[:, None]).sum(0); m = np.sqrt(sc.prod()); sc = np.clip(sc, m / 1.06, m * 1.06); wt = 1 / (1 + (np.hypot(*((A - a) * sc + b - B).T) / 45) ** 2)
    q = box[k]; f = 1672 / q[2]; lo = (0 - b) / sc + a; hi = (np.array([1672, 941]) - b) / sc + a; print(k, 'spread', sc.round(2), 'left over', round(float(np.average(np.hypot(*((A - a) * sc + b - B).T)))), 'px'); return [q[0] + lo[0] / f, q[1] + lo[1] / f, (hi[0] - lo[0]) / f, (hi[1] - lo[1]) / f]
box = {k: fit(k) for k in keys}
# then the pieces move a little (and shrink or grow a little) until no landmark lies on another kingdom's landmark
def marks(k):
    o = []
    for r in open(f'read/{k}-{PIC[k]}.txt'):
        c = [q.strip() for q in r.split('|')]
        if len(c) > 2 and (c[0].isdigit() or c[0].startswith('CITY')) and c[1].count(',') == 3 and c[2] != 'missing': v = np.array(list(map(float, c[1].split(',')))) / [1672, 941, 1672, 941]; o.append([(v[0] + v[2]) / 2, (v[1] + v[3]) / 2, (v[2] - v[0]) / 2, (v[3] - v[1]) / 2])
    return np.array(o)
from scipy.optimize import minimize
MK = {k: marks(k) for k in keys}; B0 = np.array([box[k] for k in keys]); who = np.concatenate([[i] * len(MK[k]) for i, k in enumerate(keys)]); U = np.concatenate([MK[k] for k in keys]); pi, pj = np.nonzero((who[:, None] < who[None]))
def place(t): t = t.reshape(-1, 3); s_ = 1 + t[:, 2:] / 20; b = B0.copy(); b[:, 2:] *= s_; b[:, :2] += B0[:, 2:] * (1 - s_) / 2 + t[:, :2]; return b
TR = json.load(open('raw/plan/trace.json')); from warp import even, match, ONE   # the border rivers of two neighbours come to lie on each other; where only one river counts, the other's landmarks stay on its near side
RP = []; OB = []
for q in sorted({tuple(v.split('/')[:2]) for v in TR}):
    A_, B_ = [np.array(TR[f'{q[0]}/{q[1]}/{k}']) for k in q]; bx = [B0[keys.index(k)] for k in q]
    if q in ONE: k = ONE[q]; o_ = q[1 - q.index(k)]; OB.append((keys.index(k), even(TR[f'{q[0]}/{q[1]}/{k}'], 50)[0], np.flatnonzero(who == keys.index(o_)))); continue
    u_ = [even(v * b[2:] + b[:2], 60)[0] for v, b in zip((A_, B_), bx)]; m_ = match(*u_); RP.append((keys.index(q[0]), (u_[0] - bx[0][:2]) / bx[0][2:], keys.index(q[1]), (m_ - bx[1][:2]) / bx[1][2:]))
RW = 5
def bad(t):
    b = place(t)[who]; x, y = b[:, 0] + U[:, 0] * b[:, 2], b[:, 1] + U[:, 1] * b[:, 3]; a, c = U[:, 2] * b[:, 2], U[:, 3] * b[:, 3]; d = np.hypot((x[pi] - x[pj]) / (a[pi] + a[pj]), (y[pi] - y[pj]) / (c[pi] + c[pj])); pen = np.clip(1.0 - d, 0, None) * np.minimum(np.minimum(a[pi], a[pj]), np.minimum(c[pi], c[pj])) * 2
    out = np.clip(a - x, 0, None) + np.clip(x + a - 160, 0, None) + np.clip(c - y, 0, None) + np.clip(y + c - 90, 0, None)   # nothing over the edge of the map
    bb = place(t); rv = sum(((p_ * bb[i_, 2:] + bb[i_, :2] - q_ * bb[j_, 2:] - bb[j_, :2]) ** 2).sum(1).mean() for i_, p_, j_, q_ in RP); ob = 0
    for i_, p_, l_ in OB:   # how far a landmark reaches over the river: Jarldom lies west of the Woods' river, the Empire north of the Bazaar's
        v = p_ * bb[i_, 2:] + bb[i_, :2]; q_ = 1 if keys[i_] == 'bazaar' else 0; m_, n_, r_, f_ = (x, y, a, c) if q_ == 0 else (y, x, c, a); e_ = np.clip(1 - ((v[:, None, 1 - q_] - n_[l_]) / f_[l_]) ** 2, 0, None) ** .5; ob += (np.where(e_ > 0, np.clip(m_[l_] + r_[l_] * e_ + .4 - v[:, None, q_], 0, None), 0).max(0) ** 2).sum()
    return RW * rv + 2 * ob + (pen ** 2).sum() + .5 * (out ** 2).sum() + .06 * (t.reshape(-1, 3)[:, :2] ** 2).sum() + .25 * (t.reshape(-1, 3)[:, 2] ** 2).sum()
T0 = np.zeros((9, 3)); T0[keys.index('jarldom'), 0] = -2.5; t = minimize(bad, T0.ravel(), method='L-BFGS-B', bounds=[(-5, 5), (-5, 5), (-2, 1.2)] * 9).x; bb = place(t); [print('   river', keys[i_], keys[j_], 'apart', round(float(np.hypot(*(p_ * bb[i_, 2:] + bb[i_, :2] - q_ * bb[j_, 2:] - bb[j_, :2]).T).mean()), 2)) for i_, p_, j_, q_ in RP]; print('overlap', round(bad(np.zeros(27)), 1), '->', round(bad(t), 1)); [print('  ', k, 'moved', *t[3 * i:3 * i + 2].round(1), 'size', round(1 + t[3 * i + 2] / 20, 2)) for i, k in enumerate(keys)]; box = {k: list(b) for k, b in zip(keys, place(t))}
json.dump({k: [float(v) for v in b] for k, b in box.items()}, open('raw/plan/boxes.json', 'w'))   # where every painting lies on the map, in units
z = np.load('raw/plan/world.npz'); w = json.load(open('raw/plan/world.json')); ow = np.full(z['area'].shape, -1)
for i, l in enumerate(LANDS): ow[z['area'] == i] = keys.index(l['owner'])
for p, k in SEA_OWNER.items(): x, y = w['spots'][str(p)]; yy, xx = np.mgrid[0:360, 0:640] / 4; ow[(np.hypot(xx - x, yy - y) < R[p] + 1)] = keys.index(k)
ix = nd.distance_transform_edt(ow < 0, return_indices=True)[1]; ow = ow[ix[0], ix[1]]; yy, xx = np.mgrid[0:h, 0:wd] / Q; ow = ow[(yy * 4).astype(int), (xx * 4).astype(int)]
import importlib; import warp; importlib.reload(warp)   # both neighbours' river lies on one line (warp.py), and that line is the border: whatever a kingdom painted across it is left out
SEA_ = np.zeros((h, wd), bool); [SEA_.__ior__(np.hypot(xx - w['spots'][str(p)][0], yy - w['spots'][str(p)][1]) < R[p] + 1.5) for p in SEA_OWNER]; RIV = np.full((h, wd), 99.); PAIR = {frozenset((keys.index(a), keys.index(b))) for a, b in warp.LINE}
for (a, b), M in warp.LINE.items():
    ia, ib = keys.index(a), keys.index(b); g = np.stack([xx.ravel(), yy.ravel()], 1); from scipy.spatial import cKDTree; d, n = cKDTree(M).query(g); tg = np.gradient(nd.gaussian_filter1d(M, 3, axis=0), axis=0)[n]; side = (tg[:, 0] * (g[:, 1] - M[n, 1]) - tg[:, 1] * (g[:, 0] - M[n, 0])).reshape(h, wd); d = d.reshape(h, wd); n = n.reshape(h, wd)
    two_ = ((ow == ia) | (ow == ib)) & ~SEA_; near = two_ & (d < 7) & (n > 1) & (n < len(M) - 2); s_ = np.sign(side[near & (ow == ia)].sum()); assert s_ != 0; ow = np.where(near, np.where(side * s_ > 0, ia, ib), ow); RIV = np.where((n > 1) & (n < len(M) - 2), np.minimum(RIV, d), RIV)
F_ = {k: warp.field(k) for k in keys}; put = lambda k, x, y: next((x - d[0], y - d[1]) for d in [F_[k][min(int(max(y, 0) * 10), 899), min(int(max(x, 0) * 10), 1599)]])   # where a spot of a painting comes to lie (near enough)
score = []; lock = np.zeros((h, wd), bool)
for i, k in enumerate(keys):
    b = box[k]; m = ow == i; s = (nd.distance_transform_edt(m) - nd.distance_transform_edt(~m)) / Q; f = np.array([1672 / b[2], 941 / b[3]] * 2)
    for r in open(f'read/{k}-{PIC[k]}.txt'):
        c = [q.strip() for q in r.split('|')]
        if len(c) > 2 and (c[0].isdigit() or c[0].startswith('CITY')) and c[1].count(',') == 3 and c[2] != 'missing':
            u = np.array(list(map(float, c[1].split(',')))) / f; x0, y0, x1, y1 = u[0] + b[0], u[1] + b[1], u[2] + b[0], u[3] + b[1]; e = ((xx - (x0 + x1) / 2) / ((x1 - x0) / 2 + .35)) ** 2 + ((yy - (y0 + y1) / 2) / ((y1 - y0) / 2 + .35)) ** 2; dx_, dy_ = put(k, (x0 + x1) / 2, (y0 + y1) / 2); dx_ -= (x0 + x1) / 2; dy_ -= (y0 + y1) / 2; e = ((xx - dx_ - (x0 + x1) / 2) / ((x1 - x0) / 2 + .35)) ** 2 + ((yy - dy_ - (y0 + y1) / 2) / ((y1 - y0) / 2 + .35)) ** 2; s = np.where(e < np.where(np.isin(ow, [q for q in range(9) if frozenset((i, q)) in PAIR]), .95, 1.25), np.maximum(s, 40 - 8 * e), s)
    X_, Y_ = xx + F_[k][..., 0], yy + F_[k][..., 1]; s[(X_ < b[0] + .3 * (b[0] > .05)) | (Y_ < b[1] + .3 * (b[1] > .05)) | (X_ > b[0] + b[2] - .3 * (b[0] + b[2] < 159.9)) | (Y_ > b[1] + b[3] - .3 * (b[1] + b[3] < 89.9))] = -1e6; score.append(s)
score = np.array(score); order = np.argsort(-score, 0)[:2]; top = np.take_along_axis(score, order, 0); lab = order[0]; none = top[0] < -1e5
two = (order[0] < 9) & (top[1] > -1e5) & ~none; print('two landmarks on one spot', round(((top[0] > 29) & (top[1] > 29)).mean() * 100, 2), '%; not covered', round(none.mean() * 100, 1), '%, of it land', round((none & (z['area'][(np.arange(h) * 4 / Q).astype(int)][:, (np.arange(wd) * 4 / Q).astype(int)] >= 0)).mean() * 100, 2), '%')
# 1. the pieces at the size of the map; for the seam at half of it
def piece(k, K):
    b = box[k]; x0, y0 = round(b[0] * K), round(b[1] * K); hh, ww = 90 * K, 160 * K; o = np.array(Image.open(f'raw/pics/{k}-{PIC[k]}.png').convert('RGB').resize((round(b[2] * K), round(b[3] * K)), Image.LANCZOS), dtype='float32')
    o = o[max(0, -y0):hh - y0, max(0, -x0):ww - x0]; x0, y0 = max(0, x0), max(0, y0); o = np.pad(o, ((y0, hh - y0 - o.shape[0]), (x0, ww - x0 - o.shape[1]), (0, 0)), mode='edge')
    f = F_[k]
    if not f.any(): return o
    ys, xs = np.nonzero(np.abs(f).max(-1) > .004); ya, yb, xa, xb = ys.min() * K // 10, (ys.max() + 1) * K // 10, xs.min() * K // 10, (xs.max() + 1) * K // 10; g = np.mgrid[ya:yb, xa:xb].astype('float32'); u, v = [nd.map_coordinates(f[..., q], g * 10 / K, order=1, mode='nearest') * K for q in (0, 1)]
    o[ya:yb, xa:xb] = np.stack([nd.map_coordinates(o[..., q], [g[0] + v, g[1] + u], order=3 if K > 12 else 1, mode='nearest') for q in range(3)], -1); return o
k2 = 10; sm = np.stack([nd.gaussian_filter(piece(k, k2), (1, 1, 0)) for k in keys]); big = lambda a, n=k2 // Q: np.kron(a, np.ones((n, n), a.dtype)) if n > 1 else a
o0, o1 = big(order[0]), big(order[1]); dif = np.abs(np.take_along_axis(sm, o0[None, ..., None], 0)[0] - np.take_along_axis(sm, o1[None, ..., None], 0)[0]).mean(-1)
rb = np.array([[frozenset((i_, j_)) in PAIR for j_ in range(9)] for i_ in range(9)])[order[0], order[1]] & (RIV < 6); free = big(two & np.where(rb, RIV < .45, top[0] - top[1] < 2 * BAND)); mark = np.where(free, 0, np.where(big(none), 10, o0 + 1)).astype('int32'); lab2 = nd.watershed_ift((255 - np.clip(nd.gaussian_filter(dif, 1.5) * 3, 0, 255)).astype('uint8'), mark); del sm
def cut(L_):   # how much of every landmark's box its own kingdom holds
    for i, k in enumerate(keys):
        b = box[k]; f = np.array([1672 / b[2], 941 / b[3]] * 2)
        for r in open(f'read/{k}-{PIC[k]}.txt'):
            c = [q.strip() for q in r.split('|')]
            if len(c) > 2 and (c[0].isdigit() or c[0].startswith('CITY')) and c[1].count(',') == 3:
                u = np.array(list(map(float, c[1].split(',')))) / f; c0, c1 = put(k, (u[0] + u[2]) / 2 + b[0], (u[1] + u[3]) / 2 + b[1]); hw, hh_ = (u[2] - u[0]) / 2, (u[3] - u[1]) / 2; q = L_[max(0, int((c1 - hh_) * k2)):int((c1 + hh_) * k2) + 1, max(0, int((c0 - hw) * k2)):int((c0 + hw) * k2) + 1]; own = (q == i + 1).mean()
                if own < .93: n = np.bincount(q.ravel(), minlength=11); n[i + 1] = 0; yield k, c[0], FL.MARK.get(int(c[0])) if c[0].isdigit() else '', round(float(own), 2), 'to ' + (keys + ['sea'])[n.argmax() - 1]
for t in cut(lab2): print('  cut', *t)
Image.fromarray(lab2.astype('uint8')).save('raw/plan/pieces.png')   # which piece every spot belongs to, 10 px a unit (10 = open sea nobody painted)
if 'try' in sys.argv:
    C = np.array([[70,110,110],[200,220,240],[60,150,70],[120,180,90],[170,60,40],[150,210,180],[210,170,60],[200,130,220],[240,190,110],[20,40,80]], 'uint8'); Image.fromarray(C[np.where(big(none), 9, lab2 - 1)]).save('raw/plan/labels.png'); la = big(z['area'][(np.arange(h) * 4 / Q).astype(int)][:, (np.arange(wd) * 4 / Q).astype(int)] >= 0); print('land not covered', round((big(none) & la).sum() / la.sum() * 100, 2), '% of the land'); sys.exit()
print('change along the seams', round(float(dif[(nd.maximum_filter(lab2, 3) != nd.minimum_filter(lab2, 3)) & ~big(none)].mean()), 1), 'in the whole band', round(float(dif[free].mean()), 1))
# 2. weights: sharp on land, soft over some units in open water
deep = nd.distance_transform_edt(z['sea'] & (z['area'] < 0)) / 4; up = lambda a: np.array(Image.fromarray((a * 255).clip(0, 255).astype('uint8')).resize((W, H), Image.BICUBIC), dtype='float32') / 255
soft = up(np.clip((deep - 1.2) / 2, 0, 1)); L = 5
def down(a): return nd.gaussian_filter(a, (1.2, 1.2) + (0,) * (a.ndim - 2))[::2, ::2]
def rise(a, s): r = nd.zoom(a, (2, 2) + (1,) * (a.ndim - 2), order=1, grid_mode=True, mode='nearest')[:s[0], :s[1]]; return np.pad(r, [(0, s[0] - r.shape[0]), (0, s[1] - r.shape[1])] + [(0, 0)] * (a.ndim - 2), mode='edge')
PCH = 9
num = [0] * (L + 1); den = [0] * (L + 1)
def add(img, wt):
    for n in range(L + 1):
        if n < L: d = down(img); lap = img - rise(d, img.shape)
        else: lap = img
        num[n] = num[n] + lap * wt[..., None]; den[n] = den[n] + wt
        if n < L: img, wt = d, down(wt)
B0_ = [box[k] for k in keys]; low = np.zeros((90, 160, 3)); have = np.zeros((90, 160)); waves = None
for i, k in enumerate(keys):
    m = lab2 == i + 1; a = up(m); b = up(nd.gaussian_filter(m.astype('float32'), 1.6 * k2)); inside = np.zeros((H, W), 'float32'); q = box[k]; inside[max(0, round(q[1] * K)):max(0, round((q[1] + q[3]) * K)), max(0, round(q[0] * K)):round((q[0] + q[2]) * K)] = 1
    d = nd.distance_transform_edt(np.pad(inside[::5, ::5] > 0, 1, mode='edge'))[1:-1, 1:-1]; inside = np.array(Image.fromarray(np.clip(d / 12, 0, 1).astype('float32')).resize((W, H), Image.BILINEAR)); img = piece(k, K); wt = a * (1 - soft) + b * soft * inside; add(img, wt)
    c = m & (big(z['sea'][(np.arange(h) * 4 / Q).astype(int)][:, (np.arange(wd) * 4 / Q).astype(int)]) > 0); g = nd.uniform_filter(c.astype('float32'), k2)[k2 // 2::k2, k2 // 2::k2] > .99; t = img[K // 2::K, K // 2::K]; t = nd.uniform_filter(img, (K, K, 1))[K // 2::K, K // 2::K]; low[g] = t[g]; have[g] = 1
    e = nd.minimum_filter(((deep > 2.5)[::4, ::4] & (nd.uniform_filter(m.astype('float32'), k2)[k2 // 2::k2, k2 // 2::k2] > .99)).astype('uint8'), 9)   # a clean piece of open sea, 9 x 9 units
    for y, x in np.argwhere(e):
        if y < 5 or x < 5 or y > 84 or x > 154 or any((abs(B0_[i_][0] + u_[0] * B0_[i_][2] - x) < u_[2] * B0_[i_][2] + 5.5) and (abs(B0_[i_][1] + u_[1] * B0_[i_][3] - y) < u_[3] * B0_[i_][3] + 5.5) for i_, k_ in enumerate(keys) for u_ in MK[k_]): continue   # nothing painted in it or near it
        n = img[(y - 4) * K:(y + 5) * K, (x - 4) * K:(x + 5) * K]; g6 = nd.gaussian_filter(n, (6, 6, 0)); v = float(g6.std((0, 1)).mean() + .5 * np.abs(g6 - g6.mean((0, 1))).max())
        if waves is None or v < waves[0]: waves = (v, n.copy(), k, (int(x), int(y)))
print('waves taken from', waves[2:], 'unevenness', round(waves[0], 1))
# 3. the open sea nobody painted: their own waves on the colour of the nearest sea
j = nd.distance_transform_edt(have == 0, return_indices=True)[1]; c = nd.gaussian_filter(low[j[0], j[1]], (3, 3, 0)).astype('float32'); c = np.stack([np.array(Image.fromarray(c[..., q]).resize((W, H), Image.BICUBIC)) for q in range(3)], -1)
n = waves[1] - nd.gaussian_filter(waves[1], (20, 20, 0)); n = np.concatenate([n, n[:, ::-1]], 1); n = np.concatenate([n, n[::-1]], 0); n = np.tile(n, (H // n.shape[0] + 1, W // n.shape[1] + 1, 1))[:H, :W]; a = up(lab2 == 10); b = up(nd.gaussian_filter((lab2 == 10).astype('float32'), 1.6 * k2)); add(c + n, a * (1 - soft) + b * soft + 1e-4)
out = num[L] / den[L][..., None]
for q in range(L - 1, -1, -1): out = rise(out, num[q].shape) + num[q] / np.maximum(den[q], 1e-6)[..., None]
Image.fromarray(out.clip(0, 255).astype('uint8')).save('raw/pics/joined.png'); print('joined', (W, H), PIC)
