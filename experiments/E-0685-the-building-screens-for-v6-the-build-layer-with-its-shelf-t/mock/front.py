"""The fort's front (posts, rails, lamps, people, the shade on the rooms) as a see-through picture: of the same view with white rooms and with black ones, what differs is room. python3 mock/front.py -> mock/play/i/{fort,near-*}{,-f}.webp"""
import glob, json, sys, numpy as np, os, re; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); C = json.loads(re.search(r'CELL=(\{.*?\});window', open('mock/play/fort.js').read())[1])
for n in sys.argv[1:] or C:
    w, b = (np.asarray(Image.open(f'raw/fort/{n}-{m}.png').convert('RGB')).astype(float) for m in 'wb'); t = np.clip((w - b).mean(2) / 255, 0, 1); a = 1 - t; m = np.zeros(a.shape, bool)
    for x, y, W, H in C[n].values(): m[max(0, round(y)):max(0, round(y + H)), max(0, round(x)):max(0, round(x + W))] = 1
    a = a if n == 'rail' else a * m; c = np.where(a[..., None] > .01, b / np.maximum(a, .01)[..., None], 0).clip(0, 255); Image.fromarray(np.dstack([c, a * 255]).astype('u1'), 'RGBA').save(f'mock/play/i/{n}-f.webp', quality=88, alpha_quality=92, method=4); Image.open(f'raw/fort/{n}.png').convert('RGB').save(f'mock/play/i/{n}.webp', quality=88, method=4); print(n, 'front covers', round(float(a[m].mean()), 2))
