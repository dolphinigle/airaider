"""Cuts the eight carved frames out of raw/pics/frames-a2|b2.png -> E-0722 raw/pics/fr/<award>.png (ink only, the rest clear) and measures the empty inside: fr.json {award: [top, bottom, left, right] as shares}."""
import glob, json, os; import numpy as np; from PIL import Image
O = glob.glob('../E-0722-*')[0] + '/raw/pics/fr/'; os.makedirs(O, exist_ok=True); F = {}
def gap(v):   # the longest empty stretch
    b, s = (0, 0), None
    for i, x in enumerate(list(v) + [True]):
        if not x and s is None: s = i
        if x and s is not None: b = max(b, (s, i), key=lambda q: q[1] - q[0]); s = None
    return b
for k, names in dict(a='fighter worker thrall tough', b='thinker star hurt loaner').items():
    im = Image.open(f'raw/pics/frames-{k}2.png').convert('RGB'); a = np.asarray(im).astype(int); L = a.mean(2); d = L < 190; H, W = d.shape
    my = min(range(int(H * .42), int(H * .58)), key=lambda y: d[y].sum()); mx = min(range(int(W * .42), int(W * .58)), key=lambda x: d[:, x].sum())
    for n, (y0, y1, x0, x1) in zip(names.split(), [(0, my, 0, mx), (0, my, mx, W), (my, H, 0, mx), (my, H, mx, W)]):
        q = d[y0:y1, x0:x1]; ys = np.where(q.sum(1) > 2)[0]; xs = np.where(q.sum(0) > 2)[0]; b = (x0 + xs[0], y0 + ys[0], x0 + xs[-1] + 1, y0 + ys[-1] + 1); p = d[b[1]:b[3], b[0]:b[2]]; h, w = p.shape
        t = gap(p[:, w // 2 - 20:w // 2 + 20].any(1)); s = gap(p[int(h * .5) - 30:int(h * .5) + 30].any(0)); F[n] = [round(float(v), 3) for v in (t[0] / h, t[1] / h, s[0] / w, s[1] / w)]
        c = np.asarray(im.crop(b)).astype(float); al = np.clip((238 - c.mean(2)) / (238 - 90), 0, 1); Image.fromarray(np.dstack([np.full(al.shape + (3,), (58, 34, 20)), al * 255]).astype('uint8')).save(O + n + '.png'); print(n, (w, h), F[n])
json.dump(F, open(O + 'fr.json', 'w'))
