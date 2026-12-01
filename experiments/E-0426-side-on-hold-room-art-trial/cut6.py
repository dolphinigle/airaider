"""Round 5: cut a six-tier sheet (3 across, 2 down) at its darkest gutter lines. Writes cut/<id>-t1..t6.jpg."""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
def gut(prof, at, span):
    lo, hi = int(at - span), int(at + span); i = lo + int(np.argmin(prof[lo:hi])); l = r = i
    while l > lo and prof[l - 1] < prof[i] + 25: l -= 1
    while r < hi - 1 and prof[r + 1] < prof[i] + 25: r += 1
    return l, r + 1
for n in sys.argv[1:]:
    im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGB'); a = np.array(im).mean(2); W, Hh = im.size
    cx = [gut(a.mean(0), W * f, W * .05) for f in (1 / 3, 2 / 3)]; cy = gut(a.mean(1), Hh / 2, Hh * .08)
    xs = [(0, cx[0][0]), (cx[0][1], cx[1][0]), (cx[1][1], W)]; ys = [(0, cy[0]), (cy[1], Hh)]
    t = 0
    for y0, y1 in ys:
        for x0, x1 in xs:
            t += 1; im.crop((x0, y0, x1, y1)).save(os.path.join(H, 'cut', f'{n}-t{t}.jpg'), quality=90)
    print(n, im.size, 'cols', xs, 'rows', ys)
