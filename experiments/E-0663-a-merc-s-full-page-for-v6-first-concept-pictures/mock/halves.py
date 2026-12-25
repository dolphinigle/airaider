"""The half stars' strips (the designer: "half stars should just be striping yea"): each kind's piece of the lower rarity, its ground in even diagonal stripes of its own colour and the next rarity's; ornament and ink lines untouched. -> docs/img/concept-art/merc/strips/KIND-RARITY-half.webp; the stripes close where the piece repeats"""
import os, numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = '../../docs/img/concept-art/merc/strips/'; R = ('common', 'uncommon', 'rare', 'epic', 'legendary'); L = np.array([.3, .59, .11]); sheet = []
load = lambda k, r: np.asarray(Image.open(f'{D}{k}-{r}.webp').convert('RGBA')).astype(float)
def tones(a): # cream and ground of a piece: the light and the dark colour that cover the most
    p = a[a[..., 3] > 250][:, :3]; out = []
    for q in (p[p @ L > 185], p[(p @ L > 45) & (p @ L < 150)]):
        v, c = np.unique((q // 20).astype(int), axis=0, return_counts=True); m = v[c.argmax()] * 20 + 10; out.append(np.median(q[((q - m) ** 2).sum(1) < 35 ** 2], 0))
    return out[0], out[1], np.array([22., 16, 10]) # and the ink
for k in ('merc', 'thrall', 'captive', 'relic'):
    row = []
    for r, s in zip(R, R[1:]):
        a = load(k, r); cream, g1, ink = tones(a); g2 = tones(load(k, s))[1]; h, w = a.shape[:2]; p = a[..., :3]; v = g1 - cream
        on = np.clip(((p - cream) @ v) / (v @ v), 0, 1) * np.clip((p @ L - ink @ L) / (g1 @ L - ink @ L), 0, 1) # how much of the ground is in each point
        n = round(h / 105); P = h / n; y, x = np.mgrid[:h, :w]; st = np.clip((np.abs(((y + x) / P) % 1 - .5) - .25) * P / 1.5 + .5, 0, 1)[..., None] # n pairs of stripes in the piece, soft by a pixel
        o = a.copy(); o[..., :3] = p + on[..., None] * st * (g2 - g1); i = Image.fromarray(o.clip(0, 255).astype('u1'), 'RGBA'); i.save(f'{D}{k}-{r}-half.webp', lossless=True, method=4); row.append(i); print(k, r, '+', s, 'grounds', g1.round().astype(int), g2.round().astype(int), 'stripe', round(P / 2), 'px')
    sheet.append(row)
S = Image.new('RGB', (12 * 170 + 20, 1000), '#efe3c8')
for i, z in enumerate(z for row in sheet for z in row):
    for y in range(0, 1000, z.height): S.paste(z, (20 + i * 170, y), z)
S.save('raw/look/halves.jpg', quality=92)
