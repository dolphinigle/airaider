"""trace.py: finds each border river in both neighbours' paintings (cheapest way along water, near the planned line) -> raw/plan/trace.json (map units) and raw/look-r/tr-<a>-<b>-<whose>.png to look at."""
import json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
# boxes0.json: the first placing; the hand-set ways below are in it
PIC = dict(tribes=3, jarldom=3, woods=6, kingdom=9, throne=3, empire=3, horde=3, isles=4, bazaar=4); box = json.load(open('raw/plan/boxes0.json')); w = json.load(open('raw/plan/world.json')); K = 10; H, W = 900, 1600
def piece(k, K=K):
    b = box[k]; o = np.array(Image.open(f'raw/pics/{k}-{PIC[k]}.png').convert('RGB').resize((round(b[2] * K), round(b[3] * K)), Image.LANCZOS)).astype(int); out = np.full((90 * K, 160 * K, 3), -1); x0, y0 = round(b[0] * K), round(b[1] * K); o = o[max(0, -y0):90 * K - y0, max(0, -x0):160 * K - x0]; x0, y0 = max(0, x0), max(0, y0); out[y0:y0 + o.shape[0], x0:x0 + o.shape[1]] = o; return out
def water(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = a.max(-1); s = (m - a.min(-1)) / np.maximum(m, 1); v = (b >= m - 2) & (g > r + 12) & (s > .28) & (m > 95); return nd.uniform_filter(v.astype(float), 5)
def path(cost, a, b):
    c = cost[::2, ::2]; h, wd = c.shape; n = np.arange(h * wd).reshape(h, wd); ok = np.isfinite(c); I, J, V = [], [], []
    for dy, dx in ((0, 1), (1, 0), (1, 1), (1, -1)):
        u = (slice(0, h - dy), slice(max(0, -dx), wd - max(0, dx))); v = (slice(dy, h), slice(max(0, dx), wd + min(0, dx))); q = ok[u] & ok[v]; s = ((c[u] + c[v]) / 2 * np.hypot(dy, dx))[q]; I += [n[u][q], n[v][q]]; J += [n[v][q], n[u][q]]; V += [s, s]
    f = lambda p: n[min(int(p[1] * K / 2), h - 1), min(int(p[0] * K / 2), wd - 1)]; g = coo_matrix((np.concatenate(V), (np.concatenate(I), np.concatenate(J))), (h * wd, h * wd)).tocsr()
    d, pre = dijkstra(g, indices=f(a), return_predecessors=True); k = f(b); o = []
    while k >= 0: o.append(((k % wd) * 2 / K, (k // wd) * 2 / K)); k = pre[k]
    return np.array(o[::-1])
# where Sonnet saw the line leave the river: the way it really runs (map units); the search stays within 1.6 units of it
HAND = {'jarldom/woods/woods': [(102.4, 9.6), (102.1, 11), (101.5, 12.8), (100.6, 14.5), (99.4, 15.9), (98.6, 17.4), (97.8, 19.1), (96.9, 20.4), (96, 22), (95.7, 25), (96.1, 27), (95.6, 30)], 'isles/bazaar/bazaar': [(95.2, 64), (95.5, 66), (96, 69), (96.8, 71.5), (97.6, 73.5), (97.2, 75.5), (97.6, 77.5), (98.1, 79)], 'empire/bazaar/bazaar': [(105.7, 57), (107.8, 57.2), (112.6, 56.6), (117.4, 57.2), (122.2, 58.2), (127, 59.6), (131.8, 58.6), (134.2, 57.7), (137.8, 59.5)]}
CUT = {'kingdom/horde/horde': lambda x, y: x < 53.6, 'kingdom/horde/kingdom': lambda x, y: x < 52.4}   # beyond this the river goes its own way
pairs = [e[:2] for e in w['edges'] if e[2] == 'river']; T = {}
if __name__ == '__main__':
    for (a, b), r in zip(pairs, w['rivers']):
        r = np.array(r); line = Image.new('L', (W, H)); ImageDraw.Draw(line).line([(x * K, y * K) for x, y in r], fill=1); far = nd.distance_transform_edt(np.array(line) == 0) / K
        for k in (a, b):
            p = piece(k); wt = water(p); inside = nd.minimum_filter(p[..., 0], 5) >= 0; key = f'{a}/{b}/{k}'; far_, r_0 = far, r
            if key in HAND: r_0 = np.array(HAND[key]); im_ = Image.new('L', (W, H)); ImageDraw.Draw(im_).line([(x * K, y * K) for x, y in r_0], fill=1); far_ = nd.distance_transform_edt(np.array(im_) == 0) / K
            cost = np.where(inside & (far_ < (1.6 if key in HAND else 6)), .06 + (1 - wt) ** 2 + .012 * far_ ** 1.5, np.inf); s = [q for q in r_0 if inside[min(int(q[1] * K), H - 1), min(int(q[0] * K), W - 1)]]
            o = path(cost, s[0], s[-1])
            onw = np.array([wt[min(int(y * K), H - 1), min(int(x * K), W - 1)] > .5 for x, y in o]); r_ = [i_ for i_ in range(len(o) - 6) if onw[i_:i_ + 6].all()]; o = o[(r_[0] if r_[0] < 25 else 0):(r_[-1] + 6 if r_[-1] + 6 > len(o) - 25 else len(o))] if r_ else o   # the ends lie on water too
            if key in CUT: o = np.array([q for q in o if CUT[key](*q)])
            if len(o) < 3: print(a, b, k, 'no way'); continue
            on = [wt[min(int(y * K), H - 1), min(int(x * K), W - 1)] for x, y in o]; d = [far[int(y * K), int(x * K)] for x, y in o]; print(f'{a}/{b} in {k}: planned {len(r)} pts, on water {np.mean(np.array(on) > .5):.2f}, from the plan median {np.median(d):.1f} most {max(d):.1f}, planned line covered {len(s) / len(r):.2f}'); T[f'{a}/{b}/{k}'] = o.round(2).tolist()
    for (a, b) in pairs:
        A, B = [np.array(T[f'{a}/{b}/{k}']) for k in (a, b)]; d = [np.hypot(*(B - q).T).min() for q in A]; print(a, b, 'the two apart: median', round(np.median(d), 1), 'most', round(max(d), 1))
    json.dump({k: [[round((x - box[k.split('/')[2]][0]) / box[k.split('/')[2]][2], 5), round((y - box[k.split('/')[2]][1]) / box[k.split('/')[2]][3], 5)] for x, y in o] for k, o in T.items()}, open('raw/plan/trace.json', 'w'))
    for t, o in T.items():
        a, b, k = t.split('/'); o = np.array(o); x0, y0, x1, y1 = o[:, 0].min() - 4, o[:, 1].min() - 4, o[:, 0].max() + 4, o[:, 1].max() + 4; q = piece(k, 25).clip(0).astype('uint8'); im = Image.fromarray(q); im2 = im.copy(); ImageDraw.Draw(im2).line([(x * 25, y * 25) for x, y in o], fill=(255, 0, 0), width=5); c = [max(0, int(x0 * 25)), max(0, int(y0 * 25)), min(4000, int(x1 * 25)), min(2250, int(y1 * 25))]; A, B = im.crop(c), im2.crop(c); tall = A.width > A.height; S = Image.new('RGB', (A.width, 2 * A.height + 10) if tall else (2 * A.width + 10, A.height), 'white'); S.paste(A, (0, 0)); S.paste(B, (0, A.height + 10) if tall else (A.width + 10, 0)); S.thumbnail((1600, 1600)); S.save(f'raw/look-r/tr-{a}-{b}-{k}.png')
