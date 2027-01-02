"""E-0798: lays the mended details (raw/pics/title-<detail>.png, each a fifth of the title painting, enlarged) back into the painting: shifted and toned to fit, only inside the figure's box. title_merge.py [detail ...] -> raw/pics/title-mended.png"""
import sys, glob, numpy as np; from PIL import Image, ImageFilter, ImageDraw; from scipy import ndimage
SRC = glob.glob('/mnt/work/airaider/*/experiments/E-0799*/raw/pics/title.png')[0]
# detail: its place in the painting (left, top, side in percent), and the box of the figures in the detail
DETAILS = {'cook': ((2, 37, 20), (12, 18, 66, 96)), 'elf': ((38, 37, 20), (30, 10, 85, 95)), 'smith': ((4, 57, 20), (18, 12, 63, 96)), 'table': ((32, 56, 20), (27, 18, 91, 96)), 'shield': ((27, 79, 20), (20, 6, 58, 98))}
im = Image.open(SRC).convert('RGB'); W, H = im.size
for n in sys.argv[1:] or DETAILS:
    (x, y, s), b = DETAILS[n]; at = (round(W * x / 100), round(H * y / 100)); w, h = round(W * (x + s) / 100) - at[0], round(H * (y + s) / 100) - at[1]; w, h = min(w, W - at[0]), min(h, H - at[1])
    was = np.asarray(im.crop((*at, at[0] + w, at[1] + h))).astype(float); new = np.asarray(Image.open(f'raw/pics/title-{n}.png').convert('RGB').resize((w, h), Image.LANCZOS)).astype(float)
    mask = Image.new('L', (w, h), 0); ImageDraw.Draw(mask).rectangle([w * b[0] / 100, h * b[1] / 100, w * b[2] / 100, h * b[3] / 100], fill=255); out = np.asarray(mask) == 0
    best = min(((np.abs(ndimage.shift(new.mean(2), (dy, dx), order=1, mode='nearest') - was.mean(2))[out].mean(), dy, dx) for dy in np.arange(-4, 4.1, .5) for dx in np.arange(-4, 4.1, .5)))
    new = ndimage.shift(new, (*best[1:], 0), order=1, mode='nearest')
    for c in range(3): new[..., c] = (new[..., c] - new[..., c][out].mean()) * (was[..., c][out].std() / new[..., c][out].std()) + was[..., c][out].mean()
    # only what really changed, grown a little, inside the box
    d = ndimage.gaussian_filter(np.abs(new - was).max(2), 2.5); m = ndimage.binary_dilation((d > 16) & ~out, iterations=4); m = ndimage.gaussian_filter(m.astype(float), 1.6)[..., None]
    im.paste(Image.fromarray(np.clip(was * (1 - m) + new * m, 0, 255).astype('u1')), at); print(n, 'off by', best[1:], 'rest differs %.1f' % best[0], 'changed %.0f%%' % (m.mean() * 100))
im.save('raw/pics/title-mended.png')
