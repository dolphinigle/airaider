#!/usr/bin/env python3
"""Round 3: the masthead, the week tiles and the right column are base.png's on every paper. join.py ID.. : <set>:<id> : raw/pics/d-<id>.png -> raw/pics/e-<id>.png (f -> g); says where the drawing's own double rule stood."""
import sys, os
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); W, H = 1672, 941
base = Image.open('raw/pics/base.png').convert('RGB')
def rule(im):
    a = np.asarray(im.convert('L'), float); d = np.minimum(np.roll(a, 5, 1), np.roll(a, -5, 1)) - a
    s = [(d[int(H * .28):int(H * .95), x] > 14).mean() for x in range(W)]; g = [x for x in range(int(W * .7), int(W * .86)) if s[x] > .5]
    return g
B = rule(base); X = max(b for b in B if b < W * .782) - 14; Y = 212
print('base rules', B, 'cut at', X)
for k in sys.argv[1:]:
    s, k = k.split(':')  # e.g. d:1 writes e-1, f:1 writes g-1
    im = Image.open(f'raw/pics/{s}-{k}.png').convert('RGB').resize((W, H), Image.LANCZOS); g = rule(im); out = im.copy()
    diff = lambda box: round(float(np.abs(np.asarray(im.crop(box), float) - np.asarray(base.crop(box), float)).mean()), 1)
    print(k, 'rules', g, 'differs right', diff((X, Y, W, H)), 'top', diff((0, 0, W, Y)))
    out.paste(base.crop((0, 0, W, Y)), (0, 0)); out.paste(base.crop((X, 0, W, H)), (X, 0)); out.save(f'raw/pics/{chr(ord(s) + 1)}-{k}.png')
