"""E-0428: cut the four-season panorama (strips stacked top to bottom, sky transparent) at the real seams.
   A seam is where a fully opaque land row is followed by a nearly empty sky row (the next strip's sky); the strips are not
   equal quarters (E-0426's cutter assumed they were and cut 36 land rows off strips 1-3 and put autumn land on top of winter).
   Each strip runs from the seam above it to the seam below; all are padded at the top with transparency to the tallest, so the
   land bottoms line up and no peak is cut.   python3 cutpano.py <id> [n=4]  -> cut/<id>-s1..sN.webp (alpha kept)"""
import os, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
n = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 4
im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.asarray(im); W, Hh = im.size
op = (a[..., 3] > 128).mean(1)
seams = [y + 1 for y in range(Hh - 2) if op[y] > .97 and op[y + 1] <= .97 and min(op[y + 1], op[y + 2]) < .05]   # land row, then sky within two rows
assert len(seams) == N - 1, ('seams found', seams)
edges = [0] + seams + [Hh]
strips = [im.crop((0, edges[k], W, edges[k + 1])) for k in range(N)]
tops = [int(np.argmax((np.asarray(s)[..., 3] > 128).mean(1) > 0)) for s in strips]   # first row with any land
def solid_bottom(s):   # drop the soft edge rows at the seam, so each strip ends on a fully solid land row
    al = np.asarray(s)[..., 3]; b = s.height
    while b > 1 and (al[b - 1] > 200).mean() < .97: b -= 1
    return b
strips = [s.crop((0, t, W, solid_bottom(s))) for s, t in zip(strips, tops)]   # drop each strip's empty sky and soft seam rows
h = max(s.height for s in strips) + 8
for k, s in enumerate(strips):
    out = Image.new('RGBA', (W, h), (0, 0, 0, 0)); out.paste(s, (0, h - s.height))
    bot = np.asarray(s)[-1, :, 3]
    out.save(os.path.join(H, 'cut', f'{n}-s{k + 1}.webp'), quality=90, lossless=False)
    print(f's{k + 1}', 'rows', edges[k] + tops[k], '-', edges[k + 1], 'land height', s.height, 'bottom row opaque', round(float((bot > 200).mean()), 3))
print(n, 'seams', seams, 'strip height', h)
