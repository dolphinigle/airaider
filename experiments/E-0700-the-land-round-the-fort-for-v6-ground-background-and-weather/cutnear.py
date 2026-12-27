"""A near land painted from blocks, cut out for the scene (round 13): python3 cutnear.py <picture id> <page folder> <name>.  No pink where no flower grows; the meadow's front takes the ground strip's colour."""
import sys, strips as S, gate as K, numpy as np; from PIL import Image; from scipy import ndimage as N
i, O, nm = sys.argv[1:4]; FH = 910 if nm == 'front' else 724; p = Image.open(f'{S.H}/raw/pics/{i}.png').convert('RGB').resize((2172, FH), Image.LANCZOS); f = K._g['unmix'](p, 12).astype(float); c = f[..., :3]; a = f[..., 3]
y = np.arange(FH)[:, None]/S.Z+S.Y0; pink = lambda: np.minimum(c[..., 0], c[..., 2])-c[..., 1]; rim = N.binary_dilation(a < 60, iterations=4); up = np.broadcast_to(y < 540, a.shape); m0 = (pink() > 8) & (a > 60) & up
pull = np.where(up, np.clip(pink()+4, 0, None)*(rim | (pink() > 14)), np.clip(pink()-30, 0, None)*N.binary_dilation(a < 60, iterations=1)); c[..., 0] -= pull; c[..., 2] -= pull   # flowers grow only below 540
m1 = (pink() > 8) & (a > 60) & up; print(f'pink in the crowns: {m0.sum()} dots before, {m1.sum()} after')
if nm == 'front': Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-front.webp', quality=93, method=4); sys.exit()   # near land and ground in one (round 14)
g = np.asarray(Image.open(f'{O}/sky/tg-ground.webp').convert('RGBA'), float); gy = np.arange(g.shape[0])[:, None]/S.Z+S.YG; grass = lambda q, al: (q[..., 1] > q[..., 0]*1.03) & (q[..., 1] > q[..., 2]*1.15) & (al > 200)
G = g[(grass(g, g[..., 3])) & (gy < 706)][:, :3].mean(0); M = c[grass(c, a) & (y > 660) & (y < 700)].mean(0); k = np.clip(G/M, .7, 1.35); w = np.clip((y-600)/90, 0, 1)[..., None]; w = w*w*(3-2*w); c *= 1+(k-1)*w; print('meadow', M.round(), 'ground strip', G.round(), 'gain', k.round(2))
Image.fromarray(f.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-{nm}.webp', quality=92, method=4)
# the ground's grassy top fades into the meadow, which runs on under it; the cut earth stays whole
Y = np.arange(g.shape[0])[:, None]/S.Z+S.YG; n = N.gaussian_filter(np.random.default_rng(3).normal(size=g.shape[:2]), (2, 5)); n = n/np.abs(n).max()*9; earth = np.clip((Y+n-700)/12, 0, 1); g[..., 3] *= earth; Image.fromarray(g.clip(0, 255).astype('uint8')).save(f'{O}/sky/tg-ground{nm[4:]}.webp', quality=92, method=4)
