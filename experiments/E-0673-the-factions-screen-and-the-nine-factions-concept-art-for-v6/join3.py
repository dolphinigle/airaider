"""Rounds 9 and 11: bar 1 set from its single things (cut from bar-e), evenly: one gap inside a group, a wider one with a thin printed line between groups, both ends the same margin -> raw/look/s-bar-e.png. python3 join3.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from join2 import halves, HT
W, EDGE, ZOOM, RATIO = 1920, 22, 1.2, 2.0  # the things a fifth larger than the drawing at 54 px; a gap between groups is twice one inside
(l, h), (r, h2) = halves('e'); s = 592 # where the shield and the coin touch in the drawing
(_, _), (rc, hc) = halves('c') # bar C has the captives' cage
# groups of things, each: strip, its height, x from, x to, size (1.2 when not said), what it is
T = [[(l, h, 18, 412, 1.08, 'Week 14, autumn')], [(l, h, 472, s, 0, 'Prestige tier 3'), (l, h, s + 1, 882, 0, 'Gold'), (l, h, 1012, 1292, 0, 'Free Prestige: 46, 6 more after this week')],
     [(l, h, 1350, 1710, 0, "The mercs' average Morale: 7.5, 0.3 more after this week"), (l, h, 1738, 2144, 0, 'Manpower: 16 of 18 used')],
     [(r, h2, 15, 375, 0, "The thralls' average Terror: 5.6, 0.2 less after this week"), (rc, hc, 1116, 1377, 1.12, 'Captives: 3, in 4 cells'), ('versus', "Control 12 against the thralls' Defiance 9: held")],
     [(r, h2, 774, 1141, 0, 'Next: a raid on the fort, in 2 weeks'), (r, h2, 1176, 1339, 0, '2 injured'), (r, h2, 1383, 1530, 0, '1 merc will leave soon')], [(r, h2, 2037, 2152, 0, 'Settings')]]; END = 214 # the End Week button (E-0675 bar.py) fills the bar's right end, top to bottom
def thing(c, hh, a, b, ZOOM=ZOOM, HT=HT): # ink only: how much darker or other than the paper each pixel is
    z = 54 / hh * ZOOM; q = np.asarray(c.convert('RGB')).astype(float); paper = np.median(q[int(hh * .3):int(hh * .7)][:, [x for x in range(0, c.width, 3)]].reshape(-1, 3), 0); k = q[:hh, a - (0 if a == s + 1 else 5):b + (1 if b == s else 6)]; k = np.clip(k / P(q, hh), 0, 1.6); k[:int(hh * .07)] = 1; k[int(hh * .93):] = 1; im = [Image.fromarray(k[..., i].astype('f4')).resize((round(k.shape[1] * z), round(hh * z)), Image.LANCZOS) for i in range(3)]; k = np.stack([np.asarray(i) for i in im], 2); t = (k.shape[0] - HT) // 2; return k[t:t + HT] # the leaf and the button less, so that they do not touch the edges
def P(q, hh): # the paper's own colour
    m = q[int(hh * .2):int(hh * .8)].reshape(-1, 3); m = m[m.min(1) > np.percentile(m.min(1), 55)]; return np.median(m, 0)
def fist(z=50): # Defiance's raised fist from the accepted icons (E-0670), as ink on paper
    import glob, json; d = glob.glob('../E-0670-*')[0] + '/'; f = Image.open(d + 'raw/cut/' + json.load(open(d + 'where.json'))['Company numbers / Defiance'] + '.webp').convert('RGBA'); f = f.crop(f.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox()); f = f.resize((round(f.width * z / f.height), z), Image.LANCZOS); a = np.asarray(f).astype(float) / 255; k = np.ones((HT, f.width, 3)); t = (HT - z) // 2; m = a[..., 3] > .5; rim = nd.binary_dilation(np.pad(m, 2), iterations=2)[2:-2, 2:-2] & ~nd.binary_erosion(m, iterations=1); q = np.clip(a[..., :3], 0, 1) ** 1.35; q = q * a[..., 3:] + 1 - a[..., 3:]; e = nd.gaussian_filter(rim.astype(float), .6)[..., None]; k[t:t + z] = q * (1 - e) + np.array([.16, .11, .08]) * e; return k
def one(t): return thing(*t[:4], t[4] or ZOOM) if t[0] != 'versus' else np.concatenate([thing(r, h2, 401, 710), np.ones((HT, 13, 3)), fist(44)], 1) # the shield, 12 / 9, the fist: one against the other
G = [[one(t) for t in u] for u in T]; n = sum(map(len, G)); inner = n - len(G); free = W - END - 2 * EDGE - sum(t.shape[1] for u in G for t in u); w = free / (inner + RATIO * (len(G) - 1)); print('things', n, 'free', free, 'gap inside', round(w), 'between groups', round(w * RATIO)); assert w > 12
src = np.asarray(l.convert('RGB')).astype(float); col = np.median(src[:h, 412 + 12:472 - 12], 1); base = np.asarray(Image.fromarray(np.repeat(col[:, None], 8, 1).clip(0, 255).astype('u1')).resize((8, HT), Image.LANCZOS)).astype(float)[:, :1]; O = np.repeat(base, W, 1); rng = np.random.default_rng(3); no = nd.gaussian_filter(rng.normal(0, 1, (HT, W)), 1.1); O += (no / no.std() * 2.2)[..., None]; Image.fromarray(O.clip(0, 255).astype('u1')).save('raw/look/bar-paper.png')
for nm, c, hh, x in (('shield', l, h, (472, s)), ('end', r, h2, (1661, 2028)), ('gear', r, h2, (2037, 2152))): # single drawn things for the working bar, whole and twice as large, white where the paper was
    k = (thing(c, hh, *x, 2.0, 108) * 255).clip(0, 255).astype('u1'); k = k[:round(hh * 108 / hh)]; y = np.where((k.min(2) < 190).sum(1) > 3)[0]; k = k[max(y[0] - 2, 0):y[-1] + 3]; Image.fromarray(k).save(f'raw/look/bar-{nm}.png'); print(nm, k.shape, 'ink', y[0], y[-1])
x = EDGE; at = []
for i, u in enumerate(G):
    for j, t in enumerate(u):
        a = round(x); O[:, a:a + t.shape[1]] *= t[:, :W - a]; at.append((a, a + t.shape[1])); x += t.shape[1] + (w if j < len(u) - 1 else 0)
    if i < len(G) - 1: c = round(x + w * RATIO / 2); O[12:HT - 13, c:c + 2] = O[12:HT - 13, c:c + 2] * .45 + np.array([110, 80, 48]) * .55; x += w * RATIO
print(at); al = np.full((HT, W, 1), 255.); Image.fromarray(np.concatenate([O, al], 2).clip(0, 255).astype('u1')).save('raw/look/s-bar-e.png')
import json; json.dump([(a, b, t[-1]) for (a, b), t in zip(at, [t for u in T for t in u])], open('raw/look/bar-at.json', 'w'))
gaps = [b[0] - a[1] for a, b in zip(at, at[1:])]; print('gaps', gaps)
