"""E-0428: cut a sheet of horizontal strips stacked with transparent gaps (the corridors) into its strips by alpha runs,
   then trim each to its fully solid rows.   python3 cutstrips.py <id> <count>  -> cut/<id>-1..N.png"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
n, k = sys.argv[1], int(sys.argv[2])
im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.asarray(im); W, Hh = im.size
op = (a[..., 3] > 128).mean(1); runs, y = [], 0
while y < Hh:
    if op[y] > .3:
        y0 = y
        while y < Hh and op[y] > .3: y += 1
        runs.append((y0, y))
    y += 1
runs = sorted(sorted(runs, key=lambda r: r[1] - r[0])[-k:])
for j, (y0, y1) in enumerate(runs):
    s = a[y0:y1]; cols = (s[..., 3] > 128).mean(0); xs = np.where(cols > .5)[0]
    im.crop((int(xs.min()), y0, int(xs.max()) + 1, y1)).save(os.path.join(H, 'cut', f'{n}-{j + 1}.png'))
print(n, 'runs', runs, 'opaque in runs', [round(float(op[r0:r1].mean()), 2) for r0, r1 in runs])
