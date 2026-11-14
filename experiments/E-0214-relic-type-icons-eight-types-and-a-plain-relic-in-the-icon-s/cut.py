# E-0214: E-0212's cut.py (E-0205's), unchanged. E-0212: E-0205's cut.py, unchanged.
# E-0205: E-0198's cut.py with the seed and fill distances as options (SEED, FILL env; defaults are E-0198's 50 and 150).
# E-0198: cut one keyed 3x3 sheet into nine transparent PNGs.
# The background is removed by flood fill from each cell's border (pixels close to the key colour and connected to the edge),
# so key-coloured parts INSIDE an icon's dark outline survive. Edge pixels get partial alpha by their distance to the key colour.
#   python3 cut.py <sheet.png> <out dir> <name1,name2,...name9>
import sys, os
from collections import deque
import numpy as np
from PIL import Image

src, outdir, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
SEED, FILL = float(os.environ.get('SEED', 50)), float(os.environ.get('FILL', 150))
KEY = np.array([255, 0, 255], dtype=np.float32)
img = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
H, W, _ = img.shape
cw = W / 3
for i, name in enumerate(names):
    x0, y0 = round((i % 3) * cw), round((i // 3) * cw)
    c = img[y0:y0 + int(cw), x0:x0 + int(cw)]
    h, w, _ = c.shape
    d = np.sqrt(((c - KEY) ** 2).sum(axis=2))          # distance to magenta, 0..441
    bg = np.zeros((h, w), bool)
    # seeds: every near-pure key pixel (the border ground AND magenta holes enclosed by an outline, e.g. a buckle or a ring)
    seeds = np.argwhere(d < SEED)
    bg[d < SEED] = True
    q = deque(map(tuple, seeds))
    while q:
        yy, xx = q.popleft()
        for ny, nx in ((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx] and d[ny, nx] < FILL:
                bg[ny, nx] = True; q.append((ny, nx))
    alpha = np.where(bg, np.clip((d - (SEED + 10)) / (FILL - SEED - 10), 0, 1), 1.0)   # soft edge: near-key = clear, halo fades
    # despill: pull the magenta cast out of the semi-transparent fringe
    rgb = c.copy()
    fringe = alpha < 1
    g = rgb[..., 1]
    rgb[..., 0] = np.where(fringe, np.minimum(rgb[..., 0], np.maximum(g, rgb[..., 0] * 0.6)), rgb[..., 0])
    rgb[..., 2] = np.where(fringe, np.minimum(rgb[..., 2], np.maximum(g, rgb[..., 2] * 0.6)), rgb[..., 2])
    # keep the icon, drop stray bits of a neighbour's icon: alpha islands smaller than 3% of the largest go clear
    solid = alpha > 0.03
    lab = np.zeros((h, w), np.int32); sizes = [0]
    for sy in range(h):
        for sx in range(w):
            if solid[sy, sx] and not lab[sy, sx]:
                k = len(sizes); lab[sy, sx] = k; q = deque([(sy, sx)]); n = 0
                while q:
                    yy, xx = q.popleft(); n += 1
                    for ny, nx in ((yy + 1, xx), (yy - 1, xx), (yy, xx + 1), (yy, xx - 1)):
                        if 0 <= ny < h and 0 <= nx < w and solid[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = k; q.append((ny, nx))
                sizes.append(n)
    big = max(sizes)
    keep = np.array([s >= 0.03 * big for s in sizes]); keep[0] = False
    alpha = np.where(keep[lab], alpha, 0)
    out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
    im = Image.fromarray(out, 'RGBA')
    bbox = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    if bbox:  # trim, then centre on a square canvas with a small margin
        im = im.crop(bbox)
        s = int(max(im.size) * 1.08)
        canvas = Image.new('RGBA', (s, s), (0, 0, 0, 0))
        canvas.paste(im, ((s - im.size[0]) // 2, (s - im.size[1]) // 2))
        im = canvas
    im.resize((256, 256), Image.LANCZOS).save(f'{outdir}/{name.replace(" ", "-")}.png')
