# Cuts a 2x2 transparent sheet into four square pictures on its own alpha. Usage: cut4.py <id> <slug> x4; writes raw/art/<slug>.webp, prints size, pieces and whether anything touches the edge
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + '/raw/art', exist_ok=True)
def cut(i, names):
    im = Image.open(f'{H}/raw/pics/{i}.png'); a = np.asarray(im.convert('RGBA')).copy(); h, w = a.shape[:2]; al = a[..., 3]; print(i, im.mode, im.size, 'clear %.2f' % (al < 8).mean(), 'edge', int((np.r_[al[0], al[-1], al[:, 0], al[:, -1]] > 60).sum()))
    l, n = N.label(N.binary_dilation(al > 60, iterations=4)); s = np.bincount(l.ravel()); c = N.center_of_mass(np.ones_like(l), l, range(1, n + 1)); got = {}
    for j in range(1, n + 1):
        if s[j] > 80: y, x = c[j - 1]; got.setdefault(int(y > h / 2) * 2 + int(x > w / 2), []).append(j)
    for q, nm in enumerate(names):
        m = a.copy(); m[~np.isin(l, got.get(q, []))] = 0; r = Image.fromarray(m, 'RGBA'); b = r.getbbox(); r = r.crop(b); e = max(r.size); sq = Image.new('RGBA', (e, e)); sq.paste(r, ((e - r.width) // 2, (e - r.height) // 2)); print(' ', nm, r.size, 'pieces', len(got.get(q, []))); sq.save(f'{H}/raw/art/{nm}.webp', quality=92, method=5)
cut(sys.argv[1], sys.argv[2:6])
