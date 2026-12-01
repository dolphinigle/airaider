"""Cut E-0426's sheets: a 2x2 tier sheet into its four quarters at the darkest gutter lines near the middle; the prop sheet into its
four props by alpha. Writes cut/<id>-t1..t4.png and cut/prop-1..4.png."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
H = os.path.dirname(os.path.abspath(__file__))
def gutter(a, axis):
    lum = a[..., :3].mean(2); prof = lum.mean(axis); n = len(prof); lo, hi = int(n * .4), int(n * .6)
    i = lo + int(np.argmin(prof[lo:hi])); w = 1
    while i - w > lo and prof[i - w] < prof[i] + 25: w += 1
    l = i - w + 1; w = 1
    while i + w < hi and prof[i + w] < prof[i] + 25: w += 1
    return l, i + w
for f in sorted(os.listdir(os.path.join(H, 'raw'))):
    n = f[:-4]; im = Image.open(os.path.join(H, 'raw', f)).convert('RGBA'); a = np.array(im)
    if n == 'props':
        m = a[..., 3] > 30; lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=6)); objs = ndimage.find_objects(lab)
        big = sorted([(s[0].stop - s[0].start) * (s[1].stop - s[1].start), s] for s in objs)[-4:]
        big = sorted([s for _, s in big], key=lambda s: (round(s[0].start / 300), s[1].start))
        for j, s in enumerate(big): im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)).save(os.path.join(H, 'cut', f'prop-{j + 1}.png'))
        continue
    if n.endswith('-view') or n == 'stage': im.convert('RGB').save(os.path.join(H, 'cut', f'{n}.jpg'), quality=90); continue
    x0, x1 = gutter(a, 0); y0, y1 = gutter(a, 1)
    boxes = [(0, 0, x0, y0), (x1, 0, im.width, y0), (0, y1, x0, im.height), (x1, y1, im.width, im.height)]
    for t, b in enumerate(boxes): im.crop(b).convert('RGB').save(os.path.join(H, 'cut', f'{n}-t{t + 1}.jpg'), quality=90)
    print(n, 'gutters x', (x0, x1), 'y', (y0, y1), 'sizes', [(b[2] - b[0], b[3] - b[1]) for b in boxes])
