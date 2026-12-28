"""python3 winterclean.py <page folder> <finished prefix> <winter prefix> <winter's whole.png>   a one-ground land in snow: the last bits of summer yellow or green on the cut-outs and the ground (seen when the camera moves) take the snow's cool grey; what the winter painting itself has in that colour stays (round 78)"""
import sys, json, numpy as np; from PIL import Image; from scipy import ndimage as N
O, B, p, wf = sys.argv[1:5]; q = 3840/2332; W = np.asarray(Image.open(wf).convert('RGB').resize((3840, 1600), Image.LANCZOS)).astype('float32'); warm = lambda a: np.minimum(a[..., 0], a[..., 1])-a[..., 2]
def clean(F, w):
    a = F[..., :3].astype('float32'); g = N.gaussian_filter(a, (1.5, 1.5, 0)); own = N.binary_dilation(warm(N.gaussian_filter(w, (1.5, 1.5, 0))) > 3, iterations=4); bad = (warm(g) > 3) & (F[..., 3] > 10) & ~own; k = np.clip(N.gaussian_filter(N.binary_dilation(bad, iterations=3).astype('float32'), 1.5), 0, 1)[..., None]*(~own)[..., None]; L = a.mean(-1, keepdims=True); F[..., :3] = (a*(1-k)+(L+np.array([-9, 0, 10]))*k).clip(0, 255); return int(bad.sum())
f = f'{O}/sky/tg-{p}plane.webp'; F = np.asarray(Image.open(f).convert('RGBA')).copy(); n = clean(F, W[:len(F)]); Image.fromarray(F).save(f, quality=94, method=4)
f = f'{O}/sky/tg-{p}stand.webp'; T = np.asarray(Image.open(f).convert('RGBA')).copy(); m = 0
for x, y, c, d, a, b, *_ in json.load(open(f'raw/earth/stand-{B}.json')):
    X, Y = round(a*q), round(b*q); s = T[y:y+d, x:x+c].copy(); w = np.zeros(s.shape[:2]+(3,), 'float32'); v = W[Y:Y+d, X:X+c]; w[:v.shape[0], :v.shape[1]] = v; m += clean(s, w); T[y:y+d, x:x+c] = s
Image.fromarray(T).save(f, quality=94, method=4); print(p, 'warm dots cleared: ground', n, 'cut-outs', m)
