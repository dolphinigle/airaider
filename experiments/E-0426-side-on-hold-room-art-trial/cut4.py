"""Round 4 cuts: decor (12 objects) and stairs (2 flights) by alpha, in reading order; the single-tier Kitchen views copied to jpg."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage
H = os.path.dirname(os.path.abspath(__file__))
def parts(n, k, rows):
    im = Image.open(os.path.join(H, 'raw', n + '.png')).convert('RGBA'); a = np.array(im)
    m = a[..., 3] > 30; lab, _ = ndimage.label(ndimage.binary_dilation(m, iterations=3)); objs = ndimage.find_objects(lab)
    big = [s for _, s in sorted(((s[0].stop - s[0].start) * (s[1].stop - s[1].start), s) for s in objs)[-k:]]
    rh = im.height / rows; big = sorted(big, key=lambda s: (int(((s[0].start + s[0].stop) / 2) // rh), s[1].start))
    for j, s in enumerate(big):
        im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)).save(os.path.join(H, 'cut', f'{n}-{j + 1}.png'))
    print(n, [(s[1].stop - s[1].start, s[0].stop - s[0].start) for s in big], 'alpha min', a[..., 3].min(), 'opaque share', round((a[..., 3] > 30).mean(), 3))
parts('decor', 12, 3); parts('stairs', 2, 1)
for t in range(1, 5):
    Image.open(os.path.join(H, 'raw', f'one-kitchen-t{t}.png')).convert('RGB').save(os.path.join(H, 'cut', f'one-kitchen-t{t}.jpg'), quality=90)
