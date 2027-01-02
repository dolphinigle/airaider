#!/usr/bin/env python3
"""cut.py <sheet>: the painted pieces of a transparent sheet, each to raw/cut/<name>.webp, and a page raw/show-<sheet>.png of them at the game's sizes, stretched as a three-slice (ends kept, middle stretched)"""
import sys, pathlib; import numpy as np; from PIL import Image; from scipy import ndimage
H = pathlib.Path(__file__).resolve().parent; (H / 'raw/cut').mkdir(exist_ok=True)
S = {'buttons': (['name-field', 'button', 'button-main'], {'name-field': [(440, 62)], 'button': [(294, 62)], 'button-main': [(330, 74), (294, 96)]}), 'cards': (['card-picked', 'card-hover', 'frame', 'frame-gilt'], {}), 'dye': (['pot', 'pot-dye', 'pot-ring', 'well', 'well-dye', 'arrow'], {}), 'slider': (['slider-rail', 'slider-grip'], {'slider-rail': [(276, 20)]})}; ROWS = {'cards': 2, 'dye': 3}
sheet = sys.argv[1]; names, sizes = S[sheet]; p = Image.open(H / f'raw/pics/{sheet}.png').convert('RGBA'); A = np.asarray(p); a = A[..., 3] > 40
m, _ = ndimage.label(ndimage.binary_dilation(a, iterations=5)); B = [(i, b) for i, b in enumerate(ndimage.find_objects(m), 1) if (a[b] & (m[b] == i)).sum() > 2000]; B.sort(key=lambda t: t[1][0].start) if sheet not in ROWS else B.sort(key=lambda t: ((t[1][0].start + t[1][0].stop) / 2 > A.shape[0] * .52, t[1][1].start))
assert len(B) == len(names), [b for _, b in B]
def three(im, w, h, end=.14):
    k = h / im.height; s = im.resize((round(im.width * k), h), Image.LANCZOS); e = round(s.width * end); o = Image.new('RGBA', (w, h)); o.paste(s.crop((0, 0, e, h)), (0, 0)); o.paste(s.crop((e, 0, s.width - e, h)).resize((w - 2 * e, h), Image.LANCZOS), (e, 0)); o.paste(s.crop((s.width - e, 0, s.width, h)), (w - e, 0)); return o
page = Image.new('RGBA', (1000, 560), (226, 205, 168, 255)); y = 20
for n, (i, b) in zip(names, B):
    q = A[b].copy(); q[m[b] != i] = 0; im = Image.fromarray(q); im = im.crop(im.getchannel('A').getbbox()); im.save(H / f'raw/cut/{n}.webp', lossless=True, exact=True); al = np.asarray(im)[..., 3]
    mid = np.asarray(im)[im.height // 2, im.width // 5: -im.width // 5, :3]; print(n, im.size, 'ratio', round(im.width / im.height, 2), 'half-clear', round(float(((al > 20) & (al < 235)).mean()), 3), 'middle colour', mid.mean(0).round().astype(int).tolist(), 'unevenness', mid.std(0).round().astype(int).tolist())
    x = 20
    for w, h in sizes.get(n, []): page.alpha_composite(three(im, w, h), (x, y)); x += w + 40
    y += 130
page.convert('RGB').save(H / f'raw/show-{sheet}.png')
