"""python3 snowfar.py <page folder> <winter prefix> [names, e.g. far,mid2]   a winter's moving layers: summer green left on hills that only show when the camera moves becomes snow with the same light and dark (round 77)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, p, *r = sys.argv[1:]
for n in (r[0] if r else 'far,mid2').split(','):
    f = f'{O}/sky/tg-{p}{n}.webp'; F = np.asarray(Image.open(f).convert('RGBA')).copy(); a = F[..., :3].astype('float32'); o = F[..., 3] > 30; grn = lambda z: z[..., 1]-z[..., 2]; g = N.gaussian_filter(a, (3, 3, 0)); bad = (grn(g) > 2) & o; ok = o & ~bad & (g[..., 2]-g[..., 0] > 4); L = a.mean(-1)
    if not bad.any() or not ok.any(): print(p, n, 'nothing green'); continue
    s = a[ok]; Ls = s.mean(-1); lo, hi = np.percentile(Ls, [15, 85]); l0, l1 = np.percentile(L[bad], [10, 90]); T = (lo+(L-l0)/(l1-l0+1)*(hi-lo)).clip(40, 250); b = np.linspace(40, 250, 22); ramp = np.stack([np.interp(b, b[(c := np.array([((Ls >= x-6) & (Ls < x+6)).sum() for x in b])) > 200], [s[(Ls >= x-6) & (Ls < x+6)][:, i].mean() for x, m in zip(b, c) if m > 200]) for i in range(3)], -1); C = np.stack([np.interp(T, b, ramp[:, i]) for i in range(3)], -1)
    k = np.clip(N.gaussian_filter(bad.astype('float32'), 3)*1.5, 0, 1)[..., None]; F[..., :3] = (a*(1-k)+C*k).clip(0, 255); Image.fromarray(F).save(f, quality=94, method=4); g = N.gaussian_filter(F[..., :3].astype('float32'), (3, 3, 0)); print(p, n, 'green', f'{bad.sum()/o.sum():.1%} -> {((grn(g) > 2) & o).sum()/o.sum():.1%}', 'snow', C[bad].mean(0).round())
