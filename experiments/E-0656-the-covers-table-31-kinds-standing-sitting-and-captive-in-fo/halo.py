# A faint gold glow drawn over the magenta background comes out salmon pink. unglow(k) finds such pink patches that lie open to the background (cloth is shut off by its black outline) and turns them back into see-through gold.  python3 halo.py [sheet ...] lists where it would act
import sys, glob, os, numpy as np
from scipy import ndimage as N
GOLD = np.array((255, 215, 110.))
def patches(k):
    a = k.astype(int); r, g, b, al = (a[..., i] for i in range(4)); m = (al > 0) & (r > 185) & (r - g > 45) & (r - g < 190) & (b >= g - 14) & (b - g < 90) & (g > 50)
    l, n = N.label(m, np.ones((3, 3))); z = np.bincount(l.ravel(), minlength=n + 1); t = N.binary_dilation(al < 30, iterations=2); q = np.bincount(l[t & m], minlength=n + 1); good = (z > 25) & (q > .12 * z); good[0] = False
    return good[l], int(good.sum())
def unglow(k):
    m, n = patches(k); near = N.binary_dilation(m, iterations=2) & (k[..., 3] > 0) & (k[..., 0] > 150) & (k[..., 2].astype(int) >= k[..., 1].astype(int) - 40) & (k[..., 0].astype(int) - k[..., 1] > 30); m = m | near; k = k.copy(); al = np.clip(k[..., 1][m] / 215., 0, 1); k[m, :3] = GOLD.astype('uint8'); k[m, 3] = (al * k[..., 3][m]).astype('uint8'); return k, int(m.sum())
if __name__ == '__main__':
    H = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(H + '/raw/key/*.npy'))
    for s in S:
        k = np.load(f'{H}/raw/key/{s}.npy'); m, n = patches(k)
        if m.sum() > 60: y, x = np.nonzero(m); print(s, int(m.sum()), 'px in', n, 'by quarter', np.histogram(x, bins=[0, 340, 680, 1010, 1340, 1672])[0].tolist(), 'colour', np.median(k[m][:, :3], 0).astype(int).tolist(), flush=True)
