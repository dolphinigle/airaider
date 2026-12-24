# Two small slips mended with the sister picture's own lettering: "Odile" (recruit-b to marked-b) and the 7 of Renji's 7.6 (marked-b to recruit-b). Only the letters move: the old ones are filled with the row's own ground, the new laid over it. Writes raw/pics/c40-recruit-c.png and c40-marked-c.png
import numpy as np
from PIL import Image
L = lambda k: np.asarray(Image.open(f'raw/pics/c40-{k}-b.png').convert('RGB'), float).copy(); R, M = L('recruit'), L('marked')
def ground(a, b): # each line's darker half, averaged
    x0, y0, x1, y1 = b; r = a[y0:y1, x0:x1]; l = r.sum(2); q = np.quantile(l, .4, axis=1)[:, None]; return np.stack([np.where(l <= q, r[..., c], np.nan) for c in range(3)], 2)
def ink(a, b): # how much letter each pixel holds
    x0, y0, x1, y1 = b; r = a[y0:y1, x0:x1]; g = np.nanmedian(ground(a, b), axis=(0, 1)); d = (r - g).min(2); return np.clip(d / np.quantile(d, .985), 0, 1), r
def mend(src, sb, dst, db, scale=1.0, at=None):
    al, col = ink(src, sb); f = np.median(col[al > .9], axis=0) if (al > .9).any() else np.array([245, 235, 210.]); w, h = round(al.shape[1] * scale), round(al.shape[0] * scale)
    al = np.asarray(Image.fromarray((al * 255).astype('uint8')).resize((w, h), Image.LANCZOS), float) / 255; al[al < .06] = 0
    x0, y0, x1, y1 = db; g = np.nanmean(ground(dst, db), axis=1); g = np.array([np.convolve(np.pad(g[:, c], 3, 'edge'), np.ones(7) / 7, 'valid') for c in range(3)]).T
    n = np.random.default_rng(1).normal(0, 1.5, (y1 - y0, x1 - x0, 1)); fill = g[:, None] + n; e = np.ones((y1 - y0, x1 - x0, 1)); e[0] = e[-1] = e[:, 0] = e[:, -1] = .5; dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - e) + fill * e
    X, Y = at; t = dst[Y:Y + h, X:X + w]; dst[Y:Y + h, X:X + w] = t * (1 - al[..., None]) + f * al[..., None]
m2, r2 = M.copy(), R.copy()
mend(R, (1239, 204, 1321, 230), m2, (1247, 209, 1322, 234), .87, (1248, 210))
mend(M, (1604, 611, 1620, 632), r2, (1602, 611, 1620, 632), 1.0, (1602, 611))
for k, a in (('marked', m2), ('recruit', r2)): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'raw/pics/c40-{k}-c.png')
o = [Image.open(f'raw/pics/c40-{f}.png').convert('RGB').crop(b).resize((1600, 440), Image.LANCZOS) for f, b in (('marked-b', (1235, 195, 1635, 305)), ('marked-c', (1235, 195, 1635, 305)), ('recruit-b', (1235, 545, 1635, 655)), ('recruit-c', (1235, 545, 1635, 655)))]
S = Image.new('RGB', (1600, 1790), 'red')
for i, x in enumerate(o): S.paste(x, (0, i * 450))
S.save('raw/refs/r40/chk/mend2.png')
