#!/usr/bin/env python3
"""E-0805: the sheet of bookmarks came on white, not see-through. The white that touches the sheet's edge goes; each piece has a dark ink line round it, so nothing of it goes along. Into raw/cut."""
import os, numpy as np
from PIL import Image
from scipy import ndimage
N = ['paper-1', 'paper-2', 'paper-3', 'open', 'tag']
os.makedirs('raw/cut', exist_ok=True)
q = np.asarray(Image.open('raw/pics/marks.png').convert('RGB')).astype(float)
white = (q.min(2) > 205) & (q.max(2) - q.min(2) < 14)
m, _ = ndimage.label(white); edge = np.unique(np.r_[m[0], m[-1], m[:, 0], m[:, -1]]); out = np.isin(m, edge[edge > 0])
a = ~out; a = ndimage.binary_opening(a, iterations=2)
m, _ = ndimage.label(ndimage.binary_dilation(a, iterations=3))
B = [(i, b) for i, b in enumerate(ndimage.find_objects(m), 1) if (a[b] & (m[b] == i)).sum() > 8000]
B.sort(key=lambda t: t[1][0].start)
print(len(B), [(b[1].start, b[0].start, b[1].stop, b[0].stop) for _, b in B])
if len(B) == len(N):
    for n, (i, b) in zip(N, B):
        inside = ndimage.binary_fill_holes(a[b] & (m[b] == i))
        # one pixel in from the white, and soft
        alpha = np.clip(ndimage.gaussian_filter(ndimage.binary_erosion(inside, iterations=1).astype(float), .8), 0, 1)
        rgb = q[b].copy(); i0 = ndimage.distance_transform_edt(~ndimage.binary_erosion(inside, iterations=3), return_distances=False, return_indices=True)
        rgb = np.where((ndimage.binary_erosion(inside, iterations=3))[..., None], rgb, rgb[i0[0], i0[1]])
        im = Image.fromarray(np.dstack([rgb, alpha * 255]).round().astype('uint8')); im = im.crop(im.getchannel('A').getbbox()); im.save(f'raw/cut/{n}.webp', quality=95, exact=True); print(n, im.size)
