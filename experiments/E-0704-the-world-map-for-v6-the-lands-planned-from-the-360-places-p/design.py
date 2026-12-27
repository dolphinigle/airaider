"""The design map (no painting): raw/plan/design.jpg 3840 x 2160 drawn by code from plan.py's plan, and design.json for the page."""
import json, re, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from areas import *
w = json.load(open('raw/plan/world.json')); z = np.load('raw/plan/world.npz'); Z = 6; H, W = z['area'].shape; H2, W2 = H * Z, W * Z; U = 4 * Z; rng = np.random.default_rng(5)
ROOF = dict(royal=(74, 104, 168), nightcity=(74, 58, 84), plague=(120, 120, 112), jarltown=(104, 128, 74), gilded=(214, 160, 40), hell=(170, 44, 36), canal=(150, 84, 62), bazaarcity=(222, 120, 60), masters=(158, 104, 168), slimetown=(96, 140, 60), siege=(196, 84, 40), imperial=(60, 110, 104), treecity=(120, 150, 90), harbourcity=(80, 150, 170))
COL = dict(plains='#e6df98', wasteland='#9c8f7d', forest='#5d9a56', jungle='#1f6a49', riverlands='#a5d47e', savanna='#d8b84e', hills='#bf9f6c', mountains='#a8a5a6', waterside='#f0e2b8', marsh='#7d8a52', taiga='#6b9891', tundra='#f4f7f8', desert='#f0b066', volcanic='#7c372f')
BN = dict(plains='Plains', wasteland='Wasteland', forest='Forest', jungle='Jungle', riverlands='Riverlands', savanna='Savanna', hills='Hills', mountains='Mountains', waterside='Coast', marsh='Marsh', taiga='Snowy pine forest', tundra='Snow and ice', desert='Desert', volcanic='Volcanic')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); fs = open('../../v5/src/engine/data/factions.ts').read(); KK = list(KING); fac = lambda k, r: re.search(r, fs[fs.index(f"id: '{k}'"):])[1]
KC = {k: fac(k, r"main: '(#\w+)") for k in KK} | dict(tribes='#8a5a2c', jarldom='#3d6c93', kingdom='#24408a', throne='#1d1d1d', horde='#5b1512')
# natural edges: the plan is read through a small wobble, so no line is straight
def wob(s, a, seed): g = nd.zoom(nd.gaussian_filter(np.random.default_rng(seed).standard_normal((H2 // 8 + 2, W2 // 8 + 2)), s), 8, order=1)[:H2, :W2]; return g / g.std() * a
yy, xx = np.mgrid[0:H2, 0:W2]; dx, dy = wob(2.2, 3.4, 1) + wob(.9, 1.6, 2), wob(2.2, 3.4, 3) + wob(.9, 1.6, 4)
sx, sy = np.clip(((xx + dx) / Z), 0, W - 1).astype(int), np.clip(((yy + dy) / Z), 0, H - 1).astype(int)
area = z['area'][sy, sx]; lakes = z['lakes'][sy, sx]; own = np.where(area >= 0, np.array([KK.index(l['owner']) for l in LANDS])[area], -1); land = area >= 0
im = np.zeros((H2, W2, 3), 'uint8'); im[:] = rgb('#3f7196')
sd = nd.distance_transform_edt(~land & ~lakes); im[(sd > 0) & (sd < 60)] = rgb('#5585a6'); im[(sd > 0) & (sd < 26)] = rgb('#74a0ba')
for i, l in enumerate(LANDS): im[area == i] = rgb('#c4694a' if l['key'] == 'canyon' else '#dccfae' if l['key'] in CITY else COL[l['biome']])
im[lakes] = rgb('#5e9cc4')
def rim(a): m = np.zeros((H2, W2), bool); m[:, 1:] |= a[:, 1:] != a[:, :-1]; m[1:] |= a[1:] != a[:-1]; return m
im = Image.fromarray(im); d = ImageDraw.Draw(im); ink = (52, 38, 28)
spots = [(w['spots'][str(i)][0] * U, w['spots'][str(i)][1] * U) for i in range(360)]; RA = np.array([R[i] if i in FL.MARK else -.3 for i in range(360)]) * U
def glyph(b, x, y, r):
    c = lambda f: tuple(int(v * f) for v in rgb(COL[b])); s = r
    if b in ('forest', 'jungle', 'taiga'):
        if b == 'taiga': d.polygon([(x, y - 2 * s), (x - s, y + s), (x + s, y + s)], fill=c(.72)); d.polygon([(x, y - 2 * s), (x - .4 * s, y - .6 * s), (x + .4 * s, y - .6 * s)], fill=(245, 248, 248))
        else: d.ellipse([x - s, y - 1.3 * s, x + s, y + .7 * s], fill=c(.78 if b == 'forest' else .7)); d.line([(x, y + .6 * s), (x, y + 1.3 * s)], fill=ink, width=2)
    elif b in ('mountains', 'ridge'): col = (150, 146, 148) if b == 'ridge' else c(.84); s *= 1.5; d.polygon([(x, y - 1.7 * s), (x - 1.3 * s, y + s), (x + 1.3 * s, y + s)], fill=col, outline=(90, 84, 84)); d.polygon([(x, y - 1.7 * s), (x - .45 * s, y - .75 * s), (x + .45 * s, y - .75 * s)], fill=(250, 250, 250))
    elif b == 'hills': d.arc([x - 1.6 * s, y - s, x + 1.6 * s, y + 1.6 * s], 190, 350, fill=c(.7), width=4)
    elif b == 'desert': d.arc([x - 1.5 * s, y - .4 * s, x + .5 * s, y + s], 180, 330, fill=c(.8), width=4); d.arc([x, y - .2 * s, x + 2 * s, y + 1.2 * s], 190, 320, fill=c(.8), width=4)
    elif b == 'volcanic': d.polygon([(x - .5 * s, y - 1.2 * s), (x - 1.4 * s, y + s), (x + 1.4 * s, y + s), (x + .5 * s, y - 1.2 * s)], fill=c(.72)); d.line([(x, y - 1.2 * s), (x - .2 * s, y), (x + .3 * s, y + s)], fill=(240, 110, 50), width=4)
    elif b == 'marsh': [d.line([(x + q * s * .6, y + s * .6), (x + q * s, y - s * .8)], fill=c(.66), width=3) for q in (-1, 0, 1)]
    elif b in ('plains', 'savanna', 'wasteland'): [d.line([(x + q * s * .5, y + s * .4), (x + q * s * .8, y - s * .4)], fill=c(.78), width=3) for q in (-1, 0, 1)]
    elif b == 'riverlands': d.arc([x - s, y - .3 * s, x, y + .5 * s], 180, 360, fill=(84, 146, 190), width=3); d.arc([x, y - .3 * s, x + s, y + .5 * s], 0, 180, fill=(84, 146, 190), width=3)
    elif b == 'tundra': d.line([(x - s, y), (x + s, y)], fill=(190, 205, 214), width=4)
def roofs(x, y):
    for a, b in sorted([(rng.uniform(-34, 34), rng.uniform(-22, 22)) for _ in range(13)], key=lambda q: q[1]): X, Y = x + a, y + b; d.rectangle([X - 8, Y - 3, X + 8, Y + 9], fill=(214, 200, 170), outline=(70, 52, 40)); d.polygon([(X - 11, Y - 3), (X, Y - 14), (X + 11, Y - 3)], fill=(110, 66, 58), outline=(60, 40, 34))
TOWNS = [i for l in LANDS if l['key'] == 'farms' for i in l['places'] if i not in FL.MARK]
STEP = dict(forest=44, jungle=40, taiga=46, mountains=74, hills=80, desert=84, volcanic=92, marsh=60, plains=66, wasteland=66, savanna=56, riverlands=66, tundra=66, waterside=9e9); G = []
A = np.array(spots)
for y in range(30, H2 - 20, 20):
    for x in range(30, W2 - 20, 20): G.append((x + rng.uniform(-9, 9), y + rng.uniform(-9, 9)))
rng.shuffle(G); put = {}
warp = lambda p: [(x * U - dx[min(int(y * U), H2 - 1), min(int(x * U), W2 - 1)], y * U - dy[min(int(y * U), H2 - 1), min(int(x * U), W2 - 1)]) for x, y in p]
rv = Image.new('L', (W2, H2)); q0 = ImageDraw.Draw(rv)
for r in w['rivers'] + w['streams']: q0.line(warp(r), fill=1, width=44)
rv = np.array(rv) > 0
inner = nd.distance_transform_edt(~(rim(own) | rim(area) | rim(lakes)))
for x, y in G:
    i = area[int(y), int(x)]
    if i < 0 or inner[int(y), int(x)] < 20 or LANDS[i]['key'] in CITY: continue
    b = LANDS[i]['biome']; s = STEP[b]; c = (int(x // 100), int(y // 100)); near = [q for a in (-1, 0, 1) for e in (-1, 0, 1) for q in put.get((c[0] + a, c[1] + e), [])]
    if s > 999 or any(np.hypot(x - q[0], y - q[1]) < s for q in near) or (np.hypot(A[:, 0] - x, A[:, 1] - y) - RA).min() < 9 or any(np.hypot(x - spots[i][0], y - spots[i][1]) < 52 for i in TOWNS) or lakes[int(y), int(x)] or rv[int(y), int(x)]: continue
    put.setdefault(c, []).append((x, y, b))
for x, y, b in sorted(sum(put.values(), []), key=lambda q: q[1]): glyph(b, x, y, 11)
for i in TOWNS: roofs(*spots[i])
for i, l in enumerate(LANDS):                                     # a great city: roofs close together, a wall round it
    if l['key'] not in CITY: continue
    ys, xs = np.nonzero(area[::4, ::4] == i); y0, y1, x0, x1 = ys.min() * 4, ys.max() * 4, xs.min() * 4, xs.max() * 4; k = 0
    for Y in range(y0 + 14, y1 - 6, 22):
        for X in range(x0 + 12 + 13 * (k % 2), x1 - 8, 27):
            u, v = X + rng.uniform(-3, 3), Y + rng.uniform(-3, 3)
            if area[int(Y), int(X)] != i or inner[int(Y), int(X)] < 13: continue
            f = rng.uniform(.82, 1.14); c = tuple(int(min(255, q * f)) for q in ROOF[l['key']]); h = rng.uniform(9, 17); d.rectangle([u - 9, v - 2, u + 9, v + 9], fill=(238, 226, 198), outline=(70, 52, 40)); d.polygon([(u - 12, v - 2), (u, v - h), (u + 12, v - 2)], fill=c, outline=(50, 36, 30))
        k += 1
a = np.array(im); lb = nd.binary_dilation(rim(area) & land, iterations=1); dash = ((xx + yy) // 14) % 2 == 0; a[lb & dash] = (92, 72, 54)
cm = np.isin(area, [i for i, l in enumerate(LANDS) if l['key'] in CITY]); a[nd.binary_dilation(rim(cm), iterations=4)] = (84, 62, 48)
coast = nd.binary_dilation(rim(land | lakes) | rim(lakes), iterations=2); a[coast] = ink
kb = rim(own) & nd.binary_erosion(land, iterations=3); dist = nd.distance_transform_edt(~kb); dc = nd.distance_transform_edt(land | lakes)
for j, k in enumerate(KK): m = (own == j) & ((dist < 52) | (dc < 26)); t = .88; a[m] = (a[m] * (1 - t) + np.array(rgb(KC[k])) * t).astype('uint8')
a[(dist < 5) & land] = (255, 248, 226); im = Image.fromarray(a); d = ImageDraw.Draw(im)
warp = lambda p: [(x * U - dx[min(int(y * U), H2 - 1), min(int(x * U), W2 - 1)], y * U - dy[min(int(y * U), H2 - 1), min(int(x * U), W2 - 1)]) for x, y in p]
for r in w['rivers']: q = warp(r); d.line(q, fill=(36, 84, 128), width=20, joint='curve'); d.line(q, fill=(98, 164, 208), width=13, joint='curve')
for r in w['streams']:                                             # a spring, then wider and wider (they run from the source to the water)
    q = warp(r); n = len(q); x, y = q[0]; d.ellipse([x - 24, y - 13, x + 24, y + 13], fill=(94, 156, 196), outline=(36, 84, 128), width=4)
    for col, k in (((36, 84, 128), 6), ((98, 164, 208), 0)):
        for i in range(n - 1): t = min(1, i / max(6, n * .6)); v = int(2 + 8 * t + k); d.line(q[i:i + 2], fill=col, width=v); d.ellipse([q[i][0] - v / 2, q[i][1] - v / 2, q[i][0] + v / 2, q[i][1] + v / 2], fill=col)
for r in w['ridges']:
    q = warp(r); last = None
    for x, y in q:
        if last is None or np.hypot(x - last[0], y - last[1]) > 46: glyph('ridge', x, y + 8, 17); last = (x, y)
top = Image.new('RGBA', im.size); d = ImageDraw.Draw(top)          # every place at the size it will be drawn
for (x, y), r, i in zip(A, RA, range(360)):
    if i < 360 and i not in FL.MARK: continue
    d.ellipse([x - r, y - r, x + r, y + r], fill=(200, 48, 42, 240) if i in SEAT.values() else (255, 226, 140, 232), outline=(255, 246, 220, 255) if i in SEAT.values() else (52, 38, 28, 255), width=7 if i in SEAT.values() else 4)
im = Image.alpha_composite(im.convert('RGBA'), top).convert('RGB')
im.save('raw/plan/design.jpg', quality=88)
P = [dict(n=w['names'][str(i)], d=w['concept'][str(i)], x=round(w['spots'][str(i)][0], 2), y=round(w['spots'][str(i)][1], 2), m=int(i in FL.MARK), r=R[i], a=LOOK[i], s=SEEN[i], q=int(i in SEAT.values())) for i in range(360)]; pl = {p: i for i, l in enumerate(LANDS) for p in l['places']}
for p in range(360): P[p]['l'] = pl.get(p, -1); P[p]['k'] = LANDS[pl[p]]['owner'] if p in pl else SEA_OWNER.get(p)
ls = []
for i, l in enumerate(LANDS): dd = nd.distance_transform_edt(np.pad((z['area'] == i) & ~((l['key'] == 'isles') & (np.mgrid[0:H, 0:W][0] > 77 * 4)), 1))[1:-1, 1:-1]; y, x = np.unravel_index(dd.argmax(), dd.shape); yb = np.nonzero(z['area'] == i)[0]; al = sorted([(-dd[b, a] - 2 * (a == x and b == y), round(a / 4, 1), round(b / 4, 1)) for b in range(2, H, 5) for a in range(2, W, 8) if dd[b, a] > 2])[:220]; ls.append(dict(al=[q[1:] for q in al], by=round(yb.max() / 4 + .4, 1), ty=round(yb.min() / 4 - 1.4, 1), n=NAME[l['key']], b='Great city' if l['key'] in CITY else BN[l['biome']], t0=int(l['key'] in CITY), c='#%02x%02x%02x' % ROOF[l['key']] if l['key'] in CITY else '#c4694a' if l['key'] == 'canyon' else COL[l['biome']], k=l['owner'], x=x / 4, y=y / 4, w=len(l['places']), t=l['words'], s=FL.LAND[l['key']]))
ks = {}
for j, k in enumerate(KK):
    y, x = np.nonzero(np.isin(z['area'], [i for i, l in enumerate(LANDS) if l['owner'] == k])); xs = [P[p]['x'] for p in range(360) if P[p]['k'] == k]; ys = [P[p]['y'] for p in range(360) if P[p]['k'] == k]; h = w['homes'][k]; sl = next((q for q, l in zip(ls, LANDS) if SEAT[k] in l['places']), None)
    ks[k] = dict(ty=sl['ty'] if sl['t0'] else round(h['at'][1] - h['at'][2] - 1.4, 1), n=fac(k, r"name: '([^']+)"), c=KC[k], x=h['at'][0], y=h['at'][1], r=h['at'][2], t=HOMES[k][4].split(': ')[-1], b=[round(float(v), 1) for v in (min(x.min() / 4, *xs) - 1.5, min(y.min() / 4, *ys) - 1.5, max(x.max() / 4, *xs) + 1.5, max(y.max() / 4, *ys) + 1.5)], w=sum(p['k'] == k for p in P))
json.dump(dict(img='design.jpg', places=P, lands=ls, kings=ks, biomes=[[BN[b], COL[b]] for b in COL]), open('raw/plan/design.json', 'w')); print({k: (v['w'], [round(v['b'][2] - v['b'][0]), round(v['b'][3] - v['b'][1])]) for k, v in ks.items()})
