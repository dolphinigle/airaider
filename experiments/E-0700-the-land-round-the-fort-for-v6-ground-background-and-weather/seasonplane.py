"""python3 seasonplane.py <page folder> <finished prefix> <season prefix> <season's whole.png> [earth=795,830]   a season of a one-ground land (plane + stand), free; only its front is paid and cut by cutsplit.py first (round 72)
FRONT: from <a>..<b> units down the finished season's own cut earth, so one deep picture serves every season
PLANE and STAND: the finished ones, pieces and places the same (so STAND in taiga.js is shared); wherever a spot is seen it shows the season's own pixels
What is hidden, but slides into view when the camera moves, is painted too, both free on Codex (without them the Marsh's winter showed green shrubs and every cut-out a pale rim, round 72):
  noearth            the front is done already, leave it
  behind=<picture>   the land behind the front, front left out (prompts/behind-*.txt, attached: the season's whole made small)
  ask=<out.png>      stop there and write the land with every cut-out orange; attach it for the empty ground (prompts/ground-*.txt)
  ground=<picture>   that empty ground
  trim               a cut-out lets go of the plain ground caught between its fronds and round its edge: wherever it looks like the empty ground (steps under 20) and no other cut-out stands behind (cut-outs up to 200 units wide only); and leaf tips of a fuller season that stick out of the finished shape are taken off the ground, or they stay behind when the cut-out moves"""
import sys, json, re, numpy as np; from PIL import Image; from scipy import ndimage as N
O, B, P, wf = sys.argv[1:5]; e0, e1 = map(float, next((a[6:] for a in sys.argv[5:] if a.startswith('earth=')), '795,830').split(',')); S = f'{O}/sky/tg-'; w = 3840; q = w/2332; s = 1/q; f32 = np.float32
rd = lambda n: np.asarray(Image.open(S+n+'.webp').convert('RGBA')).astype(f32)
def lo(z, k):   # a wide blur, at a quarter of the size
    h, v = z.shape; t = Image.fromarray(z.astype(f32)).resize((v//4, h//4), Image.BOX); return np.asarray(Image.fromarray(N.gaussian_filter(np.asarray(t), k/s/4, mode='nearest')).resize((v, h), Image.BICUBIC))
def shift(new, old, op, reach=40):   # how the season's large colours differ from the finished ones, measured where both are seen, carried on behind
    wt = lo(op.astype(f32), reach); m = (new-old)[op].mean(0); return np.stack([lo((new[..., i]-old[..., i]-m[i])*op, reach)/(wt+1e-2)+m[i] for i in range(3)], -1), m
save = lambda a, n: Image.fromarray(a.clip(0, 255).astype('uint8')).save(S+n+'.webp', quality=94, method=4)
F, G = rd(P+'front'), rd(B+'front')
if 'noearth' not in sys.argv:   # once is enough
    h = min(len(F), len(G)); r0 = round((e0-12)/s); yy = (np.arange(h)*s)[r0:, None]; a, g = F[r0:h, :, :3], G[r0:h, :, :3]
    d = np.stack([lo(a[..., i], 14)-lo(g[..., i], 14) for i in range(3)], -1); new = g+d*np.clip((850-yy)/(850-e1), 0, 1)[..., None]
    rng = np.random.default_rng(1); edge = N.gaussian_filter(rng.standard_normal((1, w)).astype(f32), (0, 9/s)); edge = edge/np.abs(edge).max()*(e1-e0)/2; k = np.clip((yy-(e0+e1)/2-edge)/5+.5, 0, 1)[..., None]; F[r0:h, :, :3] = a*(1-k)+new*k; F[r0:h, :, 3] = np.where(k[..., 0] > .5, 255, F[r0:h, :, 3]); save(F, P+'front'); print(P, 'earth: brightness moved by', np.abs(d).mean().round(1))
opt = {a.split('=')[0]: a.split('=')[1] for a in sys.argv[5:] if '=' in a}; pic = lambda f: np.asarray(Image.open(f).convert('RGB').resize((w, 1600), Image.LANCZOS)).astype(f32); mag = lambda z: np.minimum(z[..., 0], z[..., 2])-z[..., 1] > 90
L = rd(B+'plane'); H = len(L); W = np.asarray(Image.open(wf).convert('RGB').resize((w, 1600), Image.LANCZOS)).astype(f32); fr = np.maximum(F[:H, :, 3], G[:H, :, 3]) if 'both' in sys.argv else F[:H, :, 3]
t = open('taiga.js').read(); R = json.loads(re.search(r'\n '+B+r'stand: (\[\[.*?\]\])', t)[1]); T = rd(B+'stand'); own = np.full((H, w), -1, 'int16'); at = []
for i, (sx, sy, c, d_, x, y, *_) in enumerate(R):
    X, Y = round(x*q), round(y*q); y1, x1 = min(Y+d_, H), min(X+c, w); at.append((sx, sy, X, Y, x1-X, y1-Y)); m = T[sy:sy+y1-Y, sx:sx+x1-X, 3] > 60; own[Y:y1, X:x1][m] = i
e = lambda z: N.gaussian_gradient_magnitude(z.mean(-1), 2)*(fr < 4)*(own < 0)*(L[..., 3] > 250); ga, gb = e(L[..., :3]), e(W[:H]); best = max(((ga*np.roll(gb, (y, x), (0, 1))).sum(), y, x) for y in range(-6, 7, 2) for x in range(-4, 5, 2)); W = np.roll(W, best[1:], (0, 1)); print('  the season\'s picture moved by', best[1:], 'px of 3840')
clear = fr < 4
def lay(W, new, ok, use, reach):   # another painting of the same place set in where <use>, its colours fitted to W's round about, 3 px soft
    D, m = shift(W, new, ok, reach); u = np.clip(N.gaussian_filter(N.binary_dilation(use, iterations=3).astype(f32), 1.5), 0, 1)[..., None]; print('    fitted by', m.round(), 'beside it differs by', np.abs(new+D-W)[ok & N.binary_dilation(use[::4, ::4], iterations=8).repeat(4, 0).repeat(4, 1)[:H, :w]].mean().round(1)); return W*(1-u)+(new+D.clip(-60, 60))*u
if 'behind' in opt:   # the season's land whole, as if the front were not there
    Z = pic(opt['behind']); bad = mag(Z[:H]); ok = N.binary_erosion(clear & ~bad & (L[..., 3] > 250), iterations=6); ga, gb = [N.gaussian_gradient_magnitude(z.mean(-1), 3)*ok for z in (W[:H], Z[:H])]; b2 = max(((ga*np.roll(gb, (y, x), (0, 1))).sum(), y, x) for y in range(-12, 13, 3) for x in range(-6, 7, 3)); Z = np.roll(Z, b2[1:], (0, 1)); print('  behind: moved by', b2[1:], 'px'); hid = N.binary_dilation(~clear, iterations=4)
    on = hid & ((L[..., 3] > 250) | (own >= 0)); bad = N.binary_dilation(bad, iterations=3)   # a cut-out that stands before the sky too: its hidden part had kept the magenta (the Savanna's far mountains, round 76)
    if bad[on].any(): ix = N.distance_transform_edt(bad, return_distances=False, return_indices=True); print('    left magenta where there is land', f'{bad[on].mean():.1%}'); Z[:H] = Z[ix[0], ix[1]]
    full = W.copy(); full[:H] = lay(W[:H], Z[:H], ok, hid, 40); W = full; clear = np.ones_like(clear)
if 'ask' in opt:
    up = N.binary_dilation(own >= 0, iterations=round(5*q)); a = np.where(L[..., 3:] > 128, W[:H], (255, 0, 255)); a[up] = (255, 128, 0); low = np.repeat(a[-1:], 1600-H, 0); Image.fromarray(np.concatenate([a, low]).clip(0, 255).astype('uint8')).resize((1944, 810), Image.LANCZOS).save(opt['ask']); print('  orange', f'{up.mean():.0%}', '->', opt['ask']); sys.exit()
op = N.binary_erosion((L[..., 3] > 250) & clear & (own < 0), iterations=3); D, m = shift(W[:H], L[..., :3], op); u = np.clip(N.gaussian_filter(op.astype(f32), 1.5)*2-1, 0, 1)[..., None]; out = L.copy(); out[..., :3] = (L[..., :3]+D)*(1-u)+W[:H]*u; 
if 'ground' in opt:   # under every cut-out: the season's own empty ground
    Z = pic(opt['ground'])[:H]; up = N.binary_dilation(own >= 0, iterations=3); ok = op & ~mag(Z); out[..., :3] = lay(out[..., :3], np.where(mag(Z)[..., None], out[..., :3], Z), ok, up & (L[..., 3] > 0), 20)
    if 'trim' in sys.argv:
        small = np.isin(own, [i for i, a in enumerate(at) if a[4] < 200*q]); g1 = lambda z: N.gaussian_filter(z, (1.5, 1.5, 0)); ring = N.binary_dilation(small, iterations=round(14*q)) & (own < 0) & ~mag(Z) & (L[..., 3] > 250); D, _ = shift(W[:H], Z, ok, 20); ZZ = Z+D.clip(-60, 60); tip = ring & (np.abs(g1(W[:H])-g1(ZZ)).max(-1) > 30); l, n = N.label(tip | small); touch = np.zeros(n+1, bool); touch[np.unique(l[small])] = True; touch[0] = False; tip = N.binary_dilation(tip & touch[l], iterations=4) & ring
        u = np.clip(N.gaussian_filter(tip.astype(f32), 2)*1.4, 0, 1)[..., None]; out[..., :3] = out[..., :3]*(1-u)+ZZ*u; print('  leaf tips taken off the ground', f'{tip.mean():.2%}')
save(out, P+'plane'); print('  plane: own pixels', f'{op.mean():.0%}', 'the rest moved by', m.round())
old = np.zeros((H, w, 3), f32); seen = (own >= 0) & clear
for i, (sx, sy, X, Y, c, d_) in enumerate(at): m = own[Y:Y+d_, X:X+c] == i; old[Y:Y+d_, X:X+c][m] = T[sy:sy+d_, sx:sx+c, :3][m]
D, m = shift(W[:H], old, seen, 20); U = T.copy(); n = 0
for i, (sx, sy, X, Y, c, d_) in enumerate(at):
    z = T[sy:sy+d_, sx:sx+c]; v = (own[Y:Y+d_, X:X+c] == i) & clear[Y:Y+d_, X:X+c]; near = N.binary_dilation(v, iterations=2) & (z[..., 3] <= 60); v = (v | near)[..., None]; n += v.sum(); U[sy:sy+d_, sx:sx+c, :3] = np.where(v, W[Y:Y+d_, X:X+c], z[..., :3]+D[Y:Y+d_, X:X+c])
if 'trim' in sys.argv:
    many = np.zeros((H, w), 'uint8')
    for i, (sx, sy, X, Y, c, d_) in enumerate(at): many[Y:Y+d_, X:X+c] += T[sy:sy+d_, sx:sx+c, 3] > 60
    g1 = lambda z: N.gaussian_filter(z, (1.5, 1.5, 0)); like = (np.abs(g1(W[:H])-g1(out[..., :3])).max(-1) < 20) & (many == 1) & np.isin(own, [i for i, a in enumerate(at) if a[4] < 200*q]) & (out[..., 3] > 250); like = N.binary_opening(like, iterations=2); keep = 1-N.gaussian_filter(like.astype(f32), 1.2); b4 = (U[..., 3] > 60).sum()
    for i, (sx, sy, X, Y, c, d_) in enumerate(at): U[sy:sy+d_, sx:sx+c, 3] *= np.where(own[Y:Y+d_, X:X+c] == i, keep[Y:Y+d_, X:X+c], 1)
    print('  trimmed', f'{1-(U[..., 3] > 60).sum()/b4:.1%}', 'of the cut-outs')
cut = 0
for i, (sx, sy, X, Y, c, d_) in enumerate(at):   # what another cut-out hides is often a flat, unpainted spot (the Plains' purple smudge beside the oak, round 74): it goes, the ground shows there
    z = T[sy:sy+d_, sx:sx+c]; on = z[..., 3] > 60; hid = on & (own[Y:Y+d_, X:X+c] != i); g = N.gaussian_gradient_magnitude(z[..., :3].mean(-1), 1); flat = hid & (N.uniform_filter(np.where(hid, g, 0), 15)/(N.uniform_filter(hid.astype(f32), 15)+1e-3) < 1.5); flat = N.binary_dilation(N.binary_opening(flat, iterations=4), iterations=5) & hid
    if flat.any(): cut += flat.sum(); U[sy:sy+d_, sx:sx+c, 3] *= 1-np.clip(N.gaussian_filter(flat.astype(f32), 1), 0, 1)
print('  flat hidden spots cut away', f'{cut/(T[..., 3] > 60).sum():.1%}', 'of the cut-outs')
save(U, P+'stand'); print('  stand:', len(at), 'pieces, own pixels', f'{n/max((T[..., 3] > 60).sum(), 1):.0%}', 'the rest moved by', m.round())
