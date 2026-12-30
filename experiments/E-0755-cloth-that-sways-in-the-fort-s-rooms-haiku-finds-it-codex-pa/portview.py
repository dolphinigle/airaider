"""The Port opened to the weather (D-1103 points 3916, 3926): python3 -B portview.py port-t1
The room itself is not painted again: Codex colours the accepted picture in (raw/pics/<room>-view.png: sky magenta, water green, the land outside blue), and that is the mask. -> raw/port/<room>.webp (the room, its sky open), <room>-out.png (red: how much of the day's light falls on a point; green: water), raw/tmp/<room>-view.jpg"""
import sys, os, glob; import numpy as np; from PIL import Image; from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); W, HH = 1774, 887; O = H + '/raw/port'; os.makedirs(O, exist_ok=True)
def refine(a, sky, other, r):
    """the guide's edge is a pixel or three off: in a narrow band each point goes to the side whose colour it has; ropes and spars thinner than the guide could paint come back out of the sky"""
    deep = nd.binary_erosion(sky, iterations=2); solid = nd.binary_erosion(~sky, iterations=5); near = lambda m: a[tuple(nd.distance_transform_edt(~m, return_distances=False, return_indices=True))]
    G = nd.gaussian_filter(a, (1, 1, 0)); w = nd.gaussian_filter(deep.astype(float), 14)[..., None]; loc = np.where(w > .02, nd.gaussian_filter(a * deep[..., None], (14, 14, 0)) / np.maximum(w, 1e-4), near(deep)); ds = np.abs(a - loc).max(2); lum = a.mean(2); bluish = (a[..., 2] >= a[..., 0] - 12) & (lum > 95)
    band = nd.binary_dilation(sky, iterations=5) & ~nd.binary_erosion(sky, iterations=5) & ~other; do = np.abs(a - near(solid)).max(2)
    out = sky.copy(); q = band & ~sky; out[q] = ((ds < 46) & bluish & (ds < do))[q]; q = band & sky; out[q] = ~((do < .6 * ds) & (ds > 46))[q]      # inside its own edge the guide is believed unless the painting plainly says rock or rope
    dark = sky & (lum < loc.mean(2) - 48) & (ds > 55) & ((a[..., 2] - a[..., 0] < 55) | (lum < 75)); dark |= sky & (((a[..., 0] - a[..., 2]) - (loc[..., 0] - loc[..., 2])) > 40) & (lum < loc.mean(2) - 10) & (ds > 32)      # a rope is warmer than the sky and never brighter; a cloud is brighter
    l, n = nd.label(dark, np.ones((3, 3))); s = np.bincount(l.ravel()); s[0] = 0; thin = s[l] > 14; out &= ~thin      # ropes, spars, birds
    l, n = nd.label(out); s = np.bincount(l.ravel()); s[0] = 0; out &= s[l] > 40
    l, n = nd.label(~out); s = np.bincount(l.ravel()); s[0] = 0; blue = np.bincount(l.ravel(), ((ds < 95) & bluish).ravel()) / np.maximum(s, 1); out |= (s[l] > 0) & (s[l] < 500) & (blue[l] > .5)      # a loose speck of sky
    print('  refined: given back', int((sky & ~out).sum()), 'taken', int((out & ~sky).sum()), 'thin things', int(thin.sum())); return out
def one(r):
    v = np.asarray(Image.open(f'{H}/raw/pics/{r}-view.png').convert('RGB').resize((W, HH), Image.LANCZOS)).astype(int); a = np.asarray(Image.open(next(f for f in (f'{O}/painted/{r}.webp', f'{H}/../../v6/fort/rooms/{r}.webp') if os.path.exists(f))).convert('RGB')).astype(float); R, G, B = v[..., 0], v[..., 1], v[..., 2]
    sky = (R > 170) & (B > 170) & (G < 110); sea = (G > 165) & (R < 120) & (B < 120); land = (B > 170) & (R < 100) & (G < 100)
    same = np.abs(v - a).max(2) < 60; ox = 0; print(r, 'sky', round(sky.mean(), 3), 'water', round(sea.mean(), 3), 'land outside', round(land.mean(), 3), 'the rest unchanged', round(float(same[~(sky | sea | land)].mean()), 3))
    # how far the guide moved, by the best fit of its unchanged parts
    ga, gv = a.mean(2), v.mean(2); keep = nd.binary_erosion(~nd.binary_dilation(sky | sea | land, iterations=6), iterations=4); best = min(((np.abs(ga - np.roll(gv, (dy, dx), (0, 1)))[keep].mean(), dy, dx) for dy in range(-4, 5) for dx in range(-4, 5))); print('  moved', best); sky, sea, land = (np.roll(m, best[1:], (0, 1)) for m in (sky, sea, land))
    for m in (sky, sea, land):      # single holes and specks
        l, n = nd.label(~m); s = np.bincount(l.ravel()); m |= np.isin(l, [i for i in range(1, n + 1) if s[i] < 30]); l, n = nd.label(m); s = np.bincount(l.ravel()); m &= ~np.isin(l, [i for i in range(1, n + 1) if s[i] < 60])
    # tier 3: the guide took the blue-green cave rock behind the ship for sky (the designer saw it, point 3927); its only opening is the one on the right
    if r[:7] == 'port-t3': sky[:, :960] = False; land[:, :960] = False
    # the sky's edge by the painting: what is still sky-coloured close to it goes too
    sky = refine(a, sky, land | sea, r)
    S = nd.binary_dilation(sky, iterations=1); al = 1 - nd.gaussian_filter(S.astype(float), .8); rgb = a.copy(); ix = nd.distance_transform_edt(S, return_distances=False, return_indices=True); near = nd.binary_dilation(S, iterations=2) & ~S; rgb[S] = a[tuple(ix)][S]
    # thin ropes over the sky, lifted off with their soft edges: the sky without them is the picture with its thin dark lines closed
    k = np.zeros_like(al)
    if r[:7] == 'port-t4':      # the only one whose ropes are too fine for the guide. Only what is at most 5 pixels wide and runs straight for 13 counts: a cloud's shade does neither
        bg = np.dstack([nd.grey_closing(a[..., c], size=(7, 7)) for c in range(3)]); lu, lb = a.mean(2), bg.mean(2); q = np.where(S, np.clip((lb - lu) / np.maximum(lb - 45, 30), 0, 1), 0)
        def line(d, n=13): f = np.zeros((n, n), bool); u = np.linspace(-(n // 2), n // 2, 3 * n); f[np.round(n // 2 + u * np.sin(d)).astype(int), np.round(n // 2 + u * np.cos(d)).astype(int)] = True; return f
        run = np.max([nd.grey_opening(q, footprint=line(np.pi * d / 16)) for d in range(16)], 0); keep = nd.binary_propagation(run > .12, structure=np.ones((3, 3)), mask=(q > .08) & (nd.maximum_filter(run, 5) > .04)); k = np.where(keep, np.clip((q - .08) / .92, 0, 1), 0)
    else: bg = a
    m = k > al; rope = (a - (1 - k[..., None]) * bg) / np.maximum(k[..., None], .05); rgb[m] = rope.clip(0, 255)[m]; al = np.maximum(al, k); print('  rope points', int((k > .07).sum()))
    Image.fromarray(np.dstack([rgb, al * 255]).round().astype('uint8'), 'RGBA').save(f'{O}/{r}.webp', 'WEBP', quality=95, method=6, exact=True)
    out = nd.binary_dilation(land | sea, iterations=2) & ~S; wid = sea.sum(1); hor = int(np.where(wid > .3 * wid.max())[0].min()); yy = np.mgrid[0:HH, 0:W][0]; mouth = sea & (yy < hor + .5 * (np.where(sea.any(1))[0].max() - hor))
    # the day's light: all of it outside, less and less the further into the cave
    src = S | land | mouth; dist = nd.distance_transform_edt(~src); L = np.where(land | mouth, 1., np.clip(.72 * np.exp(-dist / 420), .28, 1)); L = nd.gaussian_filter(L, 3); L[land] = 1
    Image.fromarray(np.dstack([L * 255, sea * 255., land * 255.]).round().astype('uint8')).save(f'{O}/{r}-out.png'); g = Image.new('RGB', (W, HH), '#ff8800'); z = Image.open(f'{O}/{r}.webp'); g.paste(z, (0, 0), z); g.save(f'{H}/raw/tmp/{r}-view.jpg', quality=93); print('  horizon', hor, 'water to', np.where(sea.any(1))[0].max(), 'sky box', [int(q) for q in (np.where(S.any(0))[0].min(), np.where(S.any(1))[0].min(), np.where(S.any(0))[0].max(), np.where(S.any(1))[0].max())])
if __name__ == '__main__': [one(r) for r in sys.argv[1:]]
