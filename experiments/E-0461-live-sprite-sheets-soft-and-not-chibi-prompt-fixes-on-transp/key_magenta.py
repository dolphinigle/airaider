"""E-0461 D (diagnostic): the opaque magenta sheet keyed to alpha for cut.py: magenta-like pixels (min(r,b) - g > 90, r and b > 120)
clear, the figure's 1 px rim clear too (the pink fringe), cyan kept.  python3 key_magenta.py <sheet-opaque.png> <out sheet.png>"""
import sys, numpy as np
from PIL import Image
from measure import erode
a = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); r, g, b = (a[..., i].astype(int) for i in range(3))
bg = (np.minimum(r, b) - g > 90) & (r > 120) & (b > 120)
fig = erode(~bg, 1)
a[..., 3] = np.where(fig, 255, 0)
Image.fromarray(a, 'RGBA').save(sys.argv[2]); print(sys.argv[2], 'clear share', round(1 - fig.mean(), 3))
