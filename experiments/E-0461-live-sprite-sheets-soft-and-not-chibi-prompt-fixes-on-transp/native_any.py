"""E-0461: noise-robust native sharpness of a sheet's idle cell (top-left), any background (alpha, or magenta keyed):
median |Laplacian| (the grain floor), its 99th percentile (the strongest edges), and the Laplacian variance after a 2x box
downscale (detail that survives a halving, so pixel grain counts less).  python3 native_any.py <sheet.png> ..."""
import sys, numpy as np
from PIL import Image
from measure import erode


def lap(l):
    L = np.zeros_like(l); L[1:-1, 1:-1] = l[:-2, 1:-1] + l[2:, 1:-1] + l[1:-1, :-2] + l[1:-1, 2:] - 4 * l[1:-1, 1:-1]; return L


def idle_stats(p):
    im = Image.open(p).convert('RGBA'); W, H = im.size
    cw, ch = (256, 341) if H == 1024 else (251, 332)
    a = np.asarray(im).astype(float)[8:ch - 8, 8:cw - 8]
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    fig = (al >= 250) & ~((r > 150) & (b > 150) & (g < 110)) & ~((r < 90) & (g > 180) & (b > 180))
    solid = erode(fig, 3); lum = 0.299 * r + 0.587 * g + 0.114 * b
    L = np.abs(lap(lum))[solid]
    h, w = lum.shape; l2 = lum[:h // 2 * 2, :w // 2 * 2].reshape(h // 2, 2, w // 2, 2).mean((1, 3))
    s2 = erode(solid[:h // 2 * 2, :w // 2 * 2].reshape(h // 2, 2, w // 2, 2).all((1, 3)), 1)
    rows = np.where(fig.sum(1) >= 3)[0]
    return {'grain': round(float(np.median(L)), 1), 'edge99': round(float(np.percentile(L, 99)), 1), 'half_var': round(float(lap(l2)[s2].var())), 'drawn_h': int(rows[-1] - rows[0] + 1)}


if __name__ == '__main__':
    for p in sys.argv[1:]: print(p.split('/experiments/')[-1][:90], idle_stats(p))
