# Keys the cover sheets (magenta), splits each into its three pictures, dyes the blue trim in the five rarity colours, saves mock/art/*.webp
import sys, os, colorsys, numpy as np
from PIL import Image
from scipy import ndimage as N
sys.path.insert(0, '/home/irvan/airaider/5/v5/server/unitart'); import magenta_key as K
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/mock/art/'
DYE = {1: (150, 143, 130), 2: (84, 160, 66), 3: (70, 128, 220), 4: (150, 88, 214), 5: (240, 170, 44)}
def parts(f):
    a = np.asarray(Image.open(f).convert('RGB')); k = K.key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8').copy()
    l, n = N.label(N.binary_dilation(k[..., 3] > 60, iterations=6)); s = np.bincount(l.ravel()); s[0] = 0; big = [i for i in np.argsort(s)[::-1][:3]]; print(f, a.shape, [int(s[i]) for i in np.argsort(s)[::-1][:6]])
    P = []
    for i in big:
        m = k.copy(); m[l != i] = 0; b = Image.fromarray(m, 'RGBA').getbbox(); P.append((b[0], Image.fromarray(m, 'RGBA').crop(b)))
    return [p for _, p in sorted(P, key=lambda x: x[0])]
def dye(im, c):
    a = np.asarray(im).astype(float).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (b > r * 1.35) & (b > g * 1.2) & (b - np.minimum(r, g) > 40) & (a[..., 3] > 0)
    v = np.clip(b[m] / 225, 0, 1.15)[:, None]; a[m, :3] = np.clip(np.array(DYE[c]) * v, 0, 255); print('  trim', int(m.sum())); return Image.fromarray(a.astype('uint8'), 'RGBA')
def save(im, n): im.save(O + n + '.webp', quality=90, method=5); print('  ', n, im.size)
for f, names in (('c1-stranger', ('cloak', 'cloak-fly', 'cloak-heap')), ('c1-cage', ('cage', 'cage-open', 'cloth-fly'))):
    for p, n in zip(parts(f'{H}/raw/pics/{f}.png'), names):
        if n in ('cloak-heap', 'cage-open'): save(p, n)
        else: [save(dye(p, c), f'{n}-{c}') for c in DYE]
for n in ('gate', 'pens'):
    q = f'{H}/raw/pics/c1-{n}.png'
    if os.path.exists(q): Image.open(q).convert('RGB').resize((1600, 900), Image.LANCZOS).save(O + f'bg-{n}.jpg', quality=88)
