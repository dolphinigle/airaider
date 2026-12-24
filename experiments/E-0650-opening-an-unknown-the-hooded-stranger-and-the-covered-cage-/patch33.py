# Lays only the mended spots of c33-*-b over the first drawings (kept as c33-*-first.png), with soft edges; prints how far the redrawn picture moved around the spots
import os, shutil, numpy as np
from PIL import Image, ImageDraw, ImageFilter
SPOT = {'before': [(85, 85, 285, 170), (640, 85, 850, 170)], 'opened': [(85, 85, 285, 170), (640, 85, 850, 170)], 'sum-stand': [(700, 330, 1000, 900)]} # in 1600 x 900
for k, L in SPOT.items():
    a, f = f'raw/pics/c33-{k}.png', f'raw/pics/c33-{k}-first.png'
    if not os.path.exists(f): shutil.copy(a, f)
    A, B = Image.open(f).convert('RGB'), Image.open(f'raw/pics/c33-{k}-b.png').convert('RGB').resize(Image.open(f).size); s = A.width / 1600; M = Image.new('L', A.size, 0)
    for b in L: ImageDraw.Draw(M).rectangle([int(v * s) for v in b], fill=255)
    M = M.filter(ImageFilter.GaussianBlur(7 * s)); d = np.abs(np.asarray(A, int) - np.asarray(B, int)).mean(2); m = np.asarray(M); edge = (m > 20) & (m < 235)
    print(k, 'difference on the seams', round(d[edge].mean(), 1), 'in the spots', round(d[m >= 235].mean(), 1), 'elsewhere', round(d[m <= 20].mean(), 1)); Image.composite(B, A, M).save(a)
