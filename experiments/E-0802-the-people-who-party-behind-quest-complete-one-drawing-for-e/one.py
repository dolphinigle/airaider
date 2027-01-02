"""one.py <drawing> <cut name>: cuts one person drawn alone on flat magenta into raw/cut/<cut name>.webp, as cut.py does six: longest side 620; prints what is wrong."""
import pathlib, sys
import numpy as np; from PIL import Image; from scipy import ndimage
H = pathlib.Path(__file__).resolve().parent; s, name = sys.argv[1:3]
P = np.asarray(Image.open(H / f'raw/pics/{s}.png').convert('RGB')).astype(float); pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25
rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
P[~back & ((pink > 65) & (P[..., 2] > 150) | ndimage.binary_dilation(back, iterations=7) & (pink > 45))] = (236, 215, 190)
m, n = ndimage.label(a > .5); size = np.bincount(m.ravel()); size[0] = 0; top = size.argmax(); print('pieces over 120:', (size > 120).sum())
a[~ndimage.binary_dilation(m == top, iterations=3)] = 0
im = Image.fromarray(np.dstack([P, a * 255]).astype('u1')); x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()
if x0 < 2 or y0 < 2 or x1 > im.width - 2 or y1 > im.height - 2: print('touches the edge')
im = im.crop((x0, y0, x1, y1)); f = min(1, 620 / max(im.size)); im.convert('RGBa').resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).convert('RGBA').save(H / f'raw/cut/{name}.webp', quality=92, method=6); print(name, im.size)
