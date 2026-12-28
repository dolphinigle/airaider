"""python3 split3.py <page folder> <layer prefix> <near picture id> <rest picture id> [write]   one middle layer (paid, full size) becomes two, free: CLOSE = the layer's own pixels where the near picture is painted; MID = the layer's own pixels where not, and the rest picture's land behind the near land (point 3247). Without write: only the measures; add the word edge when the near picture has a NEW edge of its own (the Jungle's, cut along a curve)"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, p, nid, rid = sys.argv[1:5]; S = f'{O}/sky/tg-'; M = np.asarray(Image.open(S+p+'mid.webp').convert('RGBA')); H, W = M.shape[:2]; h = round(W*972/2332); q = W/1944
def pic(i): return np.asarray(Image.open(f'raw/pics/{i}.png').convert('RGB').resize((W, h), Image.LANCZOS)).astype(float)
def key(a): return np.minimum(a[..., 0], a[..., 2])-a[..., 1]
h = min(h, H); n, r = pic(nid)[:h], pic(rid)[:h]; m = M[:h].astype(float); op = m[..., 3] > 128
near = (key(n) < 90); near = N.binary_opening(near, iterations=round(2*q)); near = N.binary_fill_holes(near); l, c = N.label(near); s = N.sum(near, l, range(1, c+1)); near = np.isin(l, [i+1 for i, v in enumerate(s) if v > 900*q*q])
near &= op | (np.arange(h)[:, None] > h*.8)
d = np.abs(N.gaussian_filter(n, (3*q, 3*q, 0))-N.gaussian_filter(m[..., :3], (3*q, 3*q, 0))).mean(2); inn = N.binary_erosion(near & op, iterations=round(6*q))
out = op & ~N.binary_dilation(near, iterations=round(6*q)); dr = np.abs(N.gaussian_filter(r, (3*q, 3*q, 0))-N.gaussian_filter(m[..., :3], (3*q, 3*q, 0))).mean(2)
top = np.where(near.any(0), near.argmax(0), h)*2332/W; far = np.where(op.any(0), op.argmax(0), h)*2332/W
hole = op & near & (key(r) > 90)
print(p, 'near land', f'{near.mean():.0%}', '; its difference from the paid layer', round(d[inn].mean(), 1), '; the rest\'s', round(dr[out].mean(), 1), '; near top (units) at', [int(top[int(x*W/2332)]) for x in range(60, 2332, 220)], '; whole layer top', [int(far[int(x*W/2332)]) for x in range(60, 2332, 220)], '; holes behind', f'{hole.sum()/max(1,near.sum()):.1%}')
if 'write' in sys.argv:
    e = N.binary_dilation(near, iterations=round(5*q)) & op; ring = e & ~N.binary_dilation(near, iterations=round(1*q)); lo = lambda z: N.gaussian_filter(z, 18*q)
    g = N.binary_dilation(near, iterations=round(40*q)) & out & (key(r) < 90); w = lo(g.astype(float))+1e-6; shift = np.stack([lo((m[..., i]-r[..., i])*g)/w for i in range(3)], -1)*np.clip(w/.05, 0, 1)[..., None]; f = r+shift.clip(-40, 40)   # the land behind takes the paid layer's colours at the join
    al = np.clip(N.gaussian_filter(near.astype(float), .8*q), 0, 1); C = M.copy().astype(float); rim = near & (N.distance_transform_edt(near) < 26*q) & ('edge' in sys.argv); u = N.gaussian_filter((rim & (d > 20)).astype(float), 3*q)[..., None]; C[:h, :, :3] = m[..., :3]*(1-u)+n*u; C[:h, :, 3] = m[..., 3]*al   # where the painter gave a new edge, its own pixels
    B = M.copy().astype(float); lap = np.clip(N.gaussian_filter(e.astype(float), 1.5*q)*1.3, 0, 1)[..., None]; B[:h, :, :3] = m[..., :3]*(1-lap)+f*lap; sky = N.binary_opening(key(r) > 90, iterations=2) & e
    B[:h, :, 3] = np.where(e, np.minimum(m[..., 3], 255*(1-np.clip(N.gaussian_filter(sky.astype(float), .8*q)*1.6, 0, 1))), m[..., 3])
    Image.fromarray(C.clip(0, 255).astype('uint8')).save(S+p+'close.webp', quality=94, method=4); Image.fromarray(B.clip(0, 255).astype('uint8')).save(S+p+'mid2.webp', quality=94, method=4); print('  written', p+'close', p+'mid2')
