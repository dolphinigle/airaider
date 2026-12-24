# On each c22 sheet: the standing figure against its two sitters: face opening (root of area), hood width at the face, full height
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as N
from concurrent.futures import ProcessPoolExecutor as PP
Z = np.ones((3, 3), bool)
def go(f):
    a = np.asarray(Image.open(f'raw/pics/{f}.png').convert('RGB')).astype(int); fg = ~((a[..., 0] > 170) & (a[..., 1] < 110) & (a[..., 2] > 170)); l, _ = N.label(fg); s = np.bincount(l.ravel()); s[0] = 0; b = N.find_objects(l); ids = sorted([i for i in np.argsort(s)[::-1][:3]], key=lambda i: b[i - 1][1].start); out = []
    for i in ids:
        sl = b[i - 1]; q = a[sl]; k = l[sl] == i; d = k & (q.max(-1) < 45); d[int(k.shape[0] * .5):] = 0
        for it in (12, 10, 8, 6, 4):
            m = N.binary_opening(d, Z, iterations=it); g, n = N.label(m)
            if n: break
        z = np.bincount(g.ravel()); z[0] = 0; o = g == z.argmax(); y, x = map(int, N.center_of_mass(o)); r, _ = N.label(k[y]); out.append((round(float(o.sum()) ** .5), int((r == r[x]).sum()), k.shape[0], sl[1].start, sl[0].stop))
    return f, [int(x) for x in np.sort(s)[::-1][:5]], out
if __name__ == '__main__':
    with PP(3) as ex:
        for f, s, o in ex.map(go, sys.argv[1:] or ['c22-melee', 'c22-magic', 'c22-cooking', 'c22-wolfkin']):
            print(f, s); [print('   ', n, 'face', v[0], 'hood', v[1], 'high', v[2], 'x', v[3], 'foot', v[4], '| of standing: face %.2f hood %.2f high %.2f' % tuple(v[t] / o[0][t] for t in range(3))) for n, v in zip(('stand', 'mid', 'right'), o)]
