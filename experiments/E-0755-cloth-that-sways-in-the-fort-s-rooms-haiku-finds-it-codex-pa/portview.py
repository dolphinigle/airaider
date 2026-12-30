"""The Port opened to the weather (D-1103 points 3916, 3926): python3 -B portview.py port-t1
The room itself is not painted again: Codex colours the accepted picture in (raw/pics/<room>-view.png: sky magenta, water green, the land outside blue), and that is the mask. -> raw/port/<room>.webp (the room, its sky open), <room>-out.png (red: how much of the day's light falls on a point; green: water), raw/tmp/<room>-view.jpg"""
import sys, os, glob; import numpy as np; from PIL import Image; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); W, HH = 1774, 887; O = H + '/raw/port'; os.makedirs(O, exist_ok=True)
def one(r):
    v = np.asarray(Image.open(f'{H}/raw/pics/{r}-view.png').convert('RGB').resize((W, HH), Image.LANCZOS)).astype(int); a = np.asarray(Image.open(f'{H}/../../v6/fort/rooms/{r}.webp').convert('RGB')).astype(float); R, G, B = v[..., 0], v[..., 1], v[..., 2]
    sky = (R > 170) & (B > 170) & (G < 110); sea = (G > 165) & (R < 120) & (B < 120); land = (B > 170) & (R < 100) & (G < 100)
    same = np.abs(v - a).max(2) < 60; ox = 0; print(r, 'sky', round(sky.mean(), 3), 'water', round(sea.mean(), 3), 'land outside', round(land.mean(), 3), 'the rest unchanged', round(float(same[~(sky | sea | land)].mean()), 3))
    # how far the guide moved, by the best fit of its unchanged parts
    ga, gv = a.mean(2), v.mean(2); keep = nd.binary_erosion(~nd.binary_dilation(sky | sea | land, iterations=6), iterations=4); best = min(((np.abs(ga - np.roll(gv, (dy, dx), (0, 1)))[keep].mean(), dy, dx) for dy in range(-4, 5) for dx in range(-4, 5))); print('  moved', best); sky, sea, land = (np.roll(m, best[1:], (0, 1)) for m in (sky, sea, land))
    for m in (sky, sea, land):      # single holes and specks
        l, n = nd.label(~m); s = np.bincount(l.ravel()); m |= np.isin(l, [i for i in range(1, n + 1) if s[i] < 30]); l, n = nd.label(m); s = np.bincount(l.ravel()); m &= ~np.isin(l, [i for i in range(1, n + 1) if s[i] < 60])
    # the sky's edge by the painting: what is still sky-coloured close to it goes too
    S = nd.binary_dilation(sky, iterations=2); al = 1 - nd.gaussian_filter(S.astype(float), .8); rgb = a.copy(); ix = nd.distance_transform_edt(S, return_distances=False, return_indices=True); near = nd.binary_dilation(S, iterations=2) & ~S; rgb[S] = a[tuple(ix)][S]
    Image.fromarray(np.dstack([rgb, al * 255]).round().astype('uint8'), 'RGBA').save(f'{O}/{r}.webp', 'WEBP', quality=95, method=6, exact=True)
    out = nd.binary_dilation(land | sea, iterations=2) & ~S; hor = np.where(sea.any(1))[0].min(); yy = np.mgrid[0:HH, 0:W][0]; mouth = sea & (yy < hor + .5 * (np.where(sea.any(1))[0].max() - hor))
    # the day's light: all of it outside, less and less the further into the cave
    src = S | land | mouth; dist = nd.distance_transform_edt(~src); L = np.where(land | mouth, 1., np.clip(.72 * np.exp(-dist / 420), .28, 1)); L = nd.gaussian_filter(L, 3); L[land] = 1
    Image.fromarray(np.dstack([L * 255, sea * 255., land * 255.]).round().astype('uint8')).save(f'{O}/{r}-out.png'); g = Image.new('RGB', (W, HH), '#ff8800'); z = Image.open(f'{O}/{r}.webp'); g.paste(z, (0, 0), z); g.save(f'{H}/raw/tmp/{r}-view.jpg', quality=93); print('  horizon', hor, 'water to', np.where(sea.any(1))[0].max(), 'sky box', [int(q) for q in (np.where(S.any(0))[0].min(), np.where(S.any(1))[0].min(), np.where(S.any(0))[0].max(), np.where(S.any(1))[0].max())])
[one(r) for r in sys.argv[1:]]
