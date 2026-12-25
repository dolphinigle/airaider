# Quick look for figures that touch, before the slow cut: counts the big bodies on a flat magenta sheet (a cover sheet should have 5).  python3 touch.py sheet ...
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__))
for s in sys.argv[1:]:
    a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]; f = ~((r > 170) & (b > 170) & (g < 110)); f = N.binary_opening(f, iterations=2)
    l, n = N.label(f); z = np.bincount(l.ravel()); z[0] = 0; big = [i for i in np.nonzero(z > 25000)[0]]; o = N.find_objects(l); w = [(o[i-1][1].start, o[i-1][1].stop) for i in big]; e = f[:, -4:].sum() + f[:4].sum() + f[-4:].sum()
    if len(big) != 5 or e: print(s, 'bodies', len(big), sorted(w), 'at the edge' if e else '')
    # the neck: the fewest pixels in any column between two neighbours that hang together
    c = f.sum(0); 
    if len(big) < 5: cs = [170 + i * 325 for i in range(5)]; print('   necks', [(int(c[a + 60:b_ - 60].min()) if any(l[:, a + 60:b_ - 60].max(1) > 0) else 0) for a, b_ in zip(cs, cs[1:])])
    if e: print('   edge px', 'left/right', int(f[:, :2].any(1).sum()), int(f[:, -2:].any(1).sum()), 'top/bottom', int(f[:2].any(0).sum()), int(f[-2:].any(0).sum()))
