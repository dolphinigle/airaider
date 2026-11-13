# E-0206: cuts each raw/<style>-<char>.png (2048x1024, 5x2 cells) into ten keyed frames, grounded on one line per sheet.
# Pixel styles also get a true-pixel version (box downscale to the figure's pixel height, palette quantize, hard alpha).
#   python3 cut.py   ->  raw/frames/<style>-<char>-<0..9>.png
import os, glob, numpy as np
from PIL import Image
from scipy.cluster.vq import kmeans2, vq
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw'); OUT = os.path.join(RAW, 'frames')
os.makedirs(OUT, exist_ok=True)
PIX = {'hibit': (96, 48), 'lobit': (48, 20)}  # figure height in true pixels, palette size

def key(rgb):
    f = rgb.astype(np.float32); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lo = np.minimum(r, b); s = np.clip((lo - g - 90) / 80, 0, 1) * np.clip((lo - 120) / 80, 0, 1)
    a = 1 - s; bg = np.array([250, 6, 247], np.float32)
    fg = np.where(a[..., None] > .02, (f - s[..., None] * bg) / np.maximum(a[..., None], .02), 0)
    return np.dstack([np.clip(fg, 0, 255), a * 255]).astype(np.uint8)

for p in sorted(glob.glob(os.path.join(RAW, '*-*.png'))):
    tag = os.path.basename(p)[:-4]; style = tag.split('-')[0]
    arr = key(np.array(Image.open(p).convert('RGB')))
    H, W = arr.shape[:2]; cw, ch = W // 5, H // 2
    cells = [arr[r*ch:(r+1)*ch, c*cw:(c+1)*cw] for r in range(2) for c in range(5)]
    # figure bounds per cell (drop faint noise)
    def bounds(c):
        m = c[..., 3] > 128; ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
        return ys[0], ys[-1], xs[0], xs[-1]
    bs = [bounds(c) for c in cells]
    figh = np.median([b[1] - b[0] for b in bs[:4]])  # idle + walk height = the figure height
    pad = 24; base = ch - pad
    small = []
    for i, (c, (y0, y1, x0, x1)) in enumerate(zip(cells, bs)):
        canvas = np.zeros((ch + 2*pad, cw, 4), np.uint8)
        dy = base - y1  # feet (lowest opaque row) onto the base line
        src = c[max(0, -dy):, :] if dy < 0 else c
        canvas[max(0, dy) + pad: max(0, dy) + pad + src.shape[0]] = src[: ch + pad - max(0, dy)]
        im = Image.fromarray(canvas, 'RGBA')
        if style in PIX:
            th, ncol = PIX[style]; k = th / figh
            sm = np.array(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.BOX)).astype(np.float32)
            small.append((i, sm))
        im.resize((cw // 2, (ch + 2*pad) // 2), Image.LANCZOS).save(os.path.join(OUT, f'{tag}-{i}.png'))
    if small:  # one palette per sheet (k-means on opaque pixels of all ten frames), so colours stay put between frames
        th, ncol = PIX[style]
        opq = np.concatenate([sm[..., :3][sm[..., 3] > 110] for _, sm in small])
        rng = np.random.default_rng(1); sample = opq[rng.choice(len(opq), min(len(opq), 40000), replace=False)]
        pal, _ = kmeans2(sample, ncol, minit='++', seed=1, iter=30)
        for i, sm in small:
            rgb = sm[..., :3].reshape(-1, 3); idx, _ = vq(rgb, pal)
            q = pal[idx].reshape(sm.shape[0], sm.shape[1], 3)
            out = np.dstack([np.clip(q, 0, 255), np.where(sm[..., 3] > 110, 255, 0)]).astype(np.uint8)
            Image.fromarray(out, 'RGBA').save(os.path.join(OUT, f'{tag}-{i}-px.png'))
    print(tag, 'fig', figh)
