"""E-0462: an opaque magenta picture keyed to real alpha, cleanly: the background is the large connected regions of magenta-like pixels,
alpha from the magenta strength (min(r,b) - g) over a soft band, and the edge pixels un-mixed from magenta (despill), so the
figure keeps its own colours and no pink fringe. Cyan lines are kept (they are part of the picture).
  python3 keysplash.py <in.png> <out.png>"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

K = np.array([255.0, 0.0, 255.0])


def key(rgb):
    a = rgb.astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (np.minimum(r, b) - g) / 255.0                    # 1 on pure magenta, 0 on grey/skin/fur
    lo, hi = 0.30, 0.80                                     # below lo: figure; above hi: background; between: the edge mix
    alpha = np.clip((hi - m) / (hi - lo), 0, 1)
    # only large magenta regions are background: a purple patch inside the figure stays
    bgish = m > lo
    # (the picture has a cyan frame round it, so "touches the border" fails: the background is every magenta region of 60+ px that is mostly pure magenta, the holes between limbs included)
    lab, n = ndimage.label(bgish)
    sz = ndimage.sum(bgish, lab, range(1, n + 1))
    mm = ndimage.mean(m, lab, range(1, n + 1))
    conn = np.isin(lab, 1 + np.where((sz >= 60) & (mm > 0.7))[0])
    alpha = np.where(conn, alpha, 1.0)
    # un-mix the edge: c = a*f + (1-a)*K  ->  f = (c - (1-a)K) / a
    aa = np.maximum(alpha, 1e-3)[..., None]
    fg = np.clip((a - (1 - aa) * K) / aa, 0, 255)
    fg = np.where(alpha[..., None] > 0.999, a, fg)
    return np.dstack([fg, alpha * 255]).round().astype(np.uint8)


if __name__ == '__main__':
    im = np.asarray(Image.open(sys.argv[1]).convert('RGB'))
    out = key(im)
    Image.fromarray(out, 'RGBA').save(sys.argv[2])
    al = out[..., 3]
    print(sys.argv[2], 'clear %.3f partial %.3f solid %.3f' % ((al == 0).mean(), ((al > 0) & (al < 255)).mean(), (al == 255).mean()))
