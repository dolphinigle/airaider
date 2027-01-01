"""E-0791: cuts raw/pics/pieces-<id>.png into cut/<id>-<n>.webp, rows first, then left to right; prints each one's box."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
for key in sys.argv[1:]:
    p = Image.open(f'raw/pics/pieces-{key}.png').convert('RGBA'); P = np.asarray(p); a = P[..., 3] > 40
    m, _ = ndimage.label(ndimage.binary_dilation(a, iterations=5)); B = [(i, b) for i, b in enumerate(ndimage.find_objects(m), 1) if (a[b] & (m[b] == i)).sum() > 1500]
    B.sort(key=lambda t: ((t[1][0].start + t[1][0].stop) / 2 > 512, t[1][1].start)); print(key, p.size, len(B))
    for n, (i, b) in enumerate(B, 1):
        q = P[b].copy(); q[m[b] != i] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'cut/{key}-{n}.webp', lossless=True, exact=True); print(' ', n, im.size, 'x', b[1].start, 'y', b[0].start)
