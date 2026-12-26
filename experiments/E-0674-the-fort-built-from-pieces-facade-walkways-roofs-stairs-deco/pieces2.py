"""Round 2's kit: clean timber as light as the concept picture's (its post: light 141, the wall behind it about 70), cut from the round 2 sheets.  python3 pieces2.py"""
import json, numpy as np, cut as C, plan as P; from PIL import Image; from multiprocessing import Pool
H, O, L, R = C.H, C.H + '/raw/page/k', P.L, P.R
def tone(im, to, sat=.8):   # the piece's middle light -> `to`; a little less orange
    a = np.asarray(im).astype(float).copy(); s = a[..., 3] > 200; g = a[..., :3].mean(-1, keepdims=True); k = np.clip(to/np.median(g[s]), .75, 1.3); v = (g+(a[..., :3]-g)*sat)*k; a[..., :3] = np.clip(np.where(v > 225, 225+(v-225)*.4, v), 0, 255); return Image.fromarray(a.astype('uint8'), 'RGBA')
def one(i):
    im = C.key(i); K = {}; A = np.asarray(im)[..., 3] > 100
    def put(n, box, ax=None, ay=None, src=None): c = (src or im).crop(tuple(map(round, box))); c.save(f'{O}/{n}.webp', quality=92, method=4); K[n] = [c.width, c.height, round(c.width/2 if ax is None else ax-box[0], 1), round(c.height if ay is None else ay-box[1], 1)]
    if i in ('front2', 'deep2'):
        im = tone(im, 141 if i == 'front2' else 104); n = 'a' if i == 'front2' else 'deep'
        for k, x in ((1, L), (2, R)): q = [q for q in C.runs(A[700]) if abs(sum(q)/2-x) < 70][0]; m = sum(q)/2; put(f'post-{n}{k}', (m-62, 40, m+62, 852), m, 820); (n == 'a') and put(f'wrap-{k}', (m-60, 80, m+60, 166), m, 123)
        put(f'brace-{n}', (L, 92, R, 268), L, 820)
    elif i == 'strips2':
        w = [q for q in C.runs(A.mean(1) > .5) if q[1] < 480 and q[1]-q[0] > 50]; print('decks', w)
        for n, (a, b) in zip('ab', w): put(f'deck-{n}', (L, a-1, R, b+2), L, a+36)
        for n, y in (('a', 560), ('b', 760)):
            c = [sum(r)/2 for r in C.runs(A[y+48:y+70].all(0), 8)]; near = lambda x: min(c, key=lambda v: abs(v-x)); a, b = near(L), near(R); ys = np.flatnonzero(A[y-30:y+110].any(1))+y-30; r = im.crop((round(a), ys[0], round(b), ys[-1]+1)).resize((1280, ys[-1]+1-ys[0]), Image.LANCZOS); r = tone(r, 135); r.save(f'{O}/rail-{n}.webp', quality=92, method=4); K[f'rail-{n}'] = [1280, r.height, 0, r.height-6]; print('rail posts', [round(v) for v in c])
    elif i in ('gable2', 'wing2'): b = im.getbbox(); r = np.flatnonzero((A[500:640].mean(1) > .78))+500; print(i, b, 'beam', r[0], r[-1]); put(i[:-1], b, 836, 560+720)
    elif i == 'lid2':
        q = [q for q in C.boxes(np.asarray(im)[..., 3], 30000)]; print('lids', q)
        for n, y0, b in zip('ab', (120, 560), sorted(q, key=lambda q: q[1])): put(f'lid-{n}', (L, b[1], R, b[3]), L, y0+134+720)
    elif i == 'stair2': r = C.boxes(np.asarray(im)[..., 3], 3000); b = (min(q[0] for q in r), min(q[1] for q in r), max(q[2] for q in r), max(q[3] for q in r)); im = tone(im, 132); print('stair', b); put('stair', b, (b[0]+b[2])/2, 862, im)
    elif i == 'parts2':
        S = [s[1] if s[0] == 'r' else (s[1][0][0], s[1][2][1], s[1][3][0], s[1][0][1]) for s in P.N2[i][1]]; u = {}
        for q in C.boxes(np.asarray(im)[..., 3], 150):
            m = ((q[0]+q[2])/2, (q[1]+q[3])/2); d = [max(s[0]-m[0], m[0]-s[2], 0)+max(s[1]-m[1], m[1]-s[3], 0) for s in S]; k = d.index(min(d)); k = k-2 if k in (2, 3) else k; o = u.get(k, q); u[k] = (min(o[0], q[0]), min(o[1], q[1]), max(o[2], q[2]), max(o[3], q[3]))
        N = {0: 'corner-0', 1: 'corner-1', **{4+k: f'lamp-{k}' for k in range(5)}, **{9+k: f'stake-{k}' for k in range(3)}, 12: 'crest', 13: 'pennon'}; print('parts', {N[k]: b for k, b in sorted(u.items()) if k in N})
        for k, b in u.items(): put(N[k], b, None, b[1] if 'lamp' in N[k] or N[k] == 'pennon' else None)
    return K
if __name__ == '__main__':
    f = H + '/raw/kit/kit.json'; K = json.load(open(f))
    with Pool(3) as p: [K.update(k) for k in p.imap_unordered(one, P.N2)]
    json.dump(K, open(f, 'w')); print(len(K))
