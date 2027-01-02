"""top.py <a|b>: the upper part drawn anew (raw/pics/top-X.png) over the accepted lower part -> raw/final/title-bare-2.png; with the sign and the board -> raw/final/title-2.png"""
import sys, numpy as np; from PIL import Image, ImageFilter; from scipy import ndimage
a = np.asarray(Image.open('raw/final/title-bare.png').convert('RGB')).astype(float); H, W = a.shape[:2]; b = np.asarray(Image.open(f'raw/pics/top-{sys.argv[1]}.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype(float); Y = round(.66 * H)
best = min(((np.abs(ndimage.shift(b.mean(2), (y, x), order=1, mode='nearest') - a.mean(2))[Y:].mean(), y, x) for y in np.arange(-5, 5.1, 1) for x in np.arange(-5, 5.1, 1))); b = ndimage.shift(b, (*best[1:], 0), order=1, mode='nearest')
for c in range(3): b[..., c] = (b[..., c] - b[Y:, :, c].mean()) * (a[Y:, :, c].std() / b[Y:, :, c].std()) + a[Y:, :, c].mean()
d = ndimage.gaussian_filter(np.abs(a - b).max(2), 3); rows = range(round(.58 * H), round(.86 * H)); cut = np.array([min(rows, key=lambda y: d[y, x]) for x in range(W)])  # seam: a cheap path along the least different row
cost = d[rows.start:rows.stop].T.copy(); back = np.zeros_like(cost, int)
for x in range(1, W):
    p = np.stack([np.roll(cost[x - 1], s) for s in (-1, 0, 1)]); p[0, -1] = p[2, 0] = 1e9; k = p.argmin(0); back[x] = k - 1; cost[x] += p.min(0)
y = int(cost[-1].argmin()); seam = []
for x in range(W - 1, -1, -1): seam.append(y); y = min(max(y - int(back[x][y]), 0), len(rows) - 1)
seam = np.array(seam[::-1]) + rows.start; m = ndimage.gaussian_filter((np.arange(H)[:, None] < seam[None, :]).astype(float), 1.6)[..., None]; im = Image.fromarray((a * (1 - m) + b * m).clip(0, 255).astype('u1')); im.save('raw/final/title-bare-2.png'); print('off by', [round(float(v), 1) for v in best], 'difference on the seam %.1f' % np.mean([d[seam[x], x] for x in range(W)]), 'seam', seam.min() / H, seam.max() / H)
logo = Image.open('raw/final/logo-bare.png'); logo = logo.resize((830, round(logo.height * 830 / logo.width)), Image.LANCZOS); cv = im.convert('RGBA'); s = Image.new('RGBA', cv.size); s.paste((20, 12, 8, 150), (281, 15), logo.getchannel('A')); cv.alpha_composite(s.filter(ImageFilter.GaussianBlur(5))); cv.alpha_composite(logo, (277, 8)); cv.alpha_composite(Image.open('raw/final/board.png')); cv.convert('RGB').save('raw/final/title-2.png')
