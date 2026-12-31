#!/usr/bin/env python3
"""The paper's parts that never change are laid back over a painting by code (as E-0764 join.py). join.py <id> ..: raw/pics/<id>.png -> raw/pics/<id>-j.png; says how far the painting had moved."""
import os, sys
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); B = Image.open('raw/play/paper.webp').convert('RGB'); W, H = B.size; L, T, R = 297, 205, 1303
for k in sys.argv[1:]:
    im = Image.open(f'raw/pics/{k}.png').convert('RGB').resize((W, H), Image.LANCZOS); o = im.copy(); d = lambda b: round(float(np.abs(np.asarray(im.crop(b), float) - np.asarray(B.crop(b), float)).mean()), 1)
    print(k, Image.open(f'raw/pics/{k}.png').size, 'differs: top', d((0, 0, W, T)), 'left', d((0, T, L, H)), 'right', d((R, T, W, H)))
    for b in ((0, 0, W, T), (0, T, L, H), (R, T, W, H)): o.paste(B.crop(b), b[:2])
    o.save(f'raw/pics/{k}-j.png')
