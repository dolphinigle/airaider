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
