"""Round 6: cut a sheet into a cols x rows grid at its darkest gutters (transparent pixels count as dark).
   python3 cutgrid.py <id> <cols> <rows> [png]   -> cut/<id>-t1..tN (.png keeps alpha, else .jpg)"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
def gut(prof, at, span):
    lo, hi = int(at - span), int(at + span); i = lo + int(np.argmin(prof[lo:hi])); l = r = i
    while l > lo and prof[l - 1] < prof[i] + 25: l -= 1
    while r < hi - 1 and prof[r + 1] < prof[i] + 25: r += 1
    return l, r + 1
n, C, R = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); png = len(sys.argv) > 4
im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.array(im).astype(float); W, Hh = im.size
lum = a[..., :3].mean(2) * (a[..., 3] / 255)
cx = [gut(lum.mean(0), W * k / C, W * .04) for k in range(1, C)]; cy = [gut(lum.mean(1), Hh * k / R, Hh * .05) for k in range(1, R)]
xs = [0] + [v for g in cx for v in g] + [W]; ys = [0] + [v for g in cy for v in g] + [Hh]
xs = list(zip(xs[0::2], xs[1::2])); ys = list(zip(ys[0::2], ys[1::2])); t = 0
for y0, y1 in ys:
    for x0, x1 in xs:
        t += 1; p = im.crop((x0, y0, x1, y1))
        if png: p.save(os.path.join(H, 'cut', f'{n}-t{t}.png'))
        else: p.convert('RGB').save(os.path.join(H, 'cut', f'{n}-t{t}.jpg'), quality=90)
print(n, im.size, 'cols', xs, 'rows', ys, 'transparent share', round(float((a[..., 3] < 20).mean()), 3))
