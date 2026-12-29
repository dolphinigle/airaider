"""python3 small_measure.py: every cut advert (190 px wide) and small news (250 px wide) as printed: mean, strong dark %, bare %, lines per 100 px; the accepted ones' range, then the new ones, and those far outside"""
import os, make, numpy as np
from PIL import Image
OLD = {k for n in ('sheet1', 'sheet2', 'sheet3', 'sheet4', 'news1') for k in make.SHEETS[n]}
def m(k, w):
    p = Image.open(f'raw/ink/{k}.webp'); a = 255 - np.asarray(p.getchannel('A').resize((w, max(1, round(w * p.height / p.width))), Image.LANCZOS)).astype(float); b = a < 150
    return a.mean(), (a < 90).mean() * 100, (a > 215).mean() * 100, (b[:, 1:] & ~b[:, :-1]).sum(1).mean() / w * 100
for kind, w in (('advert', 190), ('news', 250)):
    ks = [k for k in make.K if make.kind(k) == kind and os.path.exists(f'raw/ink/{k}.webp')]; V = {k: m(k, w) for k in ks}; o, n = [[V[k] for k in ks if (k in OLD) == t] for t in (True, False)]
    for name, x in (('accepted', o), ('new', n)): x and print(kind, name, len(x), 'mean dark bare lines', np.round(np.mean(x, 0), 1), 'from', np.round(np.min(x, 0), 1), 'to', np.round(np.max(x, 0), 1))
    lo, hi = np.min(o, 0)[0] - 10, np.max(o, 0)[0] + 10; print('  outside:', {k: round(V[k][0]) for k in ks if k not in OLD and not lo < V[k][0] < hi})
