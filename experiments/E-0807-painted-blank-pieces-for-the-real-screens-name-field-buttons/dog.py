"""dog.py: the three yawn frames laid on the roll painting: raw/dog/yawn-1..3.webp (soft edged, transparent) and place.json"""
import json, os, numpy as np; from PIL import Image; from scipy import ndimage
os.makedirs('raw/dog', exist_ok=True); page = Image.open('/mnt/work/airaider/assets/v6/start/roll.webp').convert('RGB'); W, H = page.size; b = (0, round(.72 * H), round(.26 * W), H); w, h = b[2] - b[0], b[3] - b[1]; was = np.asarray(page.crop(b)).astype(float); N = []; D = []
for i in (1, 2, 3):
    n = np.asarray(Image.open(f'raw/pics/dog-{i}.png').convert('RGB').resize((w, h), Image.LANCZOS)).astype(float); rim = np.zeros((h, w), bool); rim[:int(.3 * h)] = True; rim[:, int(.85 * w):] = True
    best = min(((np.abs(ndimage.shift(n.mean(2), (y, x), order=1, mode='nearest') - was.mean(2))[rim].mean(), y, x) for y in np.arange(-5, 5.1, .5) for x in np.arange(-5, 5.1, .5))); n = ndimage.shift(n, (*best[1:], 0), order=1, mode='nearest')
    for c in range(3): n[..., c] = (n[..., c] - n[..., c][rim].mean()) * (was[..., c][rim].std() / n[..., c][rim].std()) + was[..., c][rim].mean()
    d = ndimage.gaussian_filter(np.abs(n - was).max(2), 2); N.append(n); D.append(d); ys, xs = np.where(d > 45); print(i, 'off by', [round(float(v), 1) for v in best], 'changed box', [round(float(v), 2) for v in (np.percentile(xs, 3) / w, np.percentile(ys, 3) / h, np.percentile(xs, 97) / w, np.percentile(ys, 97) / h)])
m = np.max(D, 0) > 40; l, k = ndimage.label(ndimage.binary_closing(m, iterations=5)); m = l == np.bincount(l[l > 0]).argmax(); m = ndimage.binary_fill_holes(ndimage.binary_dilation(m, iterations=5)); al = ndimage.gaussian_filter(m.astype(float), 2.5); ys, xs = np.where(al > .01); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
for i, n in enumerate(N, 1): Image.fromarray(np.dstack([n, al * 255])[y0:y1, x0:x1].clip(0, 255).astype('u1'), 'RGBA').save(f'raw/dog/yawn-{i}.webp', quality=95, exact=True)
json.dump({'picture': 'start/roll.webp', 'size': [W, H], 'box': [int(x0 + b[0]), int(y0 + b[1]), int(x1 - x0), int(y1 - y0)]}, open('raw/dog/place.json', 'w')); print(open('raw/dog/place.json').read())
o = Image.new('RGB', (w * 2 + 10, h * 2 + 10), 'white')
for i in range(4):
    c = page.crop(b).convert('RGBA')
    if i: c.alpha_composite(Image.open(f'raw/dog/yawn-{i}.webp'), (int(x0), int(y0)))
    o.paste(c.convert('RGB'), (i % 2 * (w + 10), i // 2 * (h + 10)))
o.resize((o.width * 2, o.height * 2), Image.LANCZOS).save('raw/dog/sheet.png')
