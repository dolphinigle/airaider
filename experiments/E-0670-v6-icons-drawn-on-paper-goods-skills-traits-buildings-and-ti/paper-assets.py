"""Pictures for the paper building screens (paper.cjs): the accepted sheets, cards and woodcuts of E-0669 -> raw/paper/*.webp"""
import glob, numpy as np
from PIL import Image
from scipy import ndimage as nd
R = glob.glob('../E-0669*/raw/pics')[0] + '/dr-'; O = 'raw/paper/'; import os; os.makedirs(O, exist_ok=True)
im = Image.open(R + 'sheets.png'); L, _ = nd.label(np.asarray(im)[..., 3] > 100)
for n, x in enumerate(x for x in nd.find_objects(L) if x[0].stop - x[0].start > 200):
    q = im.crop((x[1].start - 3, x[0].start - 3, x[1].stop + 3, x[0].stop + 3)); q.save(f'{O}sh{n}.webp', quality=92); q.rotate(90, expand=True).save(f'{O}sv{n}.webp', quality=92)
    m = Image.new('RGBA', q.size, 'black'); m.putalpha(q.getchannel('A')); m.save(f'{O}m{n}.webp', quality=92)
im = Image.open(R + 'card-whole.png').convert('RGB'); a = np.asarray(im).astype(int); L, _ = nd.label(nd.binary_opening(a.min(2) < 238, iterations=3)); o = sorted((x for x in nd.find_objects(L) if x[1].stop - x[1].start > 150), key=lambda x: x[1].start); assert len(o) == 5
for n, x in enumerate(o, 1):
    c = im.crop((x[1].start, x[0].start, x[1].stop, x[0].stop)); m = nd.binary_fill_holes(np.asarray(c).min(2) < 238); c.putalpha(Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m, iterations=2, border_value=0).astype(float), 1) * 255).astype('u1'))); c.resize((400, 648), Image.LANCZOS).save(f'{O}k{n}.webp', quality=92)
for n in ('strip', 'store2'):
    g = Image.open(f'{R}w-{n}.png').convert('L'); a = np.asarray(g); r = np.where((a < 150).mean(1) > .004)[0]; g = g.crop((0, max(0, r[0] - 10), g.width, r[-1] + 10)).resize((1400, round(1400 * (r[-1] - r[0] + 20) / g.width))); q = Image.new('RGBA', g.size, (92, 58, 24, 255)); q.putalpha(g.point(lambda v: 255 - v)); q.save(f'{O}w-{n}.webp', quality=80); print(n, q.size)
