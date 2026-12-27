"""The cut layers laid together against the whole draft: python3 together.py <whole.png> <page folder> <prefix> ...   prints where they differ (a grid cell = 81 x 61 of 1944 x 810) and how much sky colour shows below the skyline"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
wh, O, *P = sys.argv[1:]; W = Image.open(wh).convert('RGB').resize((1944, 810), Image.LANCZOS)
for p in P:
    B = Image.new('RGBA', (1944, 810), (255, 0, 255, 255))
    for n in ('far', 'mid', 'front'): L = Image.open(f'{O}/sky/tg-{p}{n}.webp').convert('RGBA'); L = L.resize((1944, round(L.height*1944/L.width)), Image.LANCZOS); B.alpha_composite(L.crop((0, 0, 1944, 810)))
    B = B.convert('RGB'); B.save(f'raw/pics/{p}-together.jpg', quality=92); b, w = np.asarray(B, int), np.asarray(W, int); q = np.asarray(W.convert('HSV'), int); sky = (b[..., 0] > 200) & (b[..., 1] < 90); land = (q[..., 2] < 150) | (q[..., 1] < 60); land[:60] = False; l = N.binary_opening(sky & land & (np.arange(810)[:, None] > 130), iterations=3)
    d = N.gaussian_filter(np.abs(b-w).mean(2), 4); d[sky] = 0; print(p, 'mean difference on land', d[~sky].mean().round(1), '; land left out (dots):', int(l.sum()), 'at x', sorted({int(x)//81*81 for x in np.nonzero(l)[1]}), '; cells that differ most:', [(x*81, y*61, int(d[y*61:y*61+61, x*81:x*81+81].mean())) for y in range(2, 13) for x in range(24) if d[y*61:y*61+61, x*81:x*81+81].mean() > 40])
