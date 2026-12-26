"""Pictures of the working farm screen -> mock/play/art.js (git-ignored). The room: E-0648's accepted tier 1 Farm; icons and tiles: E-0670; unit cards: E-0669's empty cards as E-0670 cut them; the great sheet: the unit page's paper; the workers' sheet, the strip and the woodcut: raw/pics (plates.py, prompts/st-farm.txt). python3 mock/assets.py"""
import base64, glob, io, json, os, re, shutil, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; IC = X('0670'); W = json.load(open(IC + 'where.json')); ART = {}
def put(k, im, q=88): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=88, method=4); ART[k] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def icon(k, name, z=144, rim=''): put(k, Image.open(f'{IC}raw/cut/{W[name]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS))
for g in 'vegetables grain flax fruit flowers smokeleaf mandrake'.split(): icon('t-' + g, 'Goods tiles / Farm: ' + g.capitalize(), 330); icon('g-' + g, 'Goods / ' + g.capitalize())
icon('t-empty', 'Embassy, empty and winter tiles / Empty: Farm', 330)
for k, n in dict(fert='Goods / Fertilizer', weed='Goods / Acid', serum='Goods / Growth serum', nature='Skills and attributes / Nature', work='Company numbers / Work', rest='States of things and buildings / At rest', away='What a unit is or does / On a quest', auto='Buttons / Auto', wagons='Parts of the build menu and tabs / Tiles', ups='Parts of the build menu and tabs / Upgrades', step='Buildings / Farm', fine='Upgrades of their own / Fine supplies', lavish='Upgrades of their own / Lavish supplies', gold='Company numbers / Gold', gem='Company numbers / Prestige').items():
    m = [w for w in W if w.lower() == n.lower()]; icon(k, m[0]) if m else print('no icon', n)
r = Image.open(X('0648') + 'raw/concepts/t/farm.webp').convert('RGB'); put('room', r.resize((1920, 1080), Image.LANCZOS), 92)
for i in range(1, 6): put(f'k{i}', Image.open(f'{IC}raw/paper/k{i}.webp').convert('RGBA'), 92)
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
        put(f'strip{i}', Image.fromarray(z[:l].astype('u1')).resize((112, round(l * 112 / (y - x - 2))), Image.LANCZOS), 92)
d = np.asarray(Image.open('raw/pics/wc-farm.png').convert('L').resize((1500, 1000), Image.LANCZOS)).astype(float); rn = np.random.RandomState(4); n = np.stack([nd.gaussian_filter(rn.randn(*d.shape), 70) for _ in range(3)]); n /= n.std((1, 2), keepdims=True); C = np.array([(74, 98, 44), (150, 98, 26), (104, 58, 30)])[n.argmax(0)]
put('cut', Image.fromarray(np.dstack([C, 255 - d]).astype('u1'), 'RGBA'), 86); put('land', Image.open(IC + 'raw/paper/w-strip.webp').convert('RGBA'), 84)
open('mock/play/art.js', 'w').write('window.ART=' + json.dumps(ART) + ';\n'); shutil.copy(X('0667') + 'mock/play/spectral.woff2', 'mock/play/'); print(len(ART), 'pictures', os.path.getsize('mock/play/art.js') // 1024, 'KB')
