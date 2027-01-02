"""strips.py: raw/pics/strips.png (life, just lost, shield, empty, one under the other on green) -> raw/cut/strip-<name>.webp, 1400 x 100 each, straight edges."""
import numpy as np; from PIL import Image; from scipy import ndimage
im = Image.open('raw/pics/strips.png').convert('RGB'); P = np.asarray(im).astype(float); on = (P[..., 1] - np.maximum(P[..., 0], P[..., 2])) < 60
l, n = ndimage.label(ndimage.binary_opening(on, np.ones((9, 9)))); S = sorted([o for o in ndimage.find_objects(l) if o[1].stop - o[1].start > im.width * .5], key=lambda o: o[0].start); assert len(S) == 4, len(S)
for name, o in zip(('life', 'lost', 'shield', 'empty'), S):
    m = on[o]; r = np.where(m.mean(1) > .985)[0]; c = np.where(m.mean(0) > .985)[0]; box = (o[1].start + c[0] + 3, o[0].start + r[0] + 2, o[1].start + c[-1] - 2, o[0].start + r[-1] - 1)
    q = im.crop(box); print(name, q.size, np.asarray(q).reshape(-1, 3).mean(0).round()); q.resize((1400, 100), Image.LANCZOS).save(f'raw/cut/strip-{name}.webp', quality=95)
