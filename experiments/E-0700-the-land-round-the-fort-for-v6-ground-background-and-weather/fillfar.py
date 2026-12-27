"""python3 fillfar.py <far.webp> ...   fills holes inside a back layer with the nearest colour (run after cutsplit.py; gapcheck.py looks at the foot only)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
for p in sys.argv[1:]:
    a = np.asarray(Image.open(p).convert('RGBA')).copy(); s = a[..., 3] > 250; h = N.binary_fill_holes(a[..., 3] > 128) & ~s & (N.binary_erosion(N.binary_fill_holes(a[..., 3] > 128), iterations=3)); i = N.distance_transform_edt(~s, return_distances=False, return_indices=True); b = a[i[0], i[1]]; a[h] = b[h]; a[h, 3] = 255; Image.fromarray(a).save(p, quality=92, method=4)
    m = np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 128; print(p.split('/')[-1], 'filled', int(h.sum()), 'left', int((N.binary_fill_holes(m) & ~m).sum()))
