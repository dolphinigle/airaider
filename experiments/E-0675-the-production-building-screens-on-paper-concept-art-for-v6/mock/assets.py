"""Pictures of the working farm screen -> mock/play/art.js (git-ignored). The room: E-0648's accepted tier 1 Farm; icons and tiles: E-0670; unit cards: E-0669's empty cards as E-0670 cut them; the great sheet: the unit page's paper; the workers' sheet, the strip and the woodcut: raw/pics (plates.py, prompts/st-farm.txt). python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
for g in 'vegetables grain flax fruit flowers smokeleaf mandrake'.split(): icon('t-' + g, 'Goods tiles / Farm: ' + g.capitalize(), 330); icon('g-' + g, 'Goods / ' + g.capitalize())
icon('t-empty', 'Embassy, empty and winter tiles / Empty: Farm', 330)
for k, n in dict(fert='Goods / Fertilizer', weed='Goods / Acid', serum='Goods / Growth serum', nature='Skills and attributes / Nature', work='Company numbers / Work', rest='States of things and buildings / At rest', away='What a unit is or does / On a quest', auto='Buttons / Auto', wagons='Parts of the build menu and tabs / Tiles', ups='Parts of the build menu and tabs / Upgrades', step='Buildings / Farm', fine='Upgrades of their own / Fine supplies', lavish='Upgrades of their own / Lavish supplies', gold='Company numbers / Gold', blue='Prizes and items / Blueprint', gem='Company numbers / Prestige').items():
    m = [w for w in W if w.lower() == n.lower()]; icon(k, m[0]) if m else print('no icon', n)
r = Image.open(X('0648') + 'raw/concepts/t/farm.webp').convert('RGB'); put('room', r.resize((1920, 1080), Image.LANCZOS), 92)
for i in range(1, 6): # the rarity card made shorter: 104 rows of its face window taken out, the wash melted over the join
    a = np.asarray(Image.open(f'{IC}raw/paper/k{i}.webp').convert('RGBA')).astype(float); y, n, w = 170, 104, 60; f = np.linspace(0, 1, w)[:, None, None]
    put(f'k{i}', Image.fromarray(np.concatenate([a[:y], a[y:y + w] * (1 - f) + a[y + n:y + n + w] * f, a[y + n + w:]]).astype('u1'), 'RGBA'), 92)
U = json.load(open(X('0642') + 'mock/units.json'))
for u in ('ama', 'garrow', 'ursa'): put('u-' + u, Image.open(f"../../v5/public/img/units/{U[u]['pic']}-face.webp").convert('RGBA').resize((420, 420), Image.LANCZOS), 90)
css = open(X('0669') + 'mock/play/paper-ground.css').read(); g = Image.open(io.BytesIO(base64.b64decode(re.search(r'--ground:url\(data:image/\w+;base64,([^)]+)\)', css)[1]))).convert('RGB'); put('page', g.crop((1150, 0, 1920, 1080)), 92)
im = Image.open('raw/pics/pl-main-2.png').convert('RGB'); a = np.asarray(im).astype(int).max(2); L, _ = nd.label(nd.binary_opening(a > 70, iterations=3)); s = max((x for x in nd.find_objects(L) if x[0].start > 500), key=lambda x: x[1].stop - x[1].start)
c = im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)); m = nd.binary_fill_holes(np.asarray(c).max(2) > 70); m = nd.gaussian_filter(nd.binary_erosion(m, iterations=2).astype(float), .8); c.putalpha(Image.fromarray((m * 255).astype('u1'))); put('sheet', c.resize((round(c.width * 1920 / 1672), round(c.height * 1920 / 1672)), Image.LANCZOS), 93)
if os.path.exists('raw/pics/st-farm.png'): # each strip: cut, one repeat with melted seam (E-0663 strips.py)
    im = Image.open('raw/pics/st-farm.png').convert('RGB'); a = np.asarray(im).astype(int).min(2) < 205; e = np.flatnonzero(np.diff(np.r_[0, (a.mean(0) > .5).astype(int), 0])); R = []
    for x, y in zip(e[::2], e[1::2]):
        if R and x - R[-1][1] < 14: R[-1][1] = y
        else: R.append([x, y])
    R = [x for x in R if x[1] - x[0] > 40]; print('strips', R)
    for i, (x, y) in enumerate(R):
        p = np.asarray(im.crop((x + 1, 0, y - 1, im.height))).astype(float); H = len(p); w = 24
        q, t, l = min((np.abs(p[t:t + w] - p[t + l:t + l + w]).mean(), t, l) for t in range(6, 260, 4) for l in range(240, H - w - t - 6, 2)); z = p[t:t + l + w].copy(); f = np.linspace(0, 1, w)[:, None, None]; z[:w] = p[t + l:t + l + w] * (1 - f) + z[:w] * f; print(i, 'seam', round(float(q), 1), 'repeat', l)
        S = Image.fromarray(z[:l].astype('u1')).resize((112, round(l * 112 / (y - x - 2))), Image.LANCZOS)
        if i == 0: # the carving's ground in the building's tier colour = the rarity's (points 2642, 2643), the wheat stays cream
            v = np.asarray(S).astype(float) @ [.299, .587, .114]; f = np.clip((v - 82) / 150, 0, 1)[..., None]; dk = np.clip(v / 80, .45, 1.08)[..., None]
            for t, c in enumerate([(110, 97, 82), (71, 92, 44), (49, 90, 127), (117, 64, 104), (160, 100, 6), (140, 30, 38)], 1): put(f'strip-t{t}', Image.fromarray(np.clip(np.array(c) * dk * (1 - f) + np.array((250, 236, 192)) * f, 0, 255).astype('u1')), 92)
d = np.asarray(Image.open('raw/pics/wc-farm.png').convert('L').resize((1500, 1000), Image.LANCZOS)).astype(float); rn = np.random.RandomState(4); n = np.stack([nd.gaussian_filter(rn.randn(*d.shape), 70) for _ in range(3)]); n /= n.std((1, 2), keepdims=True); C = np.array([(74, 98, 44), (150, 98, 26), (104, 58, 30)])[n.argmax(0)]
put('cut', Image.fromarray(np.dstack([C, 255 - d]).astype('u1'), 'RGBA'), 86); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
# the grand tier pictures (tiers.py): six a sheet, cut along the emptiest lines, the paper outside each made transparent
TRY = dict(a=1, b=2, c=2)
for k, n in TRY.items():
    if not os.path.exists(f'raw/pics/tu-{k}-{n}.png'): print('no sheet', k); continue
    im = Image.open(f'raw/pics/tu-{k}-{n}.png').convert('RGB'); a = np.asarray(im).astype(int); bg = np.median(np.r_[a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3)], 0); ink = np.abs(a - bg).max(2) > 26; h, w = ink.shape
    cut = lambda v, c: c - 45 + int(np.argmin(nd.uniform_filter1d(v[c - 45:c + 45].astype(float), 5)))
    y1 = cut(ink.mean(1), h // 2)
    for r, (t, b) in enumerate([(0, y1), (y1, h)]):
        v = ink[t:b].mean(0); X3 = [0, cut(v, w // 3), cut(v, w * 2 // 3), w]; print(k, 'row', r, 'ink on the cut lines', [round(float(v[x]), 3) for x in X3[1:3]])
        for i in range(3):
            c = im.crop((X3[i], t, X3[i + 1], b)); m = ink[t:b, X3[i]:X3[i + 1]]; m = np.pad(nd.binary_closing(np.pad(m, 8), iterations=4), 1); L, _ = nd.label(~m); m = (L != L[0, 0])[1:-1, 1:-1][8:-8, 8:-8]; L, _ = nd.label(m); z = np.bincount(L.ravel()); z[0] = 0; m = np.isin(L, np.flatnonzero(z > 900)); ys, xs = np.nonzero(m); bx = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            c.putalpha(Image.fromarray((nd.gaussian_filter(nd.binary_erosion(m).astype(float), .8) * 255).astype('u1'))); put(f'w-{k}{r * 3 + i + 1}', c.crop(bx), 90)
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';\n'); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/'); print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
