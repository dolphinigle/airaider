"""Round 9: bar 1 set from its single things (cut from bar-e), evenly: one gap inside a group, a wider one with a thin printed line between groups, both ends the same margin -> raw/look/s-bar-e.png. python3 join3.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from join2 import halves, HT
W, EDGE, ZOOM, RATIO = 1920, 22, 1.2, 2.0  # the things a fifth larger than the drawing at 54 px; a gap between groups is twice one inside
(l, h), (r, h2) = halves('e'); s = 592 # where the shield and the coin touch in the drawing
U = [[(18, 412)], [(472, s), (s + 1, 987), (1012, 1292)], [(1350, 1710), (1738, 2144)]]; D = [[(15, 375), (401, 710)], [(774, 1141), (1176, 1339), (1383, 1530)], [(1661, 2028), (2037, 2152)]]
def thing(c, hh, a, b, ZOOM=ZOOM, HT=HT): # ink only: how much darker or other than the paper each pixel is
    z = 54 / hh * ZOOM; q = np.asarray(c.convert('RGB')).astype(float); paper = np.median(q[int(hh * .3):int(hh * .7)][:, [x for x in range(0, c.width, 3)]].reshape(-1, 3), 0); k = q[:hh, a - (0 if a == s + 1 else 5):b + (1 if b == s else 6)]; k = np.clip(k / P(q, hh), 0, 1.6); k[:int(hh * .07)] = 1; k[int(hh * .93):] = 1; im = [Image.fromarray(k[..., i].astype('f4')).resize((round(k.shape[1] * z), round(hh * z)), Image.LANCZOS) for i in range(3)]; k = np.stack([np.asarray(i) for i in im], 2); t = (k.shape[0] - HT) // 2; return k[t:t + HT] # the leaf and the button less, so that they do not touch the edges
def P(q, hh): # the paper's own colour
    m = q[int(hh * .2):int(hh * .8)].reshape(-1, 3); m = m[m.min(1) > np.percentile(m.min(1), 55)]; return np.median(m, 0)
G = [[thing(l, h, *x, *([1.08] if x[0] == 18 else [])) for x in u] for u in U] + [[thing(r, h2, *x, *([1.04] if x[0] == 1661 else [])) for x in d] for d in D]; n = sum(map(len, G)); inner = n - len(G); free = W - 2 * EDGE - sum(t.shape[1] for u in G for t in u); w = free / (inner + RATIO * (len(G) - 1)); print('things', n, 'free', free, 'gap inside', round(w), 'between groups', round(w * RATIO)); assert w > 12
src = np.asarray(l.convert('RGB')).astype(float); col = np.median(src[:h, 412 + 12:472 - 12], 1); base = np.asarray(Image.fromarray(np.repeat(col[:, None], 8, 1).clip(0, 255).astype('u1')).resize((8, HT), Image.LANCZOS)).astype(float)[:, :1]; O = np.repeat(base, W, 1); rng = np.random.default_rng(3); no = nd.gaussian_filter(rng.normal(0, 1, (HT, W)), 1.1); O += (no / no.std() * 2.2)[..., None]; Image.fromarray(O.clip(0, 255).astype('u1')).save('raw/look/bar-paper.png')
for nm, c, hh, x in (('shield', l, h, U[1][0]), ('end', r, h2, D[2][0]), ('gear', r, h2, D[2][1])): # single drawn things for the working bar, whole and twice as large, white where the paper was
    k = (thing(c, hh, *x, 2.0, 108) * 255).clip(0, 255).astype('u1'); k = k[:round(hh * 108 / hh)]; y = np.where((k.min(2) < 190).sum(1) > 3)[0]; k = k[max(y[0] - 2, 0):y[-1] + 3]; Image.fromarray(k).save(f'raw/look/bar-{nm}.png'); print(nm, k.shape, 'ink', y[0], y[-1])
x = EDGE; at = []
for i, u in enumerate(G):
    for j, t in enumerate(u):
        a = round(x); O[:, a:a + t.shape[1]] *= t[:, :W - a]; at.append((a, a + t.shape[1])); x += t.shape[1] + (w if j < len(u) - 1 else 0)
    if i < len(G) - 1: c = round(x + w * RATIO / 2); O[12:HT - 13, c:c + 2] = O[12:HT - 13, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += w * RATIO
print(at); al = np.full((HT, W, 1), 255.); Image.fromarray(np.concatenate([O, al], 2).clip(0, 255).astype('u1')).save('raw/look/s-bar-e.png')
gaps = [b[0] - a[1] for a, b in zip(at, at[1:])]; print('gaps', gaps)
