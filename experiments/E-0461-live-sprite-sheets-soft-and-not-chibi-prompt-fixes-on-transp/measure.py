"""E-0461: Laplacian-variance sharpness of a cut frame's figure and its head, and the head-to-body ratio.

  python3 measure.py <webp> [<webp> ...]      -> one JSON line per file

sharp: variance of the 4-neighbour Laplacian of the luminance over the solid figure (alpha >= 250, eroded 2 px so the alpha
edge never counts). head_sharp: the same over the top 22% of the figure's alpha bounding box. head_ratio: head height / figure
height, the head found as the rows from the alpha top down to the narrowest "neck" row in the top 45% of the box (a chibi of
3.5 heads gives about 0.29). Measured on the frame as cut (the size the game shows)."""
import json, sys
import numpy as np
from PIL import Image

A_SOLID = 250


def erode(m, r):
    out = m.copy()
    for d in range(1, r + 1):
        out[d:] &= m[:-d]; out[:-d] &= m[d:]; out[:, d:] &= m[:, :-d]; out[:, :-d] &= m[:, d:]
    return out


def lap_var(lum, mask):
    L = np.zeros_like(lum)
    L[1:-1, 1:-1] = lum[:-2, 1:-1] + lum[2:, 1:-1] + lum[1:-1, :-2] + lum[1:-1, 2:] - 4 * lum[1:-1, 1:-1]
    m = mask.copy(); m[0, :] = m[-1, :] = m[:, 0] = m[:, -1] = False
    v = L[m]
    return float(v.var()) if v.size > 50 else None


def bbox(alpha, frac=0.5):
    """the figure's box: rows/cols holding solid alpha (ignores stray specks)"""
    m = alpha >= 128
    rows = np.where(m.sum(1) >= 3)[0]; cols = np.where(m.sum(0) >= 3)[0]
    return int(rows[0]), int(rows[-1]) + 1, int(cols[0]), int(cols[-1]) + 1


def head_rows(alpha, top, bot):
    """the head's bottom (the neck notch), in rows below the alpha top: the row in 8-45% of the box whose silhouette width (the
    longest solid run, so a weapon beside the body does not count) is smallest against the widest row above it (the head) and the
    widest row in the 15% below it (the shoulders): the deepest notch in the width profile"""
    m = alpha >= 128
    h = bot - top
    widths = []
    for y in range(top, bot):
        xs = np.where(m[y])[0]
        if xs.size == 0: widths.append(0); continue
        d = np.diff(xs); cuts = np.where(d > 2)[0]
        starts = np.r_[xs[0], xs[cuts + 1]]; ends = np.r_[xs[cuts], xs[-1]]
        widths.append(int((ends - starts + 1).max()))
    w = np.convolve(np.array(widths, float), np.ones(5) / 5, mode='same')
    a, b, below = int(0.08 * h), int(0.45 * h), max(3, int(0.15 * h))
    best, by = 9.0, None
    for y in range(a, b):
        up, dn = w[:y].max(), w[y:y + below].max()
        if up <= 0 or dn <= 0: continue
        sc = w[y] / min(up, dn)
        if sc < best: best, by = sc, y
    return by


def measure(path):
    im = np.asarray(Image.open(path).convert('RGBA')).astype(np.float64)
    rgb, alpha = im[..., :3], im[..., 3]
    lum = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    solid = erode(alpha >= A_SOLID, 2)
    t, b, l, r = bbox(alpha)
    h = b - t
    head = np.zeros_like(solid); head[t:t + int(0.22 * h)] = True
    neck = head_rows(alpha, t, b)
    return {
        'file': path, 'h': h,
        'sharp': round(lap_var(lum, solid) or 0, 1),
        'head_sharp': round(lap_var(lum, solid & head) or 0, 1),
        'head_ratio': round(neck / h, 3) if neck else None,
    }


if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(json.dumps(measure(p)))
