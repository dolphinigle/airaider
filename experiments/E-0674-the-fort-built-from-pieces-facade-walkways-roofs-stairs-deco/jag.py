"""Round 22: the walls between rooms with a tiny bit of unevenness down both sides, stone by stone, log by log (the designer, point 2767 on).
python3 jag.py plan   the finished strips six to a sheet, their sides already nudged course by course -> raw/plan/jag-*.png, prompts, raw/queue-jag.txt
python3 jag.py cut    the drawn sheets -> the same pieces, same names, a little wider"""
import sys, os, json, numpy as np; from PIL import Image, ImageDraw; from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); O = H+'/raw/page/k'; SRC = H+'/raw/kit/straight'; M = (255, 0, 255); STEP, X0, PAD = 278, 16, 14
SETS = [('jag-t2-u1', 't2-wall-u', range(0, 6)), ('jag-t2-u2', 't2-wall-u', range(6, 12)), *[(f'jag-t2-d{k+1}', 't2-wall-d', range(6*k, 6*k+6)) for k in range(3)], *[(f'jag-t1-u{k+1}', 'wall-u', range(6*k, min(15, 6*k+6))) for k in range(3)], *[(f'jag-t1-d{k+1}', 'wall-d', range(6*k, 6*k+6)) for k in range(3)]]
WHAT = {'t2-wall-u': ('rough brown stone blocks of a small castle', 'stone'), 't2-wall-d': ('the cellar walls of a small castle, brown fieldstone', 'stone'), 'wall-u': ('stacked golden-brown logs of a log fort', 'log'), 'wall-d': ('the cellar walls of a log fort, stones and timber props in dug earth', 'stone or timber')}
def src(n):   # the straight-sided strips, kept once
    os.makedirs(SRC, exist_ok=True); f = f'{SRC}/{n}.png'
    if not os.path.exists(f): Image.open(f'{O}/{n}.webp').convert('RGB').save(f)
    return Image.open(f).convert('RGB')
def courses(a):   # where one stone or log ends and the next begins at this side: the dark lines
    v = N.gaussian_filter1d(a.astype(float).mean(-1).mean(1), 2.5); low = N.minimum_filter1d(v, 41); y = [k for k in range(8, len(v)-8) if v[k] == low[k] and v[k] < np.median(v)*.86]; out = [0]
    for k in y:
        if k-out[-1] > 26: out.append(k)
    while len(out) and len(v)-out[-1] < 26: out.pop()
    r = out+[len(v)]; full = [r[0]]
    for q in r[1:]:
        while q-full[-1] > 130: full.append(full[-1]+82)
        full.append(q)
    return full
def jag(im, seed):   # each course reaches a few pixels in or out; rounded corners and a thin dark line along the new side
    R = np.random.default_rng(seed); a = np.asarray(im); h, w = a.shape[:2]; o = np.full((h, w+2*PAD, 3), M, 'uint8'); o[:, PAD:-PAD] = a; keep = np.ones((h, w+2*PAD), bool); o[:, :PAD] = a[:, :PAD][:, ::-1]; o[:, -PAD:] = a[:, -PAD:][:, ::-1]
    for s in (0, 1):
        c = courses(a[:, :26] if not s else a[:, -26:]); last = 0
        for p, q in zip(c, c[1:]):
            d = int(R.integers(-9, 10)); d = -d if abs(d-last) < 4 else d; last = d; e = PAD-d; y = np.arange(q-p); t = np.minimum(y, q-p-1-y); e = e+np.clip(5-t, 0, 5)
            for k in range(q-p): (keep[p+k].__setitem__(slice(0, max(0, e[k])), False) if not s else keep[p+k].__setitem__(slice(w+2*PAD-max(0, e[k]), None), False))
    o[~keep] = M; ed = keep & ~N.binary_erosion(keep, iterations=3, border_value=1); o[ed] = (o[ed]*.25+np.array([44, 26, 24])*.75).astype('uint8'); return Image.fromarray(o)
def plan():
    L = []
    for i, p, r in SETS:
        im = Image.new('RGB', (1672, 941), M)
        for k, n in enumerate(r): im.paste(jag(src(f'{p}{n}'), hash((p, n)) % 9999 if False else 100*len(p)+n), (X0+k*STEP-PAD, 0))
        im.save(f'{H}/raw/plan/{i}.png'); w, u = WHAT[p]; open(f'{H}/prompts/{i}.txt', 'w').write(f'The attached picture shows {len(r)} finished strips of wall for a side-view game: {w}. Redraw the same picture: every {u}, every decoration, every crack stays exactly where it is, with the same size, colours and light. Only the left and right sides of each strip are to be painted properly: they are a tiny bit uneven, because each {u} there ends naturally, a few pixels further in or out than the next, with its own rounded, finely outlined end, just as the picture already hints.\n\nEverything between the strips stays one flat, even magenta, #FF00FF, right up to the outline. No shadow or glow lies on the magenta. The strips run off the top and the bottom of the picture.\n\nSeen exactly straight on, no perspective. Style: Richly detailed Japanese mobile RPG anime art in vibrant colour, smooth digital colouring, sharp controlled linework, hard-edged cel shadows, highly polished. No people. No text, letters or numbers anywhere.'); L.append(f'{i} {i}')
    open(H+'/raw/queue-jag.txt', 'w').write('\n'.join(L)+'\n'); print(len(L), 'sheets')
def cut():
    import pieces3 as Q; K = {}
    for i, p, r in SETS:
        if not os.path.exists(f'{H}/raw/pics/{i}.png'): print('not drawn', i); continue
        im = Q.load(i)
        for k, n in enumerate(r):
            x = X0+k*STEP; c = im.crop((max(0, x-PAD-4), 0, x+240+PAD+4, 941)); ax = 120+x-max(0, x-PAD-4); o = src(f'{p}{n}').convert('RGBA'); c = Q.like(c, Q.med(c, (ax-54, 60, ax+54, 880)), Q.med(o, (66, 60, 174, 880))); a = np.asarray(c)[..., 3] > 128; cols = a.mean(0); half = 96; bare = 1-a[:, ax-107:ax+107].mean(); g = np.asarray(c).copy(); u = g[:, ax-109:ax+109].astype(float); al = u[..., 3:]/255; u[..., :3] = u[..., :3]*al+np.array([44, 26, 24])*(1-al); u[..., 3] = 255; g[:, ax-109:ax+109] = u.astype('uint8'); c = Image.fromarray(g, 'RGBA'); Q.save(c, f'{p}{n}', ax, 852, K); print(f'{p}{n}', c.size, 'sky inside the gap', round(100*bare, 2), '%', 'sides', int(np.flatnonzero(cols > .5)[0])-ax, int(np.flatnonzero(cols > .5)[-1])-ax)
    f = H+'/raw/kit/kit3.json'; J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w'))
if __name__ == '__main__': {'plan': plan, 'cut': cut}[sys.argv[1]]()
