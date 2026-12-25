"""The relic screens' lists with a wood carving a row (points 2540, 2541): dr-sel5-* has a magenta place holder at each row's left end; the real strips (docs/img/concept-art/merc/strips) are set into them, the middle card stays the accepted one -> raw/pics/sel-relic*.png"""
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.abspath(__file__))); D = '../../docs/img/concept-art/merc/strips/'; C, U, R, E, L = 'common', 'uncommon', 'rare', 'epic', 'legendary'
ROWS = dict(relic1=([L, E, L, R, R, U + '-half', C + '-half'], [('merc', C), ('merc', U), ('thrall', U), ('thrall', U), ('thrall', C), ('merc', C), ('thrall', R)]), relic2=([E, L, L, E, U + '-half', R, R + '-half'], [('merc', U), ('thrall', R), ('merc', U), ('thrall', U), ('merc', L), ('merc', U), ('thrall', U)]))
for k, (rel, ppl) in ROWS.items():
    A = np.asarray(Image.open(f'raw/look/was4-{k}.png').convert('RGB')).astype(float); B = np.asarray(Image.open(f'raw/pics/dr-sel5-{k}.png').convert('RGB')).astype(float); r, g, b = B[..., 0], B[..., 1], B[..., 2]
    Lb, _ = nd.label(nd.binary_closing((r > 170) & (b > 150) & (g < 110), iterations=2)); S = [s for s in nd.find_objects(Lb) if s[0].stop - s[0].start > 60 and s[1].stop - s[1].start < 40]; left = sorted((s for s in S if s[1].start < 600), key=lambda s: s[0].start); right = sorted((s for s in S if s[1].start > 1000), key=lambda s: s[0].start); assert len(left) == 7 == len(right), (len(left), len(right))
    o = B.copy()
    for s, (kind, rar) in zip(left + right, [('relic', x) for x in rel] + ppl):
        y0, y1, x0, x1 = s[0].start - 4, min(1152, s[0].stop + 4), s[1].start - 4, s[1].stop + 4; w = x1 - x0 - 6
        z = Image.open(f'{D}{kind}-{rar}.webp').convert('RGBA'); z = z.resize((w, round(z.height * w / z.width)), Image.LANCZOS); t = np.asarray(z).astype(float); t = np.tile(t, (-(-(y1 - y0) // len(t)), 1, 1))[:y1 - y0]; t = np.pad(t, ((0, 0), (3, 3), (0, 0)), 'edge')
        q = B[y0:y1, x0:x1]; m = np.clip((np.minimum(q[..., 0], q[..., 2]) - q[..., 1] - 25) / 90, 0, 1); m = nd.grey_closing(m, 3)[..., None]; paper = np.array([238., 222, 190]); a = t[..., 3:] / 255; o[y0:y1, x0:x1] = q * (1 - m) + (t[..., :3] * a + paper * (1 - a)) * m
        e = o[y0:y1, x0:x1]; sp = np.minimum(e[..., 0], e[..., 2]) - e[..., 1] > 40; e[sp & (m[..., 0] < .99)] = e[sp & (m[..., 0] < .99)].mean(1, keepdims=True) * np.array([.62, .5, .36]) # a magenta rim becomes ink
    d = np.abs(A - B).mean(2); pick = lambda a, b: a + int(np.argmin([d[110:1140, i - 3:i + 4].mean() for i in range(a, b)])); x0, x1 = pick(650, 730), pick(1090, 1160); m = np.zeros(d.shape); m[86:, :x0] = 1; m[86:, x1:] = 1; m = nd.gaussian_filter(m, 3)[..., None]
    im = Image.fromarray((A * (1 - m) + o * m).clip(0, 255).astype('u1')); im.save(f'raw/pics/sel-{k}.png'); print(k, 'seams', x0, x1, [round(float(d[110:1140, i - 3:i + 4].mean()), 1) for i in (x0, x1)])
    for n, (a, c) in dict(list=(0, 760), card=(640, 1200), people=(1100, 2048)).items(): im.crop((a, 60, c, 1152)).resize((int((c - a) * 1.35), 1474), Image.LANCZOS).save(f'raw/look/s5-{k}-{n}.jpg', quality=92)
# the washes the painter dropped: a thrall's row pale slate-blue, the chosen relic's row gold and its picture's frame in its own violet
Y = dict(relic1=[(1200, 456, 115, 'b'), (1200, 590, 112, 'b'), (1200, 721, 130, 'b'), (1200, 1007, 112, 'b'), (64, 290, 132, 'g')], relic2=[(1196, 329, 130, 'b'), (1196, 610, 129, 'b')])
for k, rows in Y.items():
    a = np.asarray(Image.open(f'raw/pics/sel-{k}.png').convert('RGB')).astype(float)
    for x, y, h, c in rows:
        e, f = (1985, 2040) if x > 1000 else (600, 690); x1 = e + int(np.argmin(a[y + 25:y + h - 25, e:f].sum(2).mean(0))) - 1 # the box ends at its right ink line
        q = a[y + 2:y + h - 2, x:x1]; Lb, _ = nd.label(q.sum(2) > 585); n = np.bincount(Lb.ravel()); n[0] = 0; m = Lb == n.argmax(); s = nd.find_objects(m.astype(int))[0]; print(k, y, c, 'box', x + s[1].start, x + s[1].stop, y + 2 + s[0].start, y + 2 + s[0].stop, 'share', round(float(m.mean()), 2))
        w = nd.gaussian_filter(nd.binary_dilation(m, iterations=1).astype(float), .8)[..., None]; src = np.median(q[m], 0); dst = np.array([219., 226, 238] if c == 'b' else [255., 231, 177]); q[:] = (q * (1 - w) + q * dst / src * w).clip(0, 255)
        if c == 'g':
            p = a[y - 2:y + h + 2, x + 6:x + 175]; mx, mn = p.max(2), p.min(2); yy, xx = np.mgrid[:p.shape[0], :p.shape[1]]; g = (p[..., 0] - p[..., 2] > 90) & (p[..., 0] > 120) # the painted gold of the frame's ring only
            Lg, _ = nd.label(nd.binary_closing(g, iterations=1)); z = [(t[0].stop - t[0].start, t[1].stop - t[1].start, i + 1, t) for i, t in enumerate(nd.find_objects(Lg))]; H, W, i, t = max(z, key=lambda e: e[0] * e[1]); r = np.zeros(g.shape, bool); b = 9; r[t[0], t[1]] = 1; r[t[0].start + b:t[0].stop - b, t[1].start + b:t[1].stop - b] = 0; print('frame', H, W, t[1].start + x + 6, t[0].start + y - 2)
            u = (r & (p[..., 0] - p[..., 2] > 30))[..., None]; l = (p @ np.array([.3, .59, .11]))[..., None] / 165; p[:] = np.where(u, (np.array([140., 82, 172]) * l).clip(0, 255), p)
    im = Image.fromarray(a.clip(0, 255).astype('u1')); im.save(f'raw/pics/sel-{k}.png')
    for n, (u, v) in dict(list=(0, 760), people=(1100, 2048)).items(): im.crop((u, 60, v, 1152)).resize((int((v - u) * 1.35), 1474), Image.LANCZOS).save(f'raw/look/s5-{k}-{n}.jpg', quality=92)
# the small square picture of the relic a person carries has NO carving (point 2551): the carving is for horizontal cards
