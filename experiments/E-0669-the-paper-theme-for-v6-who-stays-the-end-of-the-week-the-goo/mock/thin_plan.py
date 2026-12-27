# The plans for the report with thin, full-width separators at the right (D-1103, on week-one-3): A keeps the middle grown, B gives the middle loose pieces too -> raw/plan/week-one-4a.png, 4b.png.  python3 mock/thin_plan.py a|b
import sys, numpy as np
from PIL import Image
V = sys.argv[1]; a = np.asarray(Image.open('raw/pics/week-one-3.png').convert('RGB').resize((1672, 941), Image.LANCZOS)).astype(float); s = np.asarray(Image.open('raw/plan/week-one-colour.png').convert('RGB')).astype(float)
P = np.median(a[60:300, 1120:1136].reshape(-1, 3), 0); q = np.array([251, 236, 208.])
def put(x0, y0, x1, y1, dy=0): r = s[y0:y1, x0:x1]; a[y0 + dy:y1 + dy, x0:x1] = np.where((np.abs(r - q).max(2) < 6)[..., None], P, r)
def wood(f, x, y, w): # as wide as asked, toned to the approved sepia; returns its lower edge
    i = Image.open(f'raw/pics/{f}.png').convert('RGB'); m = np.asarray(i).min(2) < 215; r, c = np.where(m.sum(1) > 1)[0], np.where(m.sum(0) > 1)[0]; i = i.crop((c[0], r[0], c[-1] + 1, r[-1] + 1)); z = np.asarray(i).astype(float); m = z.min(2) < 215; d = 255 - z; ink = np.array([.700, .577, .453]) * 255
    i = Image.fromarray(np.clip(255 - d * ((255 - ink) / d[m].mean(0)), 0, 255).astype('u1')).resize((w, round(w * i.height / i.width)), Image.LANCZOS); a[y:y + i.height, x:x + w] *= np.asarray(i).astype(float) / 255; print(f, w, i.height, 'y', y, y + i.height); return y + i.height
a[14:800, 1118:1654] = P; R = (1136, 1642)
put(R[0], 26, R[1], 280); wood('thin-cart', 1134, 286, 508); put(R[0], 300, R[1], 366, 18); wood('thin-logs', 1134, 390, 508); put(R[0], 388, R[1], 552, 42); put(R[0], 578, R[1], 672, 22); wood('low-forest', 1134, 716, 508)
if V == 'b': a[396:802, 452:1084] = P; wood('thin-tools', 456, 402, 624); put(465, 420, 722, 586, 22); put(764, 424, 1076, 608, 22); wood('low-land', 456, 650, 624)
else: put(465, 420, 722, 586, 0) if 0 else None
Image.fromarray(a.clip(0, 255).astype('u1')).save(f'raw/plan/week-one-4{V}.png')
