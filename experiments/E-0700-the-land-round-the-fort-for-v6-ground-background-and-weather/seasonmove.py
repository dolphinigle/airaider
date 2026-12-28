"""python3 seasonmove.py ask|lay <page folder> <finished prefix> <season prefix> <season's whole.png> behind=<pic> [rest=<pic>] [out=<ask.png>]   a season of a land with moving layers (far, mid2, close behind the front), free; only its front is paid and cut by cutsplit.py + detint.py first (round 74)
The finished season's shapes serve; every layer shows the season's own pixels wherever it is seen.  behind = the land without the front (prompts/behind-*.txt), rest = the land without the near bushes too (prompts/rest-*.txt, attached: what `ask` writes, the near bushes orange)
A near bush lets go of the land caught round it and between its twigs wherever it looks like <rest> (steps under 20): a bare bush keeps no summer outline"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
mode, O, B, P, wf = sys.argv[1:6]; o = {a.split('=')[0]: a.split('=')[1] for a in sys.argv[6:] if '=' in a}; S = f'{O}/sky/tg-'; w, H = 3840, 1600; f32 = np.float32
rd = lambda n: np.asarray(Image.open(S+n+'.webp').convert('RGBA')).astype(f32)[:H]; pic = lambda f: np.asarray(Image.open(f).convert('RGB').resize((w, H), Image.LANCZOS)).astype(f32); mag = lambda z: np.minimum(z[..., 0], z[..., 2])-z[..., 1] > 90
def lo(z, k): h, v = z.shape; return np.asarray(Image.fromarray(N.gaussian_filter(np.asarray(Image.fromarray(z.astype(f32)).resize((v//4, h//4), Image.BOX)), k/4, mode='nearest')).resize((v, h), Image.BICUBIC))
def shift(new, old, ok, reach): wt = lo(ok, reach); m = (new-old)[ok].mean(0); return np.stack([lo((new[..., i]-old[..., i]-m[i])*ok, reach)/(wt+1e-2)+m[i] for i in range(3)], -1)
def lay(W, new, ok, use, reach=60): D = shift(W, new, ok, reach).clip(-50, 50); u = np.clip(N.gaussian_filter(N.binary_dilation(use, iterations=3).astype(f32), 1.5), 0, 1)[..., None]; return W*(1-u)+(new+D)*u
def snap(W, Z, ok): ga, gb = [N.gaussian_gradient_magnitude(z.mean(-1), 3)*ok for z in (W, Z)]; b = max(((ga*np.roll(gb, (y, x), (0, 1))).sum(), y, x) for y in range(-12, 13, 3) for x in range(-6, 7, 3)); print('  moved by', b[1:], 'px of 3840'); return np.roll(Z, b[1:], (0, 1))
def heal(Z): bad = N.binary_dilation(mag(Z), iterations=2); ix = N.distance_transform_edt(bad, return_distances=False, return_indices=True); return Z[ix[0], ix[1]]
F = rd(P+'front'); L = {n: rd(B+n) for n in ('far', 'mid2', 'close')}; W = pic(wf); clear = F[..., 3] < 4; land = np.max([L[n][..., 3] for n in L], 0) > 250; print({n: L[n].shape for n in L})
Z = pic(o['behind']); ok = N.binary_erosion(clear & ~mag(Z) & land, iterations=6); Z = snap(W, Z, ok); W = lay(W, heal(Z), ok, N.binary_dilation(~clear, iterations=4) & land)
near = L['close'][..., 3]
if mode == 'ask':
    a = np.where(land[..., None], W, (255, 0, 255)); a[N.binary_dilation(near > 60, iterations=10)] = (255, 128, 0); Image.fromarray(a.clip(0, 255).astype('uint8')).resize((1944, 810), Image.LANCZOS).save(o['out']); print('  orange', f'{(near > 60).mean():.0%}', '->', o['out']); sys.exit()
R = pic(o['rest']); away = N.binary_erosion(near < 4, iterations=6) & land & ~mag(R); R = snap(W, R, away); R = lay(W, heal(R), away, N.binary_dilation(near > 0, iterations=4))   # the land without the near bushes
save = lambda a, n: Image.fromarray(a.clip(0, 255).astype('uint8')).save(S+n+'.webp', quality=94, method=4)
g1 = lambda z: N.gaussian_filter(z, (1.5, 1.5, 0)); e = near > 60; edge = e & N.binary_dilation(~e, iterations=70); like = N.binary_opening((np.abs(g1(W)-g1(R)).max(-1) < 20) & edge, iterations=2)
l, n = N.label(like | ~e); top = np.zeros(n+1, bool); top[np.unique(l[~e])] = True; top[0] = False; like &= top[l] | True; keep = 1-N.gaussian_filter(like.astype(f32), 1.2); C = np.dstack([W, near*keep]); save(C, P+'close'); print('  near bushes let go of', f'{like.sum()/e.sum():.1%}')
save(np.dstack([R, L['mid2'][..., 3]]), P+'mid2')
f = L['far']; cov = np.maximum(L['mid2'][..., 3], near); op = N.binary_erosion((f[..., 3] > 250) & (cov < 4), iterations=4); D = shift(W, f[..., :3], op, 60); u = np.clip(N.gaussian_filter(op.astype(f32), 1.5)*2-1, 0, 1)[..., None]; save(np.dstack([(f[..., :3]+D)*(1-u)+W*u, f[..., 3]]), P+'far'); print('  far: own pixels', f'{op.mean():.0%}')
