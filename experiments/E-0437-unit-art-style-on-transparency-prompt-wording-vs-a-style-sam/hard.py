# E-0437 cut-side fix: harden the API's soft alpha fade (4-6 px wide around each figure) to about 1 px, as the magenta key gave
# the set: alpha' = smoothstep over 112..176 (half-clear pixels become the edge). The colour is left as drawn: the fade's pixels
# already carry the outline's dark colour. Writes raw/<v>h/ for v in t, c (splash and sheet), for the montage and measures.
import os, glob
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
def harden(a, lo=112, hi=176):
    x = np.clip((a.astype(float) - lo) / (hi - lo), 0, 1)
    return (x * x * (3 - 2 * x) * 255).round().astype(np.uint8)
for v in ('t', 'c'):
    out = os.path.join(HERE, 'raw', v + 'h'); os.makedirs(out, exist_ok=True)
    for p in glob.glob(os.path.join(HERE, 'raw', v, '*.png')):
        im = np.asarray(Image.open(p).convert('RGBA')).copy()
        im[..., 3] = harden(im[..., 3])
        Image.fromarray(im).save(os.path.join(out, os.path.basename(p)))
    for p in sorted(glob.glob(os.path.join(out, '*-sheet.png'))):
        a = np.asarray(Image.open(p))[..., 3].astype(int)[4:332, 4:252]
        fig = a > 127; per = (fig & ~ndimage.binary_erosion(fig)).sum(); part = ((a >= 8) & (a <= 247)).sum()
        print(os.path.basename(out), os.path.basename(p), 'ramp px', round(part / per, 2))
