"""python3 glow.py <page folder> <layer>[@row] ...   the lava of each layer cut out by itself (tg-<layer>glow.webp): the game lays it over the darkened land, so it glows at night and in bad weather. Only patches with a bright orange or yellow core count, so red leaves stay dark; @row: only below that row (units), for the front whose lava is in the cut rock; +: every red patch counts, for a plane without trees"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, *L = sys.argv[1:]
for n in L:
    al = n.endswith('+'); n, _, row = n.rstrip('+').partition('@'); a = np.asarray(Image.open(f'{O}/sky/tg-{n}.webp').convert('RGBA')).astype(float); r, g, b = [a[..., i] for i in range(3)]; m = np.clip((r-105)/50, 0, 1)*np.clip((r-1.08*g)/18, 0, 1)*np.clip((r-1.35*b)/25, 0, 1)*(a[..., 3] > 200)
    if row: m[:round(float(row)*a.shape[1]/2332)] = 0
    core = (r > 215) & (g > 85) & (b < 130) & (m > .3); l, k = N.label(m > .25, np.ones((3, 3))); c = np.bincount(l.ravel(), core.ravel(), k+1); s = np.bincount(l.ravel(), minlength=k+1); ok = (s > 30) if al else (c >= 6) & (c > .02*s); ok[0] = False
    m = N.gaussian_filter(m*N.binary_dilation(ok[l], iterations=2), 1); a[..., 3] = m*255; a[m < .02] = 0; Image.fromarray(a.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-{n}glow.webp', quality=90, method=4); print(n, 'lava', round((m > .5).mean()*100, 2), '%')
