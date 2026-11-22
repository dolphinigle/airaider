# E-0384: E-0212's drop-stray.py, unchanged.
# E-0212: drop a neighbour's stray piece that cut.py's 3% island rule kept (Negotiation kept the tips of the owl's ears from the cell
# below), then trim and centre again on cut.py's canvas (8% margin, 256 px).
#   python3 drop-stray.py <in.png> <out.png> <min share of the largest piece, e.g. 0.1>
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src, out, share = sys.argv[1], sys.argv[2], float(sys.argv[3])
im = Image.open(src).convert('RGBA'); a = np.asarray(im).copy()
lab, n = ndimage.label(a[..., 3] > 8)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
big = sizes.max()
drop = [i + 1 for i, s in enumerate(sizes) if s < share * big and s > 50]  # specks under 50 px are anti-aliasing, left alone
for k in drop:
    a[ndimage.binary_dilation(lab == k, iterations=2)] = 0
im = Image.fromarray(a, 'RGBA')
bbox = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
im = im.crop(bbox); s = int(max(im.size) * 1.08)
canvas = Image.new('RGBA', (s, s), (0, 0, 0, 0)); canvas.paste(im, ((s - im.size[0]) // 2, (s - im.size[1]) // 2))
canvas.resize((256, 256), Image.LANCZOS).save(out)
print('dropped pieces', [int(sizes[k - 1]) for k in drop])
