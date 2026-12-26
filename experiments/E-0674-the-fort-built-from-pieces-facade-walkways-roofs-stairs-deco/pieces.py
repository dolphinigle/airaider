"""The drawn sheets cut into the kit.  python3 pieces.py [sheet ...] -> raw/page/k/<piece>.webp and raw/kit/kit.json: each piece's size and the point (ax, ay) that sits on its place in the fort (a seam and a storey's floor line, F)"""
import sys, os, json, numpy as np; from PIL import Image; import cut as C, plan as P; from multiprocessing import Pool
H = C.H; O = H + '/raw/page/k'; os.makedirs(O, exist_ok=True); L, R = P.L, P.R; TOP = 100 - 720   # a frame sheet's lintel top (y 100) lies on a room's top, 720 above F: F is at y 820
def al(im): return np.asarray(im)[..., 3]
def fade(im, l=0, t=0, r=0, b=0):   # earth melts into earth: the piece's outer sides thin out
    a = np.asarray(im).astype(float).copy(); h, w = a.shape[:2]; x, y = np.arange(w), np.arange(h); f = lambda v, n: np.clip(v/n, 0, 1) if n else np.ones_like(v, float)
    a[..., 3] *= (f(x, l)*f(w-1-x, r))[None]*(f(y, t)*f(h-1-y, b))[:, None]; return Image.fromarray(a.astype('uint8'), 'RGBA')
def one(i):
    K = {}
    if i in P.W: im = Image.open(f'{H}/raw/pics/{i}.png').convert('RGB'); im = im.resize((1280, 720), Image.LANCZOS) if 'empty' in i else im; im.save(f'{O}/{i}.webp', quality=88, method=4); return {i: [im.width, im.height, 0, 0]}
    f = f'{H}/raw/kit/{i}.png'
    if not os.path.exists(f) or os.path.getmtime(f) < os.path.getmtime(f'{H}/raw/pics/{i}.png'): C.key(i).save(f)
    im = Image.open(f)
    def put(n, box, ax=None, ay=None, g=None): c = (g or (lambda q: q))(im.crop(tuple(map(round, box)))); c.save(f'{O}/{n}.webp', quality=90, method=4); K[n] = [c.width, c.height, round(c.width/2 if ax is None else ax-box[0], 1), round(c.height if ay is None else ay-box[1], 1)]
    A = al(im) > 100
    if i in ('front-a', 'front-b', 'deep'):
        n = i[-1] if i != 'deep' else 'deep'; top = next(y for y, v in enumerate(A.mean(1)) if v > .6)
        for s, x in (('1', L), ('2', R)):
            r = [q for q in C.runs(A[700]) if abs(sum(q)/2-x) < 70]; m = sum(r[0])/2; put(f'post-{n}{s}', (m-66, max(0, top-60), m+66, 850), m, top+720)
        put(f'brace-{n}', (L, top-4, R, top+200), L, top+720)
    elif i == 'strips':
        w = C.runs(A.mean(1) > .5)
        for n, (a, b) in zip('ab', w[:2]): put(f'deck-{n}', (L, a-2, R, b+3), L, a+50); put(f'deck-end-{n}', (L, a-2, L+60, b+3), L, a+50)
        for n, y in (('a', 560), ('b', 760)):
            q = A[y+36:y+44].all(0); c = [sum(r)/2 for r in C.runs(q, 4)]; near = lambda x: min(c, key=lambda v: abs(v-x)); a, b = near(L), near(R); print('  rail', n, 'posts at', [round(v) for v in c]); ys = np.flatnonzero(A[y-30:y+110].any(1))+y-30; box = (round(a), ys[0], round(b), ys[-1]+1)
            r = im.crop(box).resize((1280, box[3]-box[1]), Image.LANCZOS); r.save(f'{O}/rail-{n}.webp', quality=90, method=4); K[f'rail-{n}'] = [1280, r.height, 0, r.height-8]
    elif i.startswith('roof'): b = im.getbbox(); r = [q for q in C.boxes(al(im))]; b = (min(q[0] for q in r), min(q[1] for q in r), max(q[2] for q in r), max(q[3] for q in r)); put(i, b, (b[0]+b[2])/2, b[3]-26+720)
    elif i == 'stair': r = C.boxes(al(im), 3000); b = (min(q[0] for q in r), min(q[1] for q in r), max(q[2] for q in r), max(q[3] for q in r)); put('stair', b, (b[0]+b[2])/2, b[3]); print('  stair', b)
    elif i.startswith('kind'):   # three loose ornaments: the side ones shrink onto the posts, the middle one onto the beam, so the room stays open
        q = im.crop((L, 90, R, 830)); c = np.asarray(q)[..., 3].max(0) > 60; run = C.runs(c, 3); lo = max(b for a, b in run if (a+b)/2 < 250); hi = min(a for a, b in run if (a+b)/2 > 1030); out = Image.new('RGBA', (1400, 740)); lo, hi = min(lo, 245), max(hi, 1035)
        for n, (a, b) in (('l', (0, lo)), ('m', (lo+1, hi-1)), ('r', (hi, 1280))):
            if n != 'm' and i not in ('kind-morale', 'kind-gatherers'): continue   # side ornaments only where they bring colour; the rest is brown on brown
            p = q.crop((a, 0, b, 740)); bb = p.getbbox(); p = p.crop(bb); tall = p.height > 520; z = .5 if i == 'kind-morale' and n == 'm' else .7; p = p.resize((round(p.width*z), p.height if tall and n != 'm' else round(p.height*z)), Image.LANCZOS); y = bb[1] if tall or n == 'm' else round(bb[1]+(bb[3]-bb[1])*(1-z)*.5)
            out.alpha_composite(p, ({'l': 60+12, 'm': 700-p.width//2, 'r': 60+1280-12-p.width}[n], y))
        out.save(f'{O}/{i}.webp', quality=90, method=4); K[i] = [1400, 740, 60, 730]
    elif i == 'pit':
        put('pit-l', (0, 0, 250, 860), 170, 0, lambda q: fade(q, l=110, t=60, b=60)); put('pit-r', (1422, 0, 1672, 860), 1502, 0, lambda q: fade(q, r=110, t=60, b=60)); put('pit-b', (196, 690, 1476, 941), 196, 760, lambda q: fade(q, b=110, l=50, r=50))
    elif i == 'grass': w = C.runs(A.mean(1) > .5); [put(f'grass-{n}', (0, a-60, 1672, b+60), 0, (a+b)/2) for n, (a, b) in zip('ab', w)]
    else:
        B = C.boxes(al(im), 150); used = {}
        for q in B:   # every loose part goes to the plan area its middle is nearest
            m = ((q[0]+q[2])/2, (q[1]+q[3])/2); S = [s[1] for s in P.J[i][1]]; d = [max(s[0]-m[0], m[0]-s[2], 0)+max(s[1]-m[1], m[1]-s[3], 0) for s in S]; k = d.index(min(d)); u = used.get(k, q); used[k] = (min(u[0], q[0]), min(u[1], q[1]), max(u[2], q[2]), max(u[3], q[3]))
        for k, b in sorted(used.items()): put(f'{i}-{k}', b)
        print(' ', i, len(used), 'of', len(P.J[i][1]), 'pieces')
    return K
if __name__ == '__main__':
    T = [i for i in (sys.argv[1:] or [*P.J, *P.W]) if os.path.exists(f'{H}/raw/pics/{i}.png')]; f = H + '/raw/kit/kit.json'; K = json.load(open(f)) if os.path.exists(f) else {}
    with Pool(3) as p: [K.update(k) for k in p.imap_unordered(one, T)]
    json.dump(K, open(f, 'w')); print(len(K), 'pieces from', len(T), 'sheets')
