# E-0437 measures: the figure's mask (alpha, or the magenta key for magenta images), then on the splash (left 768 px) and the
# idle sprite (sheet cell 1):
#   rim_dark  share of the silhouette's rim pixels (1-3 px inside the edge) that are dark ink (luminance < 70): the bold outline
#   ink       share of the figure's pixels that are dark ink (luminance < 50): outlines and hatching inside
#   soft      share of the figure's edge pixels that are partly clear (alpha 16-239; magenta images: magenta-tinted fringe)
# Usage: python3 measure.py   (reads raw/{m,t,c}/ and the E-0213 set's raw/full/ for the same ids; writes measures.json)
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
E213 = os.path.join(HERE, '..', 'E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass', 'raw', 'full')
IDS = ['human-woman__two-handed-heavy', 'human-man__bow', 'wolfkin-man__dual-wield']

def load(p):
    im = np.asarray(Image.open(p).convert('RGBA')).astype(np.int32)
    r, g, b, a = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
    magenta = (r > 170) & (b > 170) & (g < 110)
    cyan = (g > 170) & (b > 170) & (r < 110)
    opaque_bg = (a > 240).mean() > 0.97          # a magenta-painted image (no real alpha)
    fig = (~magenta & ~cyan & (a > 127)) if opaque_bg else ((a > 127) & ~cyan)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    # partly-clear edge pixels: alpha in between, or (magenta images) pixels tinted toward magenta: r and b well above g
    part = ((a >= 16) & (a <= 239)) if not opaque_bg else (~magenta & ~cyan & (r - g > 60) & (b - g > 60))
    return fig, lum, part, opaque_bg

def stats(fig, lum, part):
    fig = ndimage.binary_opening(fig, iterations=1)
    lab, n = ndimage.label(fig)
    if n == 0: return None
    sizes = ndimage.sum(fig, lab, range(1, n + 1))
    fig = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 400])      # drop specks
    rim = fig & ~ndimage.binary_erosion(fig, iterations=3)
    edge = ndimage.binary_dilation(fig, iterations=2) & ~ndimage.binary_erosion(fig, iterations=1)
    return {'rim_dark': round(float((lum[rim] < 70).mean()), 3), 'ink': round(float((lum[fig] < 50).mean()), 3),
            'soft': round(float(part[edge].mean()), 3), 'px': int(fig.sum())}

def parts(p, sheet_rows):
    fig, lum, part, mag = load(p)
    h, w = fig.shape
    if 'splash' in os.path.basename(p):
        cut = (slice(0, h), slice(0, int(w * 0.72)))
    else:
        cut = (slice(4, h // sheet_rows - 4), slice(4, w // 5 - 4))           # cell 1: idle A
    return stats(fig[cut], lum[cut], part[cut]), mag

out = {}
for v, d in [('set', E213), ('mo', os.path.join(HERE, 'raw', 'mo')), ('m', os.path.join(HERE, 'raw', 'm')), ('t', os.path.join(HERE, 'raw', 't')), ('c', os.path.join(HERE, 'raw', 'c'))]:
    for i in IDS:
        for kind in ('splash', 'sheet'):
            p = os.path.join(d, f'{i}-{kind}.png')
            if not os.path.exists(p): continue
            s, mag = parts(p, 3)
            out[f'{v}/{i}/{kind}'] = {**(s or {}), 'magenta_bg': bool(mag)}
json.dump(out, open(os.path.join(HERE, 'measures.json'), 'w'), indent=1)
print(f"{'variant/id/kind':55} rim_dark  ink   soft  magenta")
for k, s in out.items(): print(f"{k:55} {s.get('rim_dark')!s:7} {s.get('ink')!s:6} {s.get('soft')!s:6} {s['magenta_bg']}")
