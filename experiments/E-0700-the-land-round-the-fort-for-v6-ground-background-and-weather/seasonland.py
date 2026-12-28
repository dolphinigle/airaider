"""python3 seasonland.py <page folder> <finished prefix> <season prefix> <season's whole.png> [earth=795,830] [body] [noearth]   a season's layers, cut by cutsplit.py, made to belong with the finished season's, free:
EARTH: below <a>..<b> units the front shows the finished season's own cut earth, stone for stone (the painter keeps it only .6 alike), its brightness going over to the finished one's by 852, where the deep ground begins: so ONE deep picture serves every season
NEAR and MIDDLE (word: body): a layer reaches at least as far as the finished one's (the painter had stopped the near ruins at 70% of the height); painted places keep their paint, the rest is the finished layer in the season's colours, and wherever a layer is seen it shows the whole's own pixels
FAR: the finished back layer, its large colours moved to the season's, the season's own pixels wherever nothing stands before it: no paid back layer"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, B, P, wf = sys.argv[1:5]; e0, e1 = map(float, next((a[6:] for a in sys.argv[5:] if a.startswith('earth=')), '795,830').split(',')); S = f'{O}/sky/tg-'
rd = lambda n: np.asarray(Image.open(S+n+'.webp').convert('RGBA')).astype(np.float32); F = rd(P+'front'); G = rd(B+'front'); w = F.shape[1]; s = 2332/w; h = min(len(F), len(G)); lo = lambda z, k: N.gaussian_filter(z, k/s, mode='nearest')
y = (np.arange(h)*s)[:, None]; r0 = round((e0-12)/s); a, g = F[r0:h, :, :3], G[r0:h, :, :3]; yy = y[r0:]
d = np.stack([lo(a[..., i], 14)-lo(g[..., i], 14) for i in range(3)], -1); fade = np.clip((850-yy)/(850-e1), 0, 1)[..., None]; new = g+d*fade
rng = np.random.default_rng(1); edge = lo(rng.standard_normal((1, w)).astype(np.float32), 9); edge = edge/np.abs(edge).max()*(e1-e0)/2; k = np.clip((yy-(e0+e1)/2-edge)/(5)+.5, 0, 1)[..., None]   # a wandering seam, 5 units soft, never a ruler line
F[r0:h, :, :3] = a*(1-k)+new*k; F[r0:h, :, 3] = np.where(k[..., 0] > .5, 255, F[r0:h, :, 3]); print(P, 'earth: brightness moved by', np.abs(d).mean().round(1), 'at the top')
if 'noearth' not in sys.argv: Image.fromarray(F.clip(0, 255).astype('uint8')).save(S+P+'front.webp', quality=94, method=4)
H = round(w*1600/3840); W = np.asarray(Image.open(wf).convert('RGB').resize((w, H), Image.LANCZOS)).astype(np.float32)
if 'body' in sys.argv:
    over = rd(P+'front')[:H, :, 3]
    for n in ('close', 'mid'):
        c, z = rd(P+n), rd(B+n); hh = min(len(c), len(z), H); c, z = c[:hh], z[:hh]; both = N.binary_erosion((c[..., 3] > 250) & (z[..., 3] > 250), iterations=3); wt = lo(both.astype(np.float32), 40)+1e-3; m = (c[..., :3]-z[..., :3])[both].mean(0)
        D = np.stack([(lo((c[..., i]-z[..., i]-m[i])*both, 40))/(wt+.02)+m[i] for i in range(3)], -1); own = N.binary_opening(c[..., 3] > 128, iterations=2); k = np.clip(lo(own.astype(np.float32), 2)*2-1, 0, 1)[..., None]; k = np.where((z[..., 3:] < 128), 1, k)
        out = np.dstack([c[..., :3]*k+(z[..., :3]+D)*(1-k), np.maximum(c[..., 3], z[..., 3])]); see = N.binary_erosion((over[:hh] < 4) & (out[..., 3] > 250), iterations=round(2/s), border_value=1); q = np.clip(lo(see.astype(np.float32), 1)*2-1, 0, 1)[..., None]; out[..., :3] = out[..., :3]*(1-q)+W[:hh]*q
        Image.fromarray(out.clip(0, 255).astype('uint8')).save(S+P+n+'.webp', quality=94, method=4); print(P, n, 'painted', f'{own.mean():.1%}', 'now', f'{(out[..., 3] > 128).mean():.1%}', 'own pixels', f'{see.mean():.1%}'); over = np.maximum(over[:hh], out[..., 3]); over = np.pad(over, ((0, H-hh), (0, 0)))
f = rd(B+'far'); H = min(H, len(f)); W = W[:H]; f = f[:H]
cov = np.max([rd(P+n)[:H, :, 3] for n in ('front', 'close', 'mid')], 0); op = N.binary_erosion((f[..., 3] > 250) & (cov < 4), iterations=round(3/s)); wt = lo(op.astype(np.float32), 40); m = (W-f[..., :3])[op].mean(0)
D = np.stack([lo((W[..., i]-f[..., i]-m[i])*op, 40)/(wt+1e-2)+m[i] for i in range(3)], -1); out = f.copy(); out[..., :3] += D; q = np.clip(lo(op.astype(np.float32), 1.5)*2-1, 0, 1)[..., None]; out[..., :3] = out[..., :3]*(1-q)+W*q
Image.fromarray(out.clip(0, 255).astype('uint8')).save(S+P+'far.webp', quality=94, method=4); print(P, 'far: own pixels', f'{op.mean():.1%}', 'colour moved by', m.round())
