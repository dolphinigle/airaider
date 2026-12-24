# measure.py <sheet id>...: the build of each figure on a magenta sheet: height, and widths at head, shoulders, waist and hem as shares of the height
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
sys.path.insert(0, '/home/irvan/airaider/5/v5/server/unitart'); import magenta_key as K
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f'raw/pics/{f}.png').convert('RGB')); k = K.key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k)[..., 3] > 60; l, _ = N.label(k); s = np.bincount(l.ravel()); s[0] = 0; big = [i for i in np.argsort(s)[::-1][:4] if s[i] > 40000]; bx = N.find_objects(l)
    for i in sorted(big, key=lambda i: bx[i - 1][1].start):
        b = bx[i - 1]; m = l[b] == i; H = m.shape[0]; print(f'{f:16} x{b[1].start:5} top{b[0].start:4} foot{b[0].stop:5} h{H:4} | ' + ' '.join(f'{n}{m[int(H * y)].sum() / H:.2f}' for n, y in (('top', .05), ('head', .15), ('brow', .25), ('shoulder', .45), ('waist', .65), ('hem', .93))))
