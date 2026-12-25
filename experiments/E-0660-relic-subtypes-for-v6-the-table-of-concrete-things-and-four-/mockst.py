"""Sets each style's relics into the accepted relic page (its relics taken off by st-plate) and packs everything for the page's Art style tab: python3 mockst.py -> raw/style/mock-<way>.png, raw/page/style-<way>.json"""
import base64, io, json, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy import ndimage as N
WAYS = ['wood', 'celq']  # celq = the true clean cel; cel (the sprites' wording), fine, water, paint are out; S = (2048, 1152)
# where a relic lies on the page: relic number, the box inside its frame (x0, y0, x1, y1), and how much of it the relic may fill
AT = [(1, 77, 146, 198, 261, .96), (0, 77, 299, 197, 415, .96), (2, 77, 452, 200, 558, .98), (3, 78, 598, 200, 700, .94), (4, 78, 740, 200, 836, .98), (5, 78, 875, 201, 970, .98), (6, 78, 1009, 201, 1111, .98),
      (0, 735, 124, 1070, 446, .99), (7, 1804, 745, 1897, 827, .96), (8, 1804, 886, 1897, 972, .86)]
def fit(w, n, W, H):
    p = Image.open(f'raw/style/{w}-{n}.png').convert('RGBA'); k = min(W / p.width, H / p.height); return p.resize((max(1, round(p.width * k)), max(1, round(p.height * k))), Image.LANCZOS)
def uri(q, ql=90): b = io.BytesIO(); q.save(b, 'webp', quality=ql, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def plate():
    A = np.asarray(Image.open('../../docs/img/concept-art/relics/relic-page-1-relic-picked.jpg').convert('RGB')).astype(float); B = np.asarray(Image.open('raw/pics/st-plate.png').convert('RGB')).astype(float); m = np.zeros(A.shape[:2])
    for n, x0, y0, x1, y1, _ in AT: g = 26 if n == 0 and x0 > 700 else 0; m[y0 - (4 if g else 0):y1 + (4 if g else 0), x0 - g:x1 + g] = 1
    m = N.gaussian_filter(m, 2.2)[..., None]; return Image.fromarray((A * (1 - m) + B * m).clip(0, 255).astype('u1'))
def one(w):
    o = Image.open('raw/style/plate.png').convert('RGBA')
    for n, x0, y0, x1, y1, f in AT: p = fit(w, n, (x1 - x0) * f, (y1 - y0) * f); o.alpha_composite(p, ((x0 + x1 - p.width) // 2, (y0 + y1 - p.height) // 2))
    o = o.convert('RGB'); o.save(f'raw/style/mock-{w}.png'); return w, uri(o, 90), [uri(fit(w, n, 420, 420)) for n in range(12)]
if __name__ == '__main__':
    plate().save('raw/style/plate.png')
    with ProcessPoolExecutor(3) as ex: R = {w: dict(mock=m, pics=p) for w, m, p in ex.map(one, WAYS)}
    for w, v in R.items(): json.dump(v, open(f'raw/page/style-{w}.json', 'w'), separators=(',', ':'))
    print({k: len(v['mock']) // 1024 for k, v in R.items()}, 'KB mocks')
