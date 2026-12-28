"""A chosen symbol off its flag -> raw/icons/<k>.png, black on white like the icon sheets. python3 lift.py"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/icons', exist_ok=True)
for k in ('woods', 'empire', 'isles'):  # the left flag of round 2
    p = np.asarray(Image.open(f'raw/pics/flag-{k}-2.png').convert('RGB').crop((0, 0, 768, 1024))).astype(float)
    ys, xs = np.where(p.min(2) < 200); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); w, h = x1 - x0, y1 - y0
    box = np.zeros(p.shape[:2], bool); box[int(y0 + .11 * h):int(y0 + .80 * h), int(x0 + .13 * w):int(x1 - .13 * w)] = 1
    cloth = np.median(p[int(y0 + .17 * h):int(y0 + .20 * h), int(x0 + .3 * w):int(x1 - .3 * w)].reshape(-1, 3), 0)
    d = np.linalg.norm(p - cloth, axis=2); far = np.median(p[box & (d > 90)], 0); v = far - cloth; a = np.clip(((p - cloth) @ v) / (v @ v), 0, 1) * box
    lab, n = nd.label(a > .5); size = np.bincount(lab.ravel(), minlength=n + 1); big = size > 250; big[0] = False
    for j, (sy, sx) in enumerate(nd.find_objects(lab), 1):  # the flag's own edge: a tall strip at a side, or the notch from below
        X0, X1, Y0, Y1 = (sx.start - x0) / w, (sx.stop - x0) / w, (sy.start - y0) / h, (sy.stop - y0) / h
        if (X0 < .14 or X1 > .86) and Y1 - Y0 > .5 and X1 - X0 < .3 or Y1 > .79: big[j] = False
        elif big[j]: print('  keeps', round(X0, 2), round(X1, 2), round(Y0, 2), round(Y1, 2), size[j])
    a = a * nd.binary_dilation(big[lab], iterations=2); a = np.clip((a - .25) / .5, 0, 1)
    ys, xs = np.where(a > .4); print(k, 'cloth', cloth.astype(int), 'symbol', far.astype(int), 'box', xs.min() - x0, xs.max() - x0, 'of', w, '|', ys.min() - y0, ys.max() - y0, 'of', h)
    Image.fromarray((255 - a * 255).astype('uint8')).crop((xs.min() - 6, ys.min() - 6, xs.max() + 7, ys.max() + 7)).save(f'raw/icons/{k}.png')
