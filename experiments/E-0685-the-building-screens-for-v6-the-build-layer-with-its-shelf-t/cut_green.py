"""E-0685: cut_green.py <picture> <name> [trim]: takes the flat green out of raw/pics/<picture>.png, to cut/<name>.webp; trim cuts to what is left."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
P = np.asarray(Image.open(f'raw/pics/{sys.argv[1]}.png').convert('RGB')).astype(float); green = P[..., 1] - np.maximum(P[..., 0], P[..., 2])
a = np.clip(1 - (green - 25) / 165, 0, 1); near = ndimage.binary_dilation(green > 120, iterations=3); a[~near] = 1; a[a < .06] = 0
P[..., 1] = np.where(near, np.minimum(P[..., 1], np.maximum(P[..., 0], P[..., 2])), P[..., 1])
im = Image.fromarray(np.dstack([P, a * 255]).astype('u1')); im = im.crop(im.getchannel('A').getbbox()) if len(sys.argv) > 3 else im
im.save(f'cut/{sys.argv[2]}.webp', quality=95, exact=True, alpha_quality=100); print(im.size, 'clear', round((np.asarray(im)[..., 3] == 0).mean(), 2), 'green left', int((green[(a > .5)] > 60).sum()))
