"""The small leftovers, on a crop at twice the size: python3 tidy2.py ask | set. Changes raw/pics/t-<country>f.png (first copy kept as t-<country>f1.png)"""
import sys, os, shutil, numpy as np, earth as E, final as F; from PIL import Image; from scipy import ndimage as N_; H = F.H
D = [('plains', 836, 150, 'every sheep in the fields'), ('waterside', 836, 60, 'every boat, on the water and on the beach, and every bird in the sky'), ('marsh', 0, 240, 'the grey heron at the water by the big tree\'s roots, and any other bird or animal'), ('marsh', 836, 240, 'every bird, over the water and in the reeds'), ('tundra', 0, 130, 'every deer and other animal, however small, on the plain and by the standing stones; the stones stay'), ('savanna', 0, 200, 'every animal, also the grey ones standing or lying in the water')]
SPOT = {0: [(340, 180, 140, 80)], 1: [(280, 40, 100, 80)], 2: [(60, 180, 130, 130)], 4: [(0, 180, 380, 80)]}   # in the piece: x, y, w, h
for j, (k, x, y, d) in enumerate(D):
    f = f'{H}/raw/pics/t-{k}f.png'; i = f't2-{k}-{j}'; box = (x, y, x+836, y+470)
    if sys.argv[1] == 'ask':
        if not os.path.exists(f[:-4]+'1.png'): shutil.copy(f, f[:-4]+'1.png')
        Image.open(f[:-4]+'1.png').crop(box).resize((1672, 940), Image.LANCZOS).save(f'{H}/raw/earth/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write(f'Edit the attached piece of a game picture. Take away: {d}. The land, water or sky behind goes on there naturally. Everything else stays exactly as it is, in the same place, colours, sharpness and drawing style. Put nothing new in.\n'); print(i, f'raw/earth/{i}.png')
    else:
        P = np.asarray(Image.open(f).convert('RGB'), float).copy(); A = P[y:y+470, x:x+836]; N = np.asarray(Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((836, 470), Image.LANCZOS), float); r = F.V[k.capitalize()]; B = np.asarray(Image.open(f"{H}/raw/bare/{r['fort']}.png").convert('RGB'), int); m, g = E.region(r['fort']); q = ((B[..., 0] > 200) & (B[..., 2] > 200) & (B[..., 1] < 90) & (np.arange(941)[:, None] < g-6))[y:y+470, x:x+836]
        def spots(sig, thr, least): lo = lambda z: np.stack([N_.gaussian_filter(z[..., c], sig) for c in range(3)], 2); h = N_.binary_closing((np.abs(lo(N)-lo(A)).max(2) > thr) & q, iterations=3); lab, n = N_.label(h); size = N_.sum(h, lab, range(1, n+1)); return np.isin(lab, 1+np.nonzero(size > least)[0])
        near = np.zeros_like(q)
        for a, b, w, v in SPOT.get(j, []): near[b:b+v, a:a+w] = 1
        h = spots(1.5, 34, 14) | (spots(.9, 24, 5) & near); s = N_.gaussian_filter(N_.binary_dilation(h, iterations=5).astype(float), 2)[..., None]*q[..., None]   # small things only where they were seen
        P[y:y+470, x:x+836] = A*(1-s)+N*s; Image.fromarray(P.clip(0, 255).astype('uint8')).save(f); print(i, f'{(s > .5).mean():.1%} of the piece')
