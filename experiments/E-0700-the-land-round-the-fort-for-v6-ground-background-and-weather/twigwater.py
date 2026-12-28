"""python3 twigwater.py <page folder> <finished prefix> <season prefix>[=winter] ...   a lake behind bare trees: the water caught between the twigs of the cut-outs is let go, so the ground behind shows there and no blue spot slides over the meadow (the Taiga, round 79)"""
import sys, json, numpy as np; from PIL import Image; from scipy import ndimage as N
O, B, *A = sys.argv[1:]; q = 3840/2332; R = json.load(open(f'raw/earth/stand-{B}.json'))
for p in A:
    P = np.asarray(Image.open(f'{O}/sky/tg-{p}plane.webp').convert('RGBA')).astype('float32'); f = f'{O}/sky/tg-{p}stand.webp'; T = np.asarray(Image.open(f).convert('RGBA')).copy(); n = t = 0
    for x, y, c, d, a, b, *_ in R:
        X, Y = round(a*q), round(b*q); s = T[y:y+d, x:x+c]; g = np.zeros(s.shape, 'float32'); v = P[Y:Y+d, X:X+c]; g[:v.shape[0], :v.shape[1]] = v; z = N.gaussian_filter(s[..., :3].astype('float32'), (1, 1, 0)); k = N.gaussian_filter(g[..., :3], (1, 1, 0)); blue = lambda u: (u[..., 2] > u[..., 1]+12) & (u[..., 2] > u[..., 0]+45)
        near = N.binary_dilation(blue(k), iterations=25); m = blue(z) & near & (z.mean(-1) > 70) & (s[..., 3] > 0); m = N.binary_opening(m, iterations=1); l = 1-np.clip(N.gaussian_filter(m.astype('float32'), .8)*1.3, 0, 1); n += int(m.sum()); t += int((s[..., 3] > 128).sum()); T[y:y+d, x:x+c, 3] = (s[..., 3]*l).astype('uint8')
    Image.fromarray(T).save(f, quality=94, method=4); print(p, 'water let go', f'{n/t:.1%} of the cut-outs')
