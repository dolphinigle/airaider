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

def topbar(put, icon, sheet): # the game's top bar (D-1103 point 2656): one long paper strip whose lower edge is torn, and its woodcut icons; sheet is the workers' sheet, a picture with its edges cut free
    a = np.asarray(sheet.convert('RGBA')).astype(float); a = a[-150:, 60:-60]; n = 90; w = np.linspace(0, 1, n)[None, :, None]; r = a
    for k in range(1, 3):
        b = a[:, ::-1] if k % 2 else a; r = np.concatenate([r[:, :-n], r[:, -n:] * (1 - w) + b[:, :n] * w, b[:, n:]], 1)
    put('bar', Image.fromarray(r[:, :1960].clip(0, 255).astype('u1')), 92)
    for k, n in dict(spring='Time / Spring', summer='Time / Summer', autumn='Time / Autumn', winter='Time / Winter', raid='Quest and route / Raid', hour='Time / Weeks left', morale='Company numbers / Morale', people='Company numbers / Manpower', terror='Company numbers / Terror', control='Company numbers / Control', held='Company numbers / Captives held', hurt='Company numbers / Injuries', sad='Company numbers / Bad mood', endw='Time / End week', cog='Menus and layers / Settings').items(): icon('b-' + k, n, 96)
