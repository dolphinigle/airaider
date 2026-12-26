"""Pieces of the paper frame shared by the buildings' screens (E-0675, E-0673): the shorter rarity cards, the carved strip in the six tiers' colours, the woodcut behind the sheet, the tier islands. put(key, picture, quality) stores a picture; f is a file"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
def cards(put, D):
    for i in range(1, 6): # the rarity card made shorter: 104 rows of its face window taken out, the wash melted over the join
        a = np.asarray(Image.open(f'{D}k{i}.webp').convert('RGBA')).astype(float); y, n, w = 170, 104, 60; f = np.linspace(0, 1, w)[:, None, None]
        put(f'k{i}', Image.fromarray(np.concatenate([a[:y], a[y:y + w] * (1 - f) + a[y + n:y + n + w] * f, a[y + n + w:]]).astype('u1'), 'RGBA'), 92)
def strips(put, f, own=0): # each strip: cut, one repeat with melted seam (E-0663 strips.py)
    im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int).min(2) < 205; e = np.flatnonzero(np.diff(np.r_[0, (a.mean(0) > .5).astype(int), 0])); R = []
    for x, y in zip(e[::2], e[1::2]):
        if R and x - R[-1][1] < 14: R[-1][1] = y
        else: R.append([x, y])
    R = [x for x in R if x[1] - x[0] > 40]; print('strips', R)
    for i, (x, y) in enumerate(R):
        p = np.asarray(im.crop((x + 1, 0, y - 1, im.height))).astype(float); H = len(p); w = 24
        q, t, l = min((np.abs(p[t:t + w] - p[t + l:t + l + w]).mean(), t, l) for t in range(6, 260, 4) for l in range(240, H - w - t - 6, 2)); z = p[t:t + l + w].copy(); f = np.linspace(0, 1, w)[:, None, None]; z[:w] = p[t + l:t + l + w] * (1 - f) + z[:w] * f; print(i, 'seam', round(float(q), 1), 'repeat', l)
        if i != own: continue
        S = Image.fromarray(z[:l].astype('u1')).resize((112, round(l * 112 / (y - x - 2))), Image.LANCZOS)
        if 1: # the carving's ground in the building's tier colour = the rarity's (points 2642, 2643), the wheat stays cream
            v = np.asarray(S).astype(float) @ [.299, .587, .114]; f = np.clip((v - 82) / 150, 0, 1)[..., None]; dk = np.clip(v / 80, .45, 1.08)[..., None]
            for t, c in enumerate([(110, 97, 82), (71, 92, 44), (49, 90, 127), (117, 64, 104), (160, 100, 6), (140, 30, 38)], 1): put(f'strip-t{t}', Image.fromarray(np.clip(np.array(c) * dk * (1 - f) + np.array((250, 236, 192)) * f, 0, 255).astype('u1')), 92)
def woodcut(put, f, inks=((74, 98, 44), (150, 98, 26), (104, 58, 30))):
    d = np.asarray(Image.open(f).convert('L').resize((1500, 1000), Image.LANCZOS)).astype(float); rn = np.random.RandomState(4); n = np.stack([nd.gaussian_filter(rn.randn(*d.shape), 70) for _ in range(3)]); n /= n.std((1, 2), keepdims=True); C = np.array(inks)[n.argmax(0)]
    put('cut', Image.fromarray(np.dstack([C, 255 - d]).astype('u1'), 'RGBA'), 86)
# the grand tier pictures (tiers.py): six a sheet, cut along the emptiest lines, the paper outside each made transparent
def tiers(put, f, key):
    im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int); bg = np.median(np.r_[a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)], 0); ink = np.abs(a - bg).max(2) > 26; h, w = ink.shape
    cut = lambda v, c: c - 45 + int(np.argmin(nd.uniform_filter1d(v[c - 45:c + 45].astype(float), 5)))
    y1 = cut(ink.mean(1), h // 2)
    for r, (t, b) in enumerate([(0, y1), (y1, h)]):
        v = ink[t:b].mean(0); X3 = [0, cut(v, w // 3), cut(v, w * 2 // 3), w]; print(key, 'row', r, 'ink on the cut lines', [round(float(v[x]), 3) for x in X3[1:3]])
        for i in range(3):
            c = im.crop((X3[i], t, X3[i + 1], b)); m = ink[t:b, X3[i]:X3[i + 1]]; m = np.pad(nd.binary_closing(np.pad(m, 8), iterations=4), 1); L, _ = nd.label(~m); m = (L != L[0, 0])[1:-1, 1:-1][8:-8, 8:-8]; L, _ = nd.label(m); z = np.bincount(L.ravel()); z[0] = 0; m = np.isin(L, np.flatnonzero(z > 900)); ys, xs = np.nonzero(m); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            c.putalpha(Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m).astype(float), .8) * 255).astype('u1'))); put(f'{key}{r * 3 + i + 1}', c.crop(bx), 90)

def topbar(put, icon, f, H=72): # the game's top bar (D-1103 point 2656), three to choose from: a paper with printed lines, b dark wood block, c paper between two carved bands. f has the three drawn one above another; the ends stay as drawn, the plain middle is laid on in mirrored pieces up to 1,920
    im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int); L, _ = nd.label(nd.binary_closing((255 - a.min(2)) > 12, iterations=4)); B = sorted((s for s in nd.find_objects(L) if s[1].stop - s[1].start > 900), key=lambda s: s[0].start)
    for k, s in zip('abc', B):
        c = im.crop((s[1].start + 3, s[0].start + 3, s[1].stop - 3, s[0].stop - 3)); c = c.resize((round(c.width * H / c.height), H), Image.LANCZOS); a = np.asarray(c).astype(float); e = 260; m = a[:, e:-e]; n = 24; w = np.linspace(0, 1, n)[None, :, None]; r = a[:, :e + n]
        def add(r, b): return np.concatenate([r[:, :-n], r[:, -n:] * (1 - w) + b[:, :n] * w, b[:, n:]], 1)
        r = a[:, :c.width - e]; j = 1
        while r.shape[1] < 1920 - e: r = add(r, m[:, ::-1] if j % 2 else m); j += 1
        r = add(r[:, :1920 - e], a[:, -e - n:]); put('bar-' + k, Image.fromarray(r[:, :1920].clip(0, 255).astype('u1')), 94)
    for k, n in dict(spring='Time / Spring', summer='Time / Summer', autumn='Time / Autumn', winter='Time / Winter', raid='Quest and route / Raid', hour='Time / Weeks left', gold='Company numbers / Gold', gem='Company numbers / Prestige', morale='Company numbers / Morale', people='Company numbers / Manpower', terror='Company numbers / Terror', control='Company numbers / Control', held='Company numbers / Captives held', hurt='Company numbers / Injuries', sad='Company numbers / Bad mood', endw='Time / End week', cog='Menus and layers / Settings').items(): icon('b-' + k, n, 96); icon('c-' + k, n, 96, '-r')

def clean(put, ground, k, w, h, x=0, y=0): # a sheet cut straight from the great paper: its edge a hair uneven, a thin darker rim, no torn fibres
    c = ground.crop((x, y, x + w, y + h)).convert('RGB'); a = np.asarray(c).astype(float); yy, xx = np.mgrid[:h, :w]; d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)); a *= (1 - .16 * np.exp(-d / 5.))[..., None]; put(k, Image.fromarray(a.clip(0, 255).astype('u1')), 92)

def keyed(c, white=243): # the white ground round a drawn thing made see-through, from the picture's edges inward
    b = np.asarray(c.convert('RGB')).astype(int); L, _ = nd.label(b.min(2) > white); e = set(np.unique(np.concatenate([L[0], L[-1], L[:, 0], L[:, -1]]))) - {0}; al = nd.gaussian_filter(nd.binary_erosion(~np.isin(L, list(e)), iterations=1, border_value=1).astype(float), .7); c = c.convert('RGBA'); c.putalpha(Image.fromarray((al * 255).astype('u1'))); return c

def pennants(put, closed, opened, ids, H=716, dyes={}): # the Embassy's column (D-1103 point 2666): put 'pen' and 'pen-<id>'; returns for each the seal's and the tag's box and the line's top and bottom at H px high
    im = Image.open(closed).convert('RGB'); a = np.asarray(im).astype(int); cr = nd.binary_opening((a[..., 0] > 225) & (a[..., 1] > 195) & (a[..., 2] > 140) & (a.min(2) < 236), iterations=2); L, _ = nd.label(cr); x = np.where((a.min(2) < 241).any(0))[0]; x0, x1 = max(x[0] - 2, 0), x[-1] + 3; z = H / im.height
    B = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for i, s in enumerate(nd.find_objects(L)) if (L[s] == i + 1).sum() > 900 and s[1].start > (x0 + x1) / 2]; assert len(B) == 18, len(B); A = a.astype(float); Y = [0] + [round((B[2 * i + 1][3] + B[2 * i + 2][1]) / 2) for i in range(8)] + [im.height]; [dye(A, Y[i], Y[i + 1], *dyes[k], keep=B[2 * i:2 * i + 2]) for i, k in enumerate(ids) if k in dyes]; im = Image.fromarray(A.clip(0, 255).astype('u1')); B = [[round((v - (0 if j % 2 else x0)) * z, 1) for j, v in enumerate(b)] for b in B]
    c = keyed(im.crop((x0, 0, x1, im.height))); put('pen', c.resize((round(c.width * z * 2), H * 2), Image.LANCZOS), 93)
    o = Image.open(opened).convert('RGB'); a = np.asarray(o).astype(int); L, _ = nd.label(nd.binary_opening((255 - a.min(2)) > 14, iterations=2)); S = sorted((s for s in nd.find_objects(L) if s[1].stop - s[1].start > 700), key=lambda s: s[0].start); assert len(S) == 9, len(S); A = a.astype(float); [dye(A, s[0].start, s[0].stop, *dyes[k]) for k, s in zip(ids, S) if k in dyes]; o = Image.fromarray(A.clip(0, 255).astype('u1'))
    for k, s in zip(ids, S): c = keyed(o.crop((max(s[1].start - 3, 0), max(s[0].start - 2, 0), s[1].stop + 3, s[0].stop + 2))); put('pen-' + k, c.resize((984, 168), Image.LANCZOS), 92)
    seal, tag = B[::2], B[1::2]; cut = [0] + [round((tag[i][3] + seal[i + 1][1]) / 2) for i in range(8)] + [H]; return dict(w=round((x1 - x0) * z), h=H, seal=seal, tag=tag, y=cut)

def dye(a, y0, y1, cloth, mark, keep=()): # a pennant's cloth and mark in other colours: a the picture (float), its rows, boxes not to touch; folds and carved lines stay, wood and edges too
    r = a[y0:y1]; Lm = r @ np.array([.3, .59, .11]); H, W = Lm.shape; bg = nd.binary_opening(r.min(2) > 238, iterations=2); far = nd.distance_transform_edt(~bg) if bg.any() else np.full(Lm.shape, 99.); x = np.where((~bg).mean(0) > .5)[0]; mid = r[H // 2 - 12:H // 2 + 12, int(x[0] + (x[-1] - x[0]) * .3):int(x[0] + (x[-1] - x[0]) * .95)].reshape(-1, 3); low = mid[(mid @ np.array([.3, .59, .11])) < 130]; base = float(np.median(low @ np.array([.3, .59, .11])))
    up = np.clip((Lm - base * 1.12) / (222 - base * 1.12), 0, 1)[..., None]; dn = np.clip(Lm / base, 0, 1.12)[..., None]; new = np.array(cloth) * dn * (1 - up) + np.array(mark) * up
    wood = nd.gaussian_filter(nd.binary_opening((r[..., 0] - r[..., 1] > 14) & (Lm < 150), iterations=1).astype(float), 1.) ; w = np.clip(1 - wood * 1.6, 0, 1) * np.clip((far - 1.5) / 2, 0, 1)
    for x0, b0, x1, b1 in keep: yy, xx = np.mgrid[y0:y1, :W]; w = w * ~((xx > x0 - 7) & (xx < x1 + 7) & (yy > b0 - 7) & (yy < b1 + 7))
    a[y0:y1] = r * (1 - w[..., None]) + new * w[..., None]
