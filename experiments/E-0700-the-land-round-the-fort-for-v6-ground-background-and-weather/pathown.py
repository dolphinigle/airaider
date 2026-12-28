"""python3 pathown.py <page folder> <season prefix> <season's whole.png> ...pairs   the near footpath of a front layer shows the painting's own pixels (the separately painted front had made stacked ledges of it, round 76); only between the brink and the cut earth, soft at the edges, moved to where it fits best"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, *A = sys.argv[1:]; q = 3840/2332; X0, X1, Y0, Y1 = [round(v*q) for v in (1060, 1272, 670, 800)]
for P, wf in zip(A[::2], A[1::2]):
    f = f'{O}/sky/tg-{P}front.webp'; F = np.asarray(Image.open(f).convert('RGBA')).astype('float32'); W = np.asarray(Image.open(wf).convert('RGB').resize((3840, 1600), Image.LANCZOS)).astype('float32')
    c = F[Y0:Y1, X0:X1]; full = N.binary_erosion(c[..., 3] > 250, iterations=5); g = lambda z: N.gaussian_filter(z.mean(-1), 3); a = g(c[..., :3]); best = min((np.abs(a-g(W[Y0+dy:Y1+dy, X0+dx:X1+dx]))[full].mean(), dy, dx) for dy in range(-16, 17, 2) for dx in range(-6, 7, 2)); _, dy, dx = best; w = W[Y0+dy:Y1+dy, X0+dx:X1+dx]
    y = np.arange(Y0, Y1)[:, None]/q; x = np.arange(X0, X1)[None]/q; box = np.clip((x-1070)/16, 0, 1)*np.clip((1262-x)/16, 0, 1)*np.clip((772-y)/6, 0, 1); k = (N.gaussian_filter(full.astype('float32'), 2)*2-1).clip(0, 1)*box; m = (c[..., :3]-w)[full & (box > .5)].mean(0)
    F[Y0:Y1, X0:X1, :3] = c[..., :3]*(1-k[..., None])+(w+m.clip(-12, 12))*k[..., None]; Image.fromarray(F.clip(0, 255).astype('uint8')).save(f, quality=94, method=4); print(P, 'moved by', (dy, dx), 'px of 3840, tone', m.round(), 'laid', f'{k.sum()/(212*105*q*q):.0%}')
