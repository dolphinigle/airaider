"""E-0791: the party sheet came with a soft glow between the six: alpha under 185 goes, over 225 is whole; loose bits (coins) go to the nearest figure. cut/party-1..6.webp"""
import numpy as np; from PIL import Image; from scipy import ndimage
P = np.asarray(Image.open('raw/pics/pieces-party.png').convert('RGBA')).copy(); A = P[..., 3].astype(float)
m, n = ndimage.label(A > 200); c = np.bincount(m.ravel()); c[0] = 0; big = np.argsort(c)[::-1][:6]; mid = {k: ndimage.center_of_mass(m == k) for k in big}
big = sorted(big, key=lambda k: (mid[k][0] > 512, mid[k][1])); d = np.stack([ndimage.distance_transform_edt(m != k) for k in big]); near = d.argmin(0)
P[..., 3] = (np.clip((A - 185) / 40, 0, 1) * 255).astype('u1')
keep = np.isin(m, [k for k in range(1, n + 1) if c[k] > 60]); keep = ndimage.binary_dilation(keep, iterations=2)
for i, k in enumerate(big):
    q = P.copy(); q[~(keep & (near == i))] = 0; im = Image.fromarray(q); b = im.getchannel('A').point(lambda v: 255 * (v > 30)).getbbox(); im = im.crop(b); im.save(f'cut/party-{i+1}.webp', lossless=True, exact=True); print(i + 1, im.size, b)
# Loose bits of blank paper (what is left of the glow) go: only what hangs together with the figure stays.
for i in range(1, 7):
    q = np.asarray(Image.open(f'cut/party-{i}.webp').convert('RGBA')).copy(); m, n = ndimage.label(q[..., 3] > 20); c = np.bincount(m.ravel()); c[0] = 0
    q[ndimage.binary_dilation(m == c.argmax(), iterations=1) == 0] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(f'cut/party-{i}.webp', lossless=True, exact=True); print(i, im.size)
