"""E-0428: cut a transparent sheet of separate objects by alpha, in reading order (from E-0426 cut4.py).
   python3 cutparts.py <id> <count> <rows>  -> cut/<id>-1..N.png"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
H = os.path.dirname(os.path.abspath(__file__))
n, k, rows = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.array(im)
m = a[..., 3] > 30; lab, _ = ndimage.label(ndimage.binary_dilation(m, iterations=3)); objs = ndimage.find_objects(lab)
big = [s for _, s in sorted(((s[0].stop - s[0].start) * (s[1].stop - s[1].start), s) for s in objs)[-k:]]
rh = im.height / rows; big = sorted(big, key=lambda s: (int(((s[0].start + s[0].stop) / 2) // rh), s[1].start))
for j, s in enumerate(big):
    im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)).save(os.path.join(H, 'cut', f'{n}-{j + 1}.png'))
print(n, [(s[1].stop - s[1].start, s[0].stop - s[0].start) for s in big], 'objects found', len(objs), 'opaque share', round(float((a[..., 3] > 30).mean()), 3))
