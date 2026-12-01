"""Round 7: trim each cut chibi icon to its square (drop the dark sheet background around it). cut/<id>-tN.jpg in place."""
import sys, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
for n in sys.argv[1:]:
    for t in range(1, 7):
        p = os.path.join(H, 'cut', f'{n}-t{t}.jpg'); im = Image.open(p).convert('RGB'); a = np.array(im).astype(int)
        bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), 0); m = np.abs(a - bg).sum(2) > 60
        ys, xs = np.where(m); y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); s = max(y1 - y0, x1 - x0); cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
        box = (max(0, cx - s // 2), max(0, cy - s // 2), min(im.width, cx + s // 2), min(im.height, cy + s // 2)); im.crop(box).save(p, quality=90); print(n, t, box)
