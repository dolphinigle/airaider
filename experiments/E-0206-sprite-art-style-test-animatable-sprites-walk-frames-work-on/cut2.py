# E-0206 round 2: cuts raw/r2-one-<style>-<char>.png (3072x1024: splash left, nine sprites in cyan boxes right) into the splash and
# nine frames, with each frame's anchor: the feet's ground row and the torso's x (median of opaque pixels in a chest band), so loops
# hold the body still. Reports frames whose figure touches its box edge (clipping).
#   python3 cut2.py   ->  raw/frames2/<tag>-<i>.png, raw/frames2/<tag>-splash.webp, raw/frames2/meta.json
import os, glob, json, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.cluster.vq import kmeans2, vq
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw'); OUT = os.path.join(RAW, 'frames2')
os.makedirs(OUT, exist_ok=True)
NAMES = ['idle', 'walkA', 'walkB', 'hurt', 'cheer', 'windup', 'strike', 'workA', 'workB']
PIX = {'hibit': (96, 48)}  # true-pixel figure height, palette size
SMOOTH_FIG = 200            # smooth styles: frames saved so the figure is about this tall

def key(rgb):
    f = rgb.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lo = np.minimum(r, b); s = np.clip((lo - g - 90) / 80, 0, 1) * np.clip((lo - 120) / 80, 0, 1)
    a = 1 - s; bg = np.array([250, 6, 247], np.float32)
    fg = np.where(a[..., None] > .02, (f - s[..., None] * bg) / np.maximum(a[..., None], .02), 0)
    return np.dstack([np.clip(fg, 0, 255), a * 255]).astype(np.uint8)

def cyan(rgb):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    return (b > 170) & (g > 120) & (r < 150) & (b - r > 70)

meta = {}
for p in sorted(glob.glob(os.path.join(RAW, 'r2-one-*.png'))):
    tag = os.path.basename(p)[7:-4]; style = tag.split('-')[0]
    rgb = np.array(Image.open(p).convert('RGB')); H, W = rgb.shape[:2]
    cm = cyan(rgb)
    lab, n = ndimage.label(ndimage.binary_dilation(cm, iterations=2))
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h > 150 and w > 100 and (lab[sl] == i + 1).sum() < 0.25 * h * w: boxes.append((sl[0].start, sl[0].stop, sl[1].start, sl[1].stop))
    boxes.sort(key=lambda b: (b[0] > H * 0.4, b[2]))  # top row first, left to right
    if len(boxes) != 9: print(tag, 'found', len(boxes), 'boxes', boxes); continue
    rgba = key(rgb); rgba[cm, 3] = 0
    # splash: everything left of the first box, trimmed to the figure
    left = min(b[2] for b in boxes) - 6
    sp = rgba[:, :left]; ys, xs = np.where(sp[..., 3] > 128)
    spi = Image.fromarray(sp[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    spi.resize((round(spi.width * 600 / spi.height), 600), Image.LANCZOS).save(os.path.join(OUT, f'{tag}-splash.webp'), quality=88)
    crops = []
    def inner(b):  # walk in from each side of the box until the rows/columns stop being line (cyan or its blended fringe)
        y0, y1, x0, x1 = b; line = cm | ((rgb[..., 2].astype(int) > 150) & (rgb[..., 1].astype(int) > 60) & (rgb[..., 0].astype(int) < 200))
        fy = lambda y: line[y, x0 + 20:x1 - 20].mean() > 0.3
        fx = lambda x: line[y0 + 20:y1 - 20, x].mean() > 0.3
        t = y0; bt = y1 - 1; l = x0; r = x1 - 1
        while t < y0 + 40 and (fy(t) or not fy(t) and t < y0 + 2): t += 1
        while bt > y1 - 40 and (fy(bt) or bt > y1 - 3): bt -= 1
        while l < x0 + 40 and (fx(l) or l < x0 + 2): l += 1
        while r > x1 - 40 and (fx(r) or r > x1 - 3): r -= 1
        return t + 3, bt - 2, l + 3, r - 2
    for b in boxes:
        y0, y1, x0, x1 = inner(b)
        c = rgba[y0:y1, x0:x1].copy()
        a = c[..., 3] > 128
        lab2, n2 = ndimage.label(ndimage.binary_dilation(a, iterations=2))  # drop specks
        if n2 > 1:
            sz = ndimage.sum(a, lab2, range(1, n2 + 1)); drop = [i + 1 for i, s in enumerate(sz) if s < sz.max() * 0.003]
            c[np.isin(lab2, drop), 3] = 0; a = c[..., 3] > 128
        e = 4; edge = int(a[:e].sum() + a[-e:].sum() + a[:, :e].sum() + a[:, -e:].sum())
        rows = np.where(a.sum(1) >= 4)[0]
        crops.append({'img': c, 'ground': int(rows.max()), 'top': int(rows.min()), 'edge': edge})
    figH = crops[0]['ground'] - crops[0]['top']
    for cr in crops:  # torso x: median opaque x in the chest band, measured up from this frame's ground
        a = cr['img'][..., 3] > 128; g = cr['ground']
        band = a[max(0, int(g - 0.85 * figH)):int(g - 0.55 * figH)]
        xs = np.where(band)[1]; cr['ax'] = float(np.median(xs)) if len(xs) else cr['img'].shape[1] / 2
    frames = []
    if style in PIX:
        th, ncol = PIX[style]; k = th / figH
        smalls = [np.array(Image.fromarray(cr['img']).resize((max(1, round(cr['img'].shape[1] * k)), max(1, round(cr['img'].shape[0] * k))), Image.BOX)).astype(np.float32) for cr in crops]
        opq = np.concatenate([s[..., :3][s[..., 3] > 110] for s in smalls])
        rng = np.random.default_rng(1); pal, _ = kmeans2(opq[rng.choice(len(opq), min(len(opq), 40000), replace=False)], ncol, minit='++', seed=1, iter=30)
        for i, (s, cr) in enumerate(zip(smalls, crops)):
            idx, _ = vq(s[..., :3].reshape(-1, 3), pal)
            out = np.dstack([np.clip(pal[idx].reshape(s.shape[0], s.shape[1], 3), 0, 255), np.where(s[..., 3] > 110, 255, 0)]).astype(np.uint8)
            Image.fromarray(out, 'RGBA').save(os.path.join(OUT, f'{tag}-{i}.png'))
            frames.append({'w': out.shape[1], 'h': out.shape[0], 'ax': cr['ax'] * k, 'cx': out.shape[1] / 2, 'gy': (cr['ground'] + 1) * k, 'edge': cr['edge']})
        fig = th
    else:
        k = min(1, SMOOTH_FIG / figH)
        for i, cr in enumerate(crops):
            im = Image.fromarray(cr['img']); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            im.save(os.path.join(OUT, f'{tag}-{i}.webp'), quality=88)
            frames.append({'w': im.width, 'h': im.height, 'ax': cr['ax'] * k, 'cx': im.width / 2, 'gy': (cr['ground'] + 1) * k, 'edge': cr['edge']})
        fig = figH * k
    meta[tag] = {'px': style in PIX, 'fig': fig, 'frames': frames}
    print(tag, 'boxes 9, figH', figH, 'edge-touching frames:', [NAMES[i] for i, cr in enumerate(crops) if cr['edge'] > 0], [cr['edge'] for cr in crops])
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
