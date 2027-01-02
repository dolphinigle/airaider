"""Where the cyan line between scene and portraits stands, as a share of the width, in the six and in 200 finished splashes by chance; magenta left of it"""
import glob, random, os, numpy as np; from PIL import Image
def line(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(int); c = ((a[..., 0] < 110) & (a[..., 1] > 170) & (a[..., 2] > 170)).mean(0); w = a.shape[1]; x = [i for i in range(w // 2, w) if c[i] > .7]; return round(x[0] / w, 3) if x else None
V = '/mnt/work/airaider/airaider-splash-v6/pics/'; L = [line(f) for f in random.Random(3).sample(glob.glob(V + '*/*.webp'), 200)]; G = sorted(x for x in L if x); print('cast', len(G), 'found; lowest', G[:8], 'middle', G[len(G) // 2], 'highest', G[-4:])
for f in sorted(glob.glob('raw/pics/*.png')): print(os.path.basename(f), line(f))
