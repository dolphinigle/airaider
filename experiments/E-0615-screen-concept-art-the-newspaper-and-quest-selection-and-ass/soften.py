# E-0615 finals: the filler's words lighter (pt 2017: "ad text should also be brown and less pronounced"; the model draws them dark).
# soften.py IN OUT item...   item = x0,x1,iy0,iy1,ty0,ty1 : x range in % of width, the item's rows (px, for finding its border
# columns) and the caption's rows (px). Ink darker than the paper is pulled 45% of the way to the paper, a pale tea brown.
import sys; import numpy as np; from PIL import Image
src, out = sys.argv[1], sys.argv[2]
a = np.asarray(Image.open(src).convert('RGB')).astype(float); H, W, _ = a.shape
for spec in sys.argv[3:]:
    x0, x1, iy0, iy1, ty0, ty1 = [float(v) for v in spec.split(',')]
    X0, X1 = int(W*x0/100), int(W*x1/100); iy0, iy1, ty0, ty1 = map(int, (iy0, iy1, ty0, ty1))
    item = a[iy0:iy1, X0:X1].mean(2) < 120
    keep = item.mean(0) > 0.5                      # the item's vertical border rules stay
    band = a[ty0:ty1+1, X0:X1]
    paper = np.median(band.reshape(-1, 3), 0)
    lum = band.mean(2); ink = (lum < paper.mean() - 25) & ~keep[None, :]
    band[ink] = paper + (band[ink] - paper) * 0.55
    a[ty0:ty1+1, X0:X1] = band
    print(spec, 'paper', paper.round(), 'pixels', int(ink.sum()))
Image.fromarray(a.round().clip(0, 255).astype('uint8')).save(out)
