"""E-0434 (B, point 891): the gatehouse sheet's six cut-outs. Cells split at the emptiest columns and rows near the 2 x 3 grid's lines
(the sheet is transparent with empty space between panels), alpha snapped (fixalpha), each trimmed to its figure (its base on its bottom
edge) -> /home/irvan/airaider-assets/hold/entrance/gatehouse-t<n>.webp, sizes in gatehouse.json; check JPGs on sky blue -> cut/.
python3 cut-gatehouse.py"""
import json, os
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); OUT = '/home/irvan/airaider-assets/hold/entrance'; CUT = os.path.join(H, 'cut')
im = Image.open(os.path.join(H, 'raw', 'gatehouse.png')).convert('RGBA'); a = np.array(im); Hh, W = a.shape[:2]
al = a[..., 3].astype(int); a[..., 3] = np.where(al >= 128, 255, np.where(al < 40, 0, al)).astype(np.uint8)
m = a[..., 3] > 40
def gap(prof, at, span):
    lo, hi = int(at - span), int(at + span); return lo + int(np.argmin(prof[lo:hi]))
x = gap(m.sum(0), W / 2, W * .08); ys = [gap(m.sum(1), Hh * k / 3, Hh * .06) for k in (1, 2)]
print('split x', x, 'y', ys, 'figure px on the lines', int(m[:, x].sum()), [int(m[y].sum()) for y in ys])
out = {}; t = 0
for y0, y1 in [(0, ys[0]), (ys[0], ys[1]), (ys[1], Hh)]:
    for x0, x1 in [(0, x), (x, W)]:
        t += 1; c = m[y0:y1, x0:x1]; yy, xx = np.where(c)
        lab = np.zeros_like(c)
        p = Image.fromarray(a[y0:y1, x0:x1]).crop((xx.min(), yy.min(), xx.max() + 1, yy.max() + 1))
        p.save(os.path.join(OUT, f'gatehouse-t{t}.webp'), quality=88, method=4); out[f't{t}'] = list(p.size)
        bg = Image.new('RGBA', p.size, (170, 210, 240, 255)); bg.alpha_composite(p); bg.convert('RGB').save(os.path.join(CUT, f'gatehouse-t{t}.jpg'), quality=88)
        cc = np.asarray(p)[..., 3] > 40
        print(f't{t}', p.size, 'gap below base px', int(y1 - y0 - 1 - yy.max()), 'bottom row filled %', round(100 * cc[-1].mean(), 1), 'margins l/r', int(xx.min()), int(x1 - x0 - 1 - xx.max()))
json.dump({'sizes': out}, open(os.path.join(OUT, 'gatehouse.json'), 'w'), indent=1)
