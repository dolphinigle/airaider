"""Which roofs the two ways of finding the foot place differently (first thin row, lowest full row).  python3 footdiff.py s|sw"""
import json, sys, os, numpy as np; from PIL import Image; G = json.load(open('raw/kit/crowns.json')); W = 1440; k = sys.argv[1]; out = []
for i, g in G.items():
    f = f'raw/pics/{g.get("sheet", i)}{k}.png'
    if i[-1] in 'wp' or not os.path.exists(f): continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); m = ~((a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 130)); z, ox, oy = g['z'], g['ox'], g['oy']; Y = lambda v: round((v+oy)*z); c = m[:, round((60+ox)*z):round((g['n']*W-60+ox)*z)].mean(1); R = range(Y(-160), min(Y(170), len(c)))
    p = next((y for y in R if c[y] < .93), Y(98)); q = max((y+1 for y in R if c[y] >= .93), default=Y(98)); d = round((q-p)/z)
    if abs(d) > 8: out.append((i, d))
print(k, 'placed differently:', out); print(','.join(i for i, d in out))
