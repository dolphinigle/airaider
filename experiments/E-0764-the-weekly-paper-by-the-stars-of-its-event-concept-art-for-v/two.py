#!/usr/bin/env python3
"""The 1-star paper's right half: two of the game's own large engravings, no words. two.py <id> <id> -> raw/pics/g-1.png (from f-1's drawing with join.py and last.py done; the half with small news is kept as raw/pics/g-1-news.png)."""
import os, sys, shutil
import numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__))); A = '/mnt/work/airaider/assets/v6/newspaper/'
if not os.path.exists('raw/pics/g-1-news.png'): shutil.copy('raw/pics/g-1.png', 'raw/pics/g-1-news.png')
g = Image.open('raw/pics/g-1-news.png').convert('RGB'); a = np.asarray(g, float)
L, R, T, B = 805, 1293, 216, 938                                    # inside the rules: 800 and 1299
# bare paper: the emptiest patch of this very page, mirrored over the half
gr = np.asarray(g.convert('L').filter(ImageFilter.GaussianBlur(1)), float); best = None
for h, w in ((110, 200), (90, 160), (60, 120)):
    c = [(gr[y:y+h, x:x+w].std(), y, x) for y in range(220, 930 - h, 6) for x in range(300, 1650 - w, 10)]
    s, y, x = min(c)
    if s < 4: best = (y, x, h, w); break
print('paper patch', best, round(s, 1)); y, x, h, w = best; p = a[y:y+h, x:x+w]
p = np.concatenate([p, p[:, ::-1]], 1); p = np.concatenate([p, p[::-1]], 0)
f = np.tile(p, ((B - T) // p.shape[0] + 1, (R - L) // p.shape[1] + 1, 1))[:B-T, :R-L]
g.paste(Image.fromarray(f.astype('uint8')), (L, T))
W = 464; H = round(W * 2 / 3); gap = (B - T - 2 * H) // 3; cx = (800 + 1299) // 2
for k, i in enumerate(sys.argv[1:3]):
    im = Image.open(f'{A}{i}.webp').convert('RGBA').resize((W, H), Image.LANCZOS); at = (cx - W // 2, T + gap + k * (H + gap)); g.paste(im, at, im); print(i, at, (W, H))
g.save('raw/pics/g-1.png')
