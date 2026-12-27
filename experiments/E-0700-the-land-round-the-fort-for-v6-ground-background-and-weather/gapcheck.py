"""python3 gapcheck.py <far.webp> <mid.webp>   can sky show between the mountains' foot and the forest's top, at any place of the camera? units; the layers slide by up to 320 x (.3 - .12)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
f, m = (np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 128 for p in sys.argv[1:3]); h, w = f.shape; s = 2332/w; foot = h-f[::-1].argmax(0); top = np.where(m.any(0), m.argmax(0), h); print('foot of the back', (np.percentile(foot, [0, 5, 50, 100])*s).round(), 'forest top', (np.percentile(top, [0, 50, 100])*s).round(), 'back empty columns', int((~f.any(0)).sum()), 'mid empty', int((~m.any(0)).sum()))
for cam in (-320, -160, 0, 160, 320):
    d = round(cam*.18/s); t = np.roll(top, -d); g = (t-foot)*s; k = slice(abs(d), w-abs(d)); print('camera', cam, 'columns with a gap', int((g[k] > 1).sum()), 'of', w, 'largest', g[k].max().round(1))
# holes inside
for n, a in (('back', f), ('middle', m)): l, c = N.label(~a); z = np.bincount(l.ravel())[1:]; e = set(np.unique(np.r_[l[0], l[-1], l[:, 0], l[:, -1]])); print(n, 'holes over 30 px:', sum(1 for i, v in enumerate(z, 1) if v > 30 and i not in e))
