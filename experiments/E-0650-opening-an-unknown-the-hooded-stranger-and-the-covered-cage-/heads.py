# Head size of the sitting covers against the same cover standing, at the mock's front height (540, both sets): the dark face opening (root of its area) and the hood's width at the height of the face. Prints how much the sitter must grow
import json, numpy as np
from PIL import Image
from scipy import ndimage as N
S = json.load(open('mock/sit.json')); F = json.load(open('mock/fit.json')); Z = np.ones((3, 3), bool)
def load(p, h):
    i = Image.open(p).convert('RGBA'); return np.asarray(i.resize((max(1, round(i.width * h / i.height)), round(h)), Image.LANCZOS)).astype(float)
def head(a):
    d = (a[..., 3] > 200) & (a[..., :3].max(-1) < 45); d[int(a.shape[0] * .5):] = 0; best = None
    for it in (12, 10, 8, 6):
        m = N.binary_opening(d, Z, iterations=it); l, n = N.label(m)
        if n: break
    s = np.bincount(l.ravel()); s[0] = 0; k = l == s.argmax(); y, x = N.center_of_mass(k); y = int(y); r = a[y, :, 3] > 128; q, _ = N.label(r); c = q[int(x)]; w = int((q == c).sum())
    return round(float(k.sum()) ** .5), w, y, int(x)
for f in ('melee', 'magic', 'cooking', 'wolfkin'):
    b = head(load(f'mock/art/f-cloak-{f}.webp', 540 * F[f][0])); print(f, 'stand', b)
    for v in 'nh':
        c = head(load(f'mock/art/f-sit-{v}-{f}.webp', 540 * S[v][f][0])); print('   sit', v, c, 'grow by face', round(b[0] / c[0], 2), 'by hood', round(b[1] / c[1], 2))
