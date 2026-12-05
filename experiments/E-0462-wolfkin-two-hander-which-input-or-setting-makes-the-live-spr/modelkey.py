"""E-0462 follow-up (model): key the flat light backdrop the API gpt-image-2 opaque sheet (Gop) paints, so measure.py reads real
alpha. measure.py's flat key takes every near-backdrop region of 60+ px anywhere, which would cut the white muzzle and chest; this key
(nobgkey.py's method) takes only px within T (default 14) of the border ring's median colour on every channel that connect to the
image border or a cyan line; a hard key; the ink outline separates the figure's own white fur from the backdrop.
Writes <sheet dir>/sheet-keyed.png (RGBA).
  python3 modelkey.py raw/model/Gop-1/sheet.png [T]"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
p = sys.argv[1]; T = int(sys.argv[2]) if len(sys.argv) > 2 else 14
a = np.asarray(Image.open(p).convert('RGB')).astype(int)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
cyan = (g > 170) & (b > 170) & (r < 120)
ring = np.zeros(cyan.shape, bool); ring[:8] = ring[-8:] = True; ring[:, :8] = ring[:, -8:] = True
bgc = np.median(a[ring & ~cyan], 0)
near = np.abs(a - bgc).max(-1) <= T
lab, n = ndimage.label(near | cyan)
seed = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1], lab[cyan]]); seed = seed[seed > 0]
bg = np.isin(lab, seed) & near
Image.fromarray(np.dstack([a.astype(np.uint8), np.where(bg, 0, 255).astype(np.uint8)]), 'RGBA').save(os.path.join(os.path.dirname(p), 'sheet-keyed.png'))
rim = ndimage.binary_dilation(bg) & ~bg & ~cyan
print('T', T, 'backdrop', bgc.tolist(), 'bg share', round(float(bg.mean()), 3), 'rim px min-channel p10/p50/p90', np.percentile(a.min(-1)[rim], [10, 50, 90]).round(1).tolist())
