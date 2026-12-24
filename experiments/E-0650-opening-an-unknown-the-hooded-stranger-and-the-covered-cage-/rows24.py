# Rounds 24 and 25: each proposal sheet in a dim room, trims dyed to the stars: raw/pics/<sheet>-row.png.  python3 rows24.py <sheet>...
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
g = {'__file__': os.path.abspath('covers3.py'), '__name__': 'm'}; exec(open('covers3.py').read(), g)
def go(k):
    cap, rel, tier = k.startswith('c24-cap'), k.startswith('c24-rel'), k.startswith('c25')
    a = np.asarray(Image.open(f'raw/pics/{k}.png').convert('RGB')); K = g['K'].key(a.copy()); K = np.asarray(K[0] if isinstance(K, tuple) else K).astype('uint8').copy(); l, _ = N.label(N.binary_dilation(K[..., 3] > 60, iterations=2)); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); n = 5 if cap else 4
    ids = sorted(np.argsort(s)[::-1][:n], key=lambda i: b[i - 1][1].start); im = []
    for i in ids: m = K.copy(); m[l != i] = 0; q = Image.fromarray(m, 'RGBA'); im.append(q.crop(q.getbbox()))
    if s[ids].min() < 60000 or max(q.width for q in im) > 640: # figures touch: cut at the n-1 emptiest columns, each part at least 210 wide
        m0 = K[..., 3] > 60; xs = np.where(m0.any(0))[0]; lo, hi = xs[0], xs[-1] + 1; c = m0.sum(0).astype(float); W = 210; best = {lo: (0., [])}
        for _ in range(n - 1):
            nx = {}; items = sorted(best.items()); p = 0; cur = None
            for x in range(lo + W, hi):
                while p < len(items) and items[p][0] <= x - W:
                    if cur is None or items[p][1][0] < cur[0]: cur = items[p][1]
                    p += 1
                if cur: nx[x] = (cur[0] + c[x], cur[1] + [x])
            best = nx
        cut = min((v for x, v in best.items() if x <= hi - W), key=lambda v: v[0]); print(k, 'cut at', cut); e = [lo] + cut[1] + [hi]; im = []
        for x0, x1 in zip(e, e[1:]):
            m = K.copy(); m[:, :x0] = 0; m[:, x1:] = 0; r, _ = N.label(m[..., 3] > 60); z = np.bincount(r.ravel()); z[0] = 0; m[~np.isin(r, np.where(z > 1500)[0])] = 0; q = Image.fromarray(m, 'RGBA'); im.append(q.crop(q.getbbox()))
    size = [q.size for q in im]; full = im[0].height; stars = (4, 3, 2, 5) if cap else (2, 3, 4, 5)
    if cap: im = im[1:]
    if tier: im = [im[1], im[0], im[2], im[3]]
    B = Image.open('mock/art/bg-pens.jpg' if cap else 'mock/art/bg-gate.jpg').convert('RGBA'); B = Image.blend(B, Image.new('RGBA', B.size, (0, 0, 0, 255)), .35 if not cap else .25); z = 620 / full if not rel else min(470 / max(q.height for q in im), 330 / max(q.width for q in im))
    for q, c, x in zip(im, stars, (230, 610, 990, 1370)): q = g['dye'](q, c); q = q.resize((int(q.width * z), int(q.height * z)), Image.LANCZOS); B.alpha_composite(q, (min(max(0, x - q.width // 2), 1600 - q.width), 835 - q.height))
    B.convert('RGB').save(f'raw/pics/{k}-row.png'); return k, [int(x) for x in np.sort(s)[::-1][:7]], size
if __name__ == '__main__':
    with PP(3) as ex: [print(x) for x in ex.map(go, sys.argv[1:])]
