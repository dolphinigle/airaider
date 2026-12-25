"""The accepted building screens with square woodcut tiles; nothing else changes. Each accepted tile (rim, badge, bar, band, labels) is narrowed to a square by cutting columns out of its middle, the panel under it filled from round about, then the woodcut set in whole: python3 square.py PAGEDIR -> raw/look/sq-{farm,smithy}.png"""
import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from concept import tile, CUT, D
def panel(a, box):
    """the tile grid's ground: a smooth fill from the ring round it, with the panel's own grain"""
    x0, y0, x1, y1 = box; f = a[y0:y1, x0:x1].astype(float); h, w = f.shape[:2]; e = [nd.median_filter(v, (31, 1)) for v in (f[0], f[-1], f[:, 0], f[:, -1])]
    u = np.linspace(0, 1, w)[None, :, None]; v = np.linspace(0, 1, h)[:, None, None]; T, B, L, R = e[0][None], e[1][None], e[2][:, None], e[3][:, None]
    c = (1 - u) * (1 - v) * T[:, :1] + u * (1 - v) * T[:, -1:] + (1 - u) * v * B[:, :1] + u * v * B[:, -1:]
    g = nd.gaussian_filter((1 - v) * T + v * B + (1 - u) * L + u * R - c, (6, 6, 0)) + np.random.RandomState(3).normal(0, .9, (h, w, 1))
    m = np.minimum.reduce([np.arange(w)[None].repeat(h, 0), np.arange(w)[::-1][None].repeat(h, 0), np.arange(h)[:, None].repeat(w, 1), np.arange(h)[::-1][:, None].repeat(w, 1)]); m = (m / 4).clip(0, 1)[..., None]
    a[y0:y1, x0:x1] = (f * (1 - m) + g * m).clip(0, 255)
def cut(t, k, rows, lo, hi):
    """t without k columns, taken where the two sides match best over rows, between lo and hi"""
    f = t.astype(float); c = min(range(lo, hi - k), key=lambda c: np.abs(f[rows, c - 2:c + 2] - f[rows, c + k - 2:c + k + 2]).mean()); return np.concatenate([t[:, :c], t[:, c + k:]], 1)
def put(im, t, x, y, r):
    h, w = t.shape[:2]; K = 4; m = Image.new('L', (w * K, h * K)); ImageDraw.Draw(m).rounded_rectangle((K, K, (w - 1) * K, (h - 1) * K), r * K, 255); m = m.resize((w, h), Image.LANCZOS)
    s = Image.new('L', im.size); s.paste(m, (x, y + 2)); s = Image.fromarray((nd.gaussian_filter(np.asarray(s).astype(float), 3) * .7).astype('u1')); im.paste((6, 4, 2), (0, 0), s); im.paste(Image.fromarray(t), (x, y), m)
def farm():
    o = np.asarray(Image.open(D + '1-farm.jpg').convert('RGB')); a = o.copy(); panel(a, (1044, 131, 1576, 672)); im = Image.fromarray(a); J = []
    G = ['vegetables'] * 3 + ['grain'] * 3 + ['flax', 'fruit', 'flowers', 'flowers', 'empty', None]
    for n, g in enumerate(G):
        c, y = n % 3, [142, 274, 405, 537][n // 3]; x = [1057, 1229, 1400][c]; W = 166 if c == 2 else 163; k = W - 127; X = [1116, 1248, 1380][c]; t = o[y - 2:y + 125, x - 2:x - 2 + W]; edge = np.r_[0:8, 108:127]
        if g is None: h = k // 2; t = cut(cut(t, k - h, np.r_[0:127], 92, W - 6), h, np.r_[0:127], 8, 72)  # the place to buy: as much off each side of its price
        elif n == 9: t = cut(t, k, edge, 56, W - 52)
        else: t = cut(t, k, edge, 56, W - (52 if n == 8 else 8))
        put(im, t, X - 2, y - 2, 10)
        if g is None: continue
        R = (156 if c < 2 else 158) - k; keep = [] if n == 10 else [((X + 3, y, X + 50, y + 48), 8)]
        if n < 8: keep += [((X + 6, y + 106, X + R - 1, y + 119), 6)]
        if n == 7:
            b = Image.fromarray(o[y + 106:y + 119, x + 6:x + 155]); im.paste(b.resize((R - 7, 13), Image.LANCZOS), (X + 6, y + 106)); im.paste(Image.fromarray(o[414:441, 1290:1346]), (X + 56, 414)); keep += [((X + 56, 414, X + 112, 441), 5)]
        if n in (8, 9): q = (1511, 477, 1557, 521) if n == 8 else (1167, 605, 1212, 650); d = X - x - k; keep += [((q[0] + d, q[1], q[2] + d, q[3]), 22)]
        J.append((CUT[g], (X + 5, y + 5, X + R, y + 119), 6, keep, .5 if n in (7, 8, 9) else 1, 441 if n == 7 else None))
    for j in J: tile(im, *j)
    return im, o
def smithy():
    o = np.asarray(Image.open(D + '3-smithy.jpg').convert('RGB')); a = o.copy(); panel(a, (1002, 129, 1611, 603)); im = Image.fromarray(a); J = []
    G = ['iron'] * 7 + ['iron-tools'] * 4 + ['chains'] * 5 + ['cages'] * 4 + ['armaments'] * 3 + ['steel'] * 5 + ['steel-tools'] * 4 + ['armour'] * 4 + [None] * 6
    for n, g in enumerate(G):
        x, y = [1013, 1098, 1183, 1268, 1353, 1438, 1523][n % 7], [138, 215, 291, 368, 445, 521][n // 7]; off = [4, 5, 5, 4, 5, 4][n // 7]; X = 1037 + 78 * (n % 7); t = o[y - 1:y + 74, x - 2:x + 79]
        if n < 29: t = cut(t, 6, np.r_[0:5, 56:75], 40, 76)
        else: r = np.r_[0:5, 42:75] if g else np.r_[0:75]; t = cut(cut(t, 3, r, 58, 76), 3, r, 6, 24)
        put(im, t, X - 2, y - 1, 8)
        if g is None: continue
        keep = [((X + 4, y + off - 1, X + 35, y + off + 30), 6)] + ([((X + 6, y + 56, X + 66, y + 68), 6)] if n < 29 else [])
        if n == 28:
            im.paste(Image.fromarray(o[y + 56:y + 68, x + 6:x + 72]).resize((60, 12), Image.LANCZOS), (X + 6, y + 56)); im.paste(Image.fromarray(o[449:468, 1049:1088]).resize((32, 16), Image.LANCZOS), (X + 35, 451)); keep += [((X + 35, 451, X + 67, 467), 4)]
        J.append((CUT[g], (X + 4, y + 4, X + 67, y + (68 if n < 29 else 41)), 5, keep, .55 if n == 28 else .6 if n > 28 else 1, 470 if n == 28 else None))
    for j in J: tile(im, *j)
    return im, o
if __name__ == '__main__':
    for b, f in (('farm', farm), ('smithy', smithy)):
        im, o = f(); im.save(f'raw/look/sq-{b}.png'); d = np.abs(np.asarray(im).astype(int) - o).max(2) > 0; ys, xs = np.where(d); print(b, im.size, 'changed only in', xs.min(), ys.min(), xs.max(), ys.max())
        im.crop((1000, 60, 1620, 690)).resize((1240, 1260), Image.LANCZOS).save(f'raw/look/zq-{b}.png')
