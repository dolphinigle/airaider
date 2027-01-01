"""E-0792, from E-0791: cut_key.py <sheet> <name> <first number> <how many>: cuts raw/pics/<sheet>.png on flat magenta to cut/<name>-<n>.webp, rows first."""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
sheet, name, first, many = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
P = np.asarray(Image.open(f'raw/pics/{sheet}.png').convert('RGB')).astype(float); H = P.shape[0]; pink = np.minimum(P[..., 0], P[..., 2]) - P[..., 1]
back = pink > 170; l, _ = ndimage.label(back); z = np.bincount(l.ravel()); back &= z[l] > 25
rim = ndimage.binary_dilation(back, iterations=3) & ~back; a = np.ones(back.shape); a[back] = 0; a[rim] = np.clip(1 - pink[rim] / 200, 0, 1); a[a < .15] = 0
P[~back & ((pink > 65) & (P[..., 2] > 150) | ndimage.binary_dilation(back, iterations=7) & (pink > 45))] = (236, 215, 190)
m, n = ndimage.label(ndimage.binary_dilation(a > .5, iterations=3)); c = np.bincount(m.ravel()); c[0] = 0; big = np.argsort(c)[::-1][:many]; mid = {k: ndimage.center_of_mass(m == k) for k in big}
big = sorted(big, key=lambda k: (mid[k][0] > H / 2, mid[k][1])); print(sheet, n, [int(c[k]) for k in big], 'next', int(np.sort(c)[::-1][many]))
for i, k in enumerate(big):
    q = np.dstack([P, a * 255]).astype('u1'); q[m != k] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'cut/{name}-{first + i}.webp', lossless=True, exact=True); print(' ', f'{name}-{first + i}', im.size)
