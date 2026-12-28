"""python3 rockown.py <page folder> <finished prefix> <finished whole.png> <season prefix> <season's whole.png> ...   the cut-open rock under the path shows the painting's own pixels again where cutsplit.py's trench cover had smeared it (Desert, Tundra; rounds 76, 77). The seasons take the summer's change from floor 815 down, so that all still join the same deep ground. Run once on fresh fronts"""
import sys, numpy as np; from PIL import Image; from scipy import ndimage as N
O, B, wb, *A = sys.argv[1:]; S = f'{O}/sky/tg-'; q = 3840/2332; rd = lambda f: np.asarray(Image.open(f).convert('RGBA')).astype('float32'); wh = lambda f: np.asarray(Image.open(f).convert('RGB').resize((3840, 1600), Image.LANCZOS)).astype('float32')
X0, X1 = round(1060*q), round(1275*q); Y0, Y1 = round(766*q), 1600; x = np.arange(X0, X1)[None]/q; y = np.arange(Y0, Y1)[:, None]/q; wob = N.gaussian_filter(np.random.default_rng(3).standard_normal((Y1-Y0, 1)), (14, 0)); wob = wob/np.abs(wob).max()*8
box = (np.clip((x-1076-wob)/12, 0, 1)*np.clip((1258+wob-x)/12, 0, 1)*np.clip((y-772)/5, 0, 1))[..., None]; low = np.clip((815-y)/10, 0, 1)[..., None]
def fit(L, W):
    side = (box[..., 0] < .05) & (y > 780); c = L[Y0:Y1, X0:X1, :3]; a = N.gaussian_filter(c.mean(-1), 2); t = lambda dy, dx: W[np.clip(np.arange(Y0, Y1)+dy, 0, 1599)][:, X0+dx:X1+dx]; b = min((np.abs(a-N.gaussian_filter(t(dy, dx).mean(-1), 2))[side].mean(), dy, dx) for dy in range(-16, 17, 2) for dx in range(-6, 7, 2)); w = t(*b[1:]); m = (c-w)[side].mean(0); print('  fits to', round(float(b[0]), 1), 'moved', b[1:], 'tone', m.round()); return c*(1-box)+(w+m)*box
save = lambda a, p: Image.fromarray(a.clip(0, 255).astype('uint8')).save(S+p+'front.webp', quality=94, method=4)
D0 = rd(S+B+'front.webp'); D = D0.copy(); D[Y0:Y1, X0:X1, :3] = fit(D0, wh(wb))
if len(D) > 1600: D[1600:, :, :3] = D[1600-(len(D)-1600):1600][::-1][:, :, :3]
save(D, B)
for p, f in zip(A[::2], A[1::2]): F = rd(S+p+'front.webp'); n = min(len(F), len(D)); E = F.copy(); E[Y0:n, :, :3] += (D-D0)[Y0:n, :, :3]; E[Y0:Y1, X0:X1, :3] = fit(F, wh(f))*low+E[Y0:Y1, X0:X1, :3]*(1-low); save(E, p)
