"""cut.py <sheet n> ...: cuts raw/pics/sheet-<n>.png into raw/strips/<building>-t<1..6>.webp, 112 px wide (56 on screen), each repeating downward without a seam, its ground in the tier's colour; and raw/look/sheet-<n>.png to look at (every strip tiled at 3x, tier 3)."""
import sys, os; import numpy as np; from PIL import Image, ImageDraw; from strips import SHEETS
INK = [(110, 97, 82), (71, 92, 44), (49, 90, 127), (117, 64, 104), (160, 100, 6), (140, 30, 38)]; os.makedirs('raw/strips', exist_ok=True)
def bands(a, k): # the k strips: columns that are mostly not white, all rows
    w = (a.min(2) > 205).mean(0); on = np.convolve((w < .6).astype(float), np.ones(9) / 9, 'same') > .4; e = np.flatnonzero(np.diff(np.r_[0, on.astype(int), 0])); R = []
    for x, y in zip(e[::2], e[1::2]):
        if R and x - R[-1][1] < 26: R[-1][1] = y
        else: R.append([x, y])
    R = [r for r in R if r[1] - r[0] > 50]; assert len(R) == k, (k, R); return R
def edge(a, x, y): # exact sides: first and last column with any ink to speak of
    v = (a[:, max(x - 14, 0):y + 14].min(2) < 190).mean(1 - 1); i = np.flatnonzero(v > .5); return max(x - 14, 0) + i[0], max(x - 14, 0) + i[-1] + 1
def loop(p, w=28): # one repeat, its seam melted
    H, W = p.shape[:2]; g = p.mean(2); lo = int(W * 1.5); best = min((np.abs(g[t:t + w] - g[t + l:t + l + w]).mean() + (0 if l > W * 2 else 2), t, l) for t in range(4, H - lo - w - 4, 4) for l in range(lo, H - w - t - 4, 2))
    q, t, l = best; z = p[t:t + l + w].copy(); f = np.linspace(0, 1, w)[:, None, None]; z[:w] = p[t + l:t + l + w] * (1 - f) + z[:w] * f; return z[:l], q, l
for n in map(int, sys.argv[1:]):
    S = SHEETS[n - 1]; im = Image.open(f'raw/pics/sheet-{n}.png').convert('RGB'); a = np.asarray(im).astype(int); V = Image.new('RGB', (len(S) * 420, 1500), 'white'); d = ImageDraw.Draw(V)
    for i, ((b, _), (x, y)) in enumerate(zip(S, bands(a, len(S)))):
        x, y = edge(a, x, y); p = a[:, x + 1:y - 1].astype(float); z, q, l = loop(p); T = Image.fromarray(z.clip(0, 255).astype('u1')); T = T.resize((112, round(l * 112 / T.width)), Image.LANCZOS)
        v = np.asarray(T).astype(float) @ [.299, .587, .114]; lo, hi = np.percentile(v, (20, 88)); f = np.clip((v - lo - (hi - lo) * .25) / ((hi - lo) * .6), 0, 1)[..., None]; dk = np.clip(v / lo, .45, 1.08)[..., None]
        for t, c in enumerate(INK, 1): o = Image.fromarray(np.clip(np.array(c) * dk * (1 - f) + np.array((250, 236, 192)) * f, 0, 255).astype('u1')); o.save(f'raw/strips/{b}-t{t}.webp', quality=92, method=6); K = o if t == 3 else (K if t > 3 else None)
        k = K.resize((336, K.height * 3), Image.LANCZOS)
        for s in range(0, 1450, k.height): V.paste(k, (i * 420 + 40, s + 50))
        d.text((i * 420 + 40, 14), b, fill='black', font_size=28); print(b, 'width', y - x, 'repeat', l, 'seam', round(float(q), 1), 'levels', round(lo), round(hi))
    V.save(f'raw/look/sheet-{n}.png')
