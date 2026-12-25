"""Puts only the changed corner of each round-2 drawing into its accepted picture -> raw/pics/<id>-m.png; prints how much changed outside it. Usage: merge3.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
B = {f'f-mid-{n}': [(.735, .815, .915, .995)] for n in range(1, 8)}; B['f-mid-2'].append((.735, .145, .9, .305)); B['f-week-1'] = [(.84, .145, .945, .335)]; B['f-week-2'] = [(.78, .165, .92, .35)]
for l in open('jobs3.txt'):
    i, src, *_ = l.split(); a = Image.open(src).convert('RGB').resize((2048, 1152), Image.LANCZOS); b = Image.open(f'raw/pics/{i}.png').convert('RGB'); W, H = a.size
    m = Image.new('L', a.size, 0); d = ImageDraw.Draw(m)
    for x0, y0, x1, y1 in B[i]: d.rectangle([W * x0, H * y0, W * x1, H * y1], fill=255)
    Image.composite(b, a, m.filter(ImageFilter.GaussianBlur(4))).save(f'raw/pics/{i}-m.png')
    D = abs(np.asarray(a.filter(ImageFilter.GaussianBlur(3))).astype(float) - np.asarray(b.filter(ImageFilter.GaussianBlur(3)))).mean(2); g = D.reshape(32, 36, 64, 32).mean((1, 3))
    ys, xs = np.where(g > 12); print(i, 'median', round(float(np.median(D)), 1), 'changed blocks (x%,y%):', ' '.join(f'{x * 100 // 64},{y * 100 // 32}' for y, x in zip(ys, xs))[:420])
