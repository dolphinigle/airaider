# Round 13: cuts raw/pics/c13-knight.png into its four sprites (loose pieces go with the nearest big one), dyes the blue trim purple, one scale, feet on one line. Saves mock/art/k-*.webp
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
sys.argv = ['x']; H = os.path.dirname(os.path.abspath(__file__)); src = open(H + '/covers.py').read().split("def save(")[0]; exec(src)
a = np.asarray(Image.open(H + '/raw/pics/c13-knight.png').convert('RGB')); k = K.key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8').copy()
l, n = N.label(k[..., 3] > 60); s = np.bincount(l.ravel()); s[0] = 0; ids = [i for i in np.argsort(s)[::-1] if s[i] > 250]
bx = N.find_objects(l); big = sorted(sorted(ids, key=lambda i: -s[i])[:4], key=lambda i: bx[i-1][1].start); print([(int(s[i]), bx[i-1][1].start, bx[i-1][1].stop, bx[i-1][0].start, bx[i-1][0].stop) for i in ids])
gap = lambda i, j: max(0, bx[i-1][1].start - bx[j-1][1].stop, bx[j-1][1].start - bx[i-1][1].stop); own = {i: (i if i in big else min(big, key=lambda j: gap(i, j))) for i in ids}
for b, nm in zip(big, ('sit', 'stand', 'fly', 'sword')):
    m = k.copy(); m[~np.isin(l, [i for i in ids if own[i] == b])] = 0; im = Image.fromarray(m, 'RGBA'); im = im.crop(im.getbbox()); im = dye(im, 4); im.save(f'{H}/mock/art/k-{nm}.webp', quality=92, method=5); print(nm, im.size)
