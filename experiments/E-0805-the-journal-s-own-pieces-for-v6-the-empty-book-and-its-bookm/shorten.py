#!/usr/bin/env python3
"""E-0805: the pieces were drawn far too long. Each keeps both ends as they are drawn; from its plain middle a length is taken out where the two sides meet best (the same height of the edges, the nearest colours). Into raw/short."""
import os, numpy as np
from PIL import Image
LONG = {'paper-1': 372, 'paper-2': 372, 'paper-3': 372, 'open': 480, 'tag': 470}   # wanted width, at the drawn height
W = 14                                                                                # so wide the two sides melt into each other
os.makedirs('raw/short', exist_ok=True)
for n, long in LONG.items():
    q = np.asarray(Image.open(f'raw/cut/{n}.webp').convert('RGBA')).astype(float); w = q.shape[1]; best = None
    for left in range(int(long * .35), int(long * .65), 2):
        a = q[:, left:left + W]
        right = w - (long - left)
        b = q[:, right:right + W]; d = np.abs(a - b).mean()
        if best is None or d < best[0]: best = (d, left, right)
    d, left, right = best; t = np.linspace(0, 1, W)[None, :, None]
    im = np.concatenate([q[:, :left], q[:, left:left + W] * (1 - t) + q[:, right:right + W] * t, q[:, right + W:]], 1)
    Image.fromarray(im.round().astype('uint8')).save(f'raw/short/{n}.webp', quality=95, exact=True); print(n, im.shape[1::-1], 'seam', round(d, 1))
s = Image.new('RGB', (560, 760), (120, 60, 50)); y = 10
for n in LONG: im = Image.open(f'raw/short/{n}.webp'); s.paste(im, (20, y), im); y += im.height + 14
s.save('raw/short/sheet.png')
