"""Cuts the pedestals out of raw/pics/pedestals-d|e|f.png -> E-0722 raw/pics/ped/<award>.png (transparent outside) and prints where the feet stand (the top of the pedestal, a share of the height)."""
import glob, json, os
from PIL import Image, ImageDraw
import numpy as np
O = glob.glob('../E-0722-*')[0] + '/raw/pics/ped/'; os.makedirs(O, exist_ok=True); K = {'d': 'fighter worker thrall tough thinker star', 'e': 'hurt boss never raid teacher earner', 'f': 'new happy grumpy'}
def runs(v, g):
    o, s, e = [], None, 0
    for i, x in enumerate(v > 3):
        if x: s = i if s is None else s; e = i
        elif s is not None and i - e > g: o.append((s, e + 1)); s = None
    if s is not None: o.append((s, e + 1))
    return [q for q in o if q[1] - q[0] > 90]
F = {}
for k, names in K.items():
    im = Image.open(f'raw/pics/pedestals-{k}.png').convert('RGB'); d = np.asarray(im.convert('L')).astype(int) < 215; names = names.split(); B = []
    rows = runs(d.sum(1), 10) if k != 'f' else [(0, im.height)]
    for y0, y1 in rows:
        for x0, x1 in runs(d[y0:y1].sum(0), 10):
            q = np.where(d[y0:y1, x0:x1].any(1))[0]; B.append((x0, y0 + q[0], x1, y0 + q[-1] + 1))
    print(k, im.size, len(B), 'pieces for', len(names))
    for n, b in zip(names, B):
        c = im.crop((max(0, b[0] - 4), max(0, b[1] - 4), b[2] + 4, b[3] + 4)); w = Image.new('RGB', (c.width + 2, c.height + 2), 'white'); w.paste(c, (1, 1))
        ImageDraw.floodfill(w, (0, 0), (255, 0, 255), thresh=60); a = np.asarray(w); m = (a == (255, 0, 255)).all(2); r = np.dstack([np.asarray(w), np.where(m, 0, 255).astype('uint8')]); Image.fromarray(r).crop((1, 1, w.width - 1, w.height - 1)).save(O + n + '.png')
        h = np.asarray(c.convert('L')).astype(int) < 215; mid = h[:, c.width // 2 - 25:c.width // 2 + 25].sum(1) > 25; F[n] = round(int(np.argmax(mid)) / c.height, 3); print(' ', n, c.size, 'feet at', F[n])
json.dump(F, open(O + 'feet.json', 'w'))
