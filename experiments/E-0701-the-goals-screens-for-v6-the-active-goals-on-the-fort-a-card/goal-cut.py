"""The three goals' drawings of 31 December (v6-todo B58) out of their sheets, as mock/assets.py cut e3, f5 and c2 -> docs/img/concept-art/goals/.  python3 goal-cut.py [name]"""
import os, sys, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = '../../docs/img/concept-art/goals/'
from scipy import ndimage as nd
A = np.asarray(Image.open('raw/pics/goals-8.png').convert('RGB')); lab, n = nd.label(nd.binary_dilation(A.min(2) < 200, iterations=3)); B = nd.find_objects(lab); third = [min(2, int((b[1].start + b[1].stop) / 2 / A.shape[1] * 3)) for b in B]
for t, k in enumerate(('c4-changing-sides', 'c5-one-of-us', 't7-thrall-recovery')):
    if sys.argv[1:] and k not in sys.argv[1:]: continue
    a = A.copy(); a[~np.isin(lab, [i + 1 for i in range(n) if third[i] == t])] = 255; ink = a.min(2) < 200
    r, c = np.where(ink.any(1))[0], np.where(ink.any(0))[0]; print(k, 'ink', r[0], r[-1], c[0], c[-1], 'of', a.shape[:2], end=' ')
    im = Image.fromarray(a[r[0]:r[-1] + 1, c[0]:c[-1] + 1]); im.thumbnail((400, 340), Image.LANCZOS); im.save(f'{O}{k}.webp', quality=95, method=6); print(im.size, os.path.getsize(f'{O}{k}.webp'))
