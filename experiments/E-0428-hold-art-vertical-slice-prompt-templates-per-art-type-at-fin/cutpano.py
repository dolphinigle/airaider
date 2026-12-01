"""Round 10: cut the four-season panorama (strips stacked top to bottom, sky transparent) into equal strips with their
   land bottoms aligned: each strip ends at its last fully opaque, lit row, and all take the shortest strip's height.
   python3 cutpano.py <id> [n=4]  -> cut/<id>-s1..sN.webp (alpha kept)"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
n = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 4
im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.asarray(im).astype(float); W, Hh = im.size
op = (a[..., 3] > 200).mean(1); lum = (a[..., :3].mean(2) * (a[..., 3] / 255)).mean(1)
land = (op > .97) & (lum > 30)
bots = []
for k in range(N):
    lo, hi = int(Hh * k / N), min(Hh, int(Hh * (k + 1) / N) + 40)
    rows = [y for y in range(lo, hi) if land[y]]
    bots.append(rows[-1] + 1)
tops = [int(Hh * k / N) for k in range(N)]
h = min(b - t for b, t in zip(bots, tops)) - 6
for k, b in enumerate(bots):
    im.crop((0, b - h, W, b)).save(os.path.join(H, 'cut', f'{n}-s{k + 1}.webp'), quality=90)
print(n, 'bottoms', bots, 'strip height', h)
