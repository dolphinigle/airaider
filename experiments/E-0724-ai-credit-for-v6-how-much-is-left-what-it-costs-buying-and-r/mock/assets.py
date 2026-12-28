"""AI credit's mock: its pictures -> raw/page/i/ from accepted pieces, then raw/out/ (index.html + files). python3 mock/assets.py [code]"""
import glob, io, base64, json, os, re, shutil, sys, numpy as np; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/out/'; I = O + 'i/'; os.makedirs(I, exist_ok=True); C = '../../docs/img/concept-art/'; D = X('0703')
if 'code' not in sys.argv:
    for f in ['ground', 'gold', 'merc', 'f-liss', 'settings'] + [f'st-magpies-{n}' for n in (3, 5, 6)]: shutil.copy(f'{D}raw/page/i/{f}.webp', I)
    shutil.copy(D + 'raw/page/mw.woff2', O)
    W = json.load(open(X('0670') + 'where.json'))
    for k, n in dict(gem='Company numbers / AI credit', quest='Menus and layers / Quests', talk='Menus and layers / Talk', paper='Menus and layers / Paper', name='Buttons / Edit', look='Buttons / New picture', paint='Buttons / AI painting', report='Menus and layers / Report').items():
        im = Image.open(f'{X("0670")}raw/cut/{W[n]}.webp').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); im.thumbnail((288, 288), Image.LANCZOS); im.save(f'{I}{k}.webp', quality=90)
    # the ordinary week's top bar with room for one more thing left of the settings: the same things, closer together
    bar = np.asarray(Image.open(C + 'screens/top-bar.jpg').convert('RGB'))[:48]; r = bar[5:43].astype(int); ink = (np.abs(r - np.median(r, axis=(0, 1))).sum(2) > 90).sum(0) > 0; seg, s, gap = [], None, 0
    for x in range(1920):
        if ink[x]: s = x if s is None else s; e = x; gap = 0
        elif s is not None:
            gap += 1
            if gap >= 25: seg.append((s, e)); s = None
    if s is not None: seg.append((s, e))
    print(len(seg), 'things in the bar', seg); body, last = seg[:-1], seg[-1]; NEED = 176; g0 = [b[0] - a[1] for a, b in zip(body, body[1:])]; k = 1 - NEED / sum(g0)
    t = bar[:, 526:560]; pap = np.concatenate([np.concatenate([t, t[:, ::-1]], 1)] * 30, 1)[:, :1920].astype(float); x = body[0][0]; m = 7
    def lay(a, b, x):
        w = np.minimum(1, np.minimum(np.arange(b - a + 1 + 2 * m), np.arange(b - a + 1 + 2 * m)[::-1]) / m)[None, :, None]; w = w * 1.; pap[:, x - m:x + b - a + 1 + m] = pap[:, x - m:x + b - a + 1 + m] * (1 - w) + bar[:, a - m:b + 1 + m] * w
    for i, (a, b) in enumerate(body): lay(a, b, int(x)); x += b - a + (g0[i] * k if i < len(g0) else 0)
    lay(last[0], min(last[1], 1912), last[0]); print('free from', int(x), 'to', last[0]); Image.fromarray(pap.clip(0, 255).astype('uint8')).save(I + 'bar.webp', quality=94)
    Image.open(C + 'screens/fort-1-busy.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(I + 'bg.webp', quality=84)
css = open(D + 'mock/play/style.css').read(); open(O + 'style.css', 'w').write(css + open('mock/play/credit.css').read())
for f in ('index.html', 'game.js'): shutil.copy('mock/play/' + f, O + f)
print({f: os.path.getsize(I + f) >> 10 for f in os.listdir(I)})
