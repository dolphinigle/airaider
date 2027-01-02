"""E-0798: the accepted title painting, take 5 (raw/pics/title-new-7.png), with its two mended details laid in (points 4480). title_take5.py crop -> the enlarged details to redraw; title_take5.py -> raw/pics/title-final.png"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage
im = Image.open('raw/pics/title-new-7.png').convert('RGB'); W, H = im.size
# its place in the painting (left, top, side in percent), and the box of what changes, in percent of the detail
D = {'lamp': ((33, 20, 20), (20, 6, 72, 94)), 'bard': ((55, 59, 12), (12, 16, 64, 82))}
for n, ((x, y, s), b) in D.items():
    box = (round(W * x / 100), round(H * y / 100), round(W * (x + s) / 100), round(H * (y + s) / 100)); w, h = box[2] - box[0], box[3] - box[1]; was = im.crop(box)
    if 'crop' in sys.argv: was.resize((1672, round(1672 * h / w)), Image.LANCZOS).save(f'raw/pics/take5-{n}-was.png'); continue
    was = np.asarray(was).astype(float); new = np.asarray(Image.open(f'raw/pics/take5-{n}.png').convert('RGB').resize((w, h), Image.LANCZOS)).astype(float)
    out = np.ones((h, w), bool); out[round(h * b[1] / 100):round(h * b[3] / 100), round(w * b[0] / 100):round(w * b[2] / 100)] = False
    best = min(((np.abs(ndimage.shift(new.mean(2), (dy, dx), order=1, mode='nearest') - was.mean(2))[out].mean(), dy, dx) for dy in np.arange(-4, 4.1, .5) for dx in np.arange(-4, 4.1, .5)))
    new = ndimage.shift(new, (*best[1:], 0), order=1, mode='nearest')
    for c in range(3): new[..., c] = (new[..., c] - new[..., c][out].mean()) * (was[..., c][out].std() / new[..., c][out].std()) + was[..., c][out].mean()
    d = ndimage.gaussian_filter(np.abs(new - was).max(2), 1.5); m = ndimage.binary_dilation((d > 16) & ~out, iterations=3); m = ndimage.gaussian_filter(m.astype(float), 1.3)[..., None]
    im.paste(Image.fromarray(np.clip(was * (1 - m) + new * m, 0, 255).astype('u1')), box[:2]); print(n, 'off by', best[1:], 'rest differs %.1f' % best[0], 'changed %.0f%%' % (m.mean() * 100))
if 'crop' not in sys.argv: im.save('raw/pics/title-final.png')
