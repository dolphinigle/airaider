"""python3 strip.py <front.webp or front layer with alpha> ...   the back edge of the front ground across the picture, in units, and how thick the strip is in the middle at the path (the front edge lies at 769): thin and curved is what the designer likes (points 3247, 3248)"""
import sys, numpy as np; from PIL import Image
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGBA'))[..., 3] > 128; s = 2332/a.shape[1]; h = a.shape[0]; g = []
    for x in range(50, 2332, 124):   # the ground's own top: the highest row from which everything down to 780 is solid
        c = a[:round(780/s), max(0, int((x-12)/s)):int((x+12)/s)].mean(1) > .5; g.append(round((len(c)-(~c)[::-1].argmax()) * s) if (~c).any() else 0)
    m = [v for x, v in zip(range(50, 2332, 124), g) if 1000 < x < 1330]; print(f.split('/')[-1], 'middle strip', 769-round(np.median(m)), 'units thick; back edge from left to right', g)
