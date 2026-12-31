#!/usr/bin/env python3
"""The paper on retirement and return day -> raw/play/. nice python3 mock/build.py [code]. Nothing is drawn: the accepted paper (E-0764 g-3, g-1) with its middle emptied by its own bare paper; homes E-0779, E-0553; people the game's sprites; faces and icons E-0776's."""
import base64, glob, io, json, os, re, shutil, sys
import numpy as np
from PIL import Image, ImageFilter
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); X = lambda n: glob.glob(f'../E-{n}-*')[0] + '/'; O = 'raw/play/'
shutil.copy('mock/index.html', O + 'index.html')
for k, f in dict(retire='retire-j', letter='letter', memories='memories', **{'return': 'return-j'}).items():
    if os.path.exists(f'raw/pics/{f}.png'): Image.open(f'raw/pics/{f}.png').convert('RGB').save(O + f'painted-{k}.webp', quality=92)
if 'code' in sys.argv: sys.exit()
for f in ('mw.woff2', 'mwi.woff2'): shutil.copy(X('0777') + 'raw/play/' + f, O + f)
def paper(src, L, T, R, B):
    g = Image.open(X('0764') + f'raw/pics/{src}.png').convert('RGB'); a = np.asarray(g, float); gr = np.asarray(g.convert('L').filter(ImageFilter.GaussianBlur(1)), float)
    for h, w in ((110, 200), (90, 160), (60, 120), (44, 90)):
        s, y, x = min((gr[y:y+h, x:x+w].std() + (99 if gr[y:y+h, x:x+w].mean() < 200 else 0), y, x) for y in range(220, 930 - h, 6) for x in range(300, 1650 - w, 10))
        if s < 4: break
    print(src, 'bare paper', x, y, w, h, round(s, 1)); p = a[y:y+h, x:x+w]; p = np.concatenate([p, p[:, ::-1]], 1); p = np.concatenate([p, p[::-1]], 0)
    g.paste(Image.fromarray(np.tile(p, ((B-T)//p.shape[0]+1, (R-L)//p.shape[1]+1, 1))[:B-T, :R-L].astype('uint8')), (L, T)); return g
paper('g-3', 304, 212, 1296, 939).save(O + 'paper.webp', quality=93)
# beside a MUST: the accepted raid story (E-0726, paper 6, left) in the left half, its paper toned to this one, its edges faded in
e = paper('g-1', 805, 212, 1296, 939); L = paper('g-1', 304, 212, 796, 939); e.paste(L.crop((304, 212, 796, 939)), (304, 212)); c = Image.open(X('0726') + 'raw/pics/ink-c-two.png').convert('RGB').crop((428, 271, 826, 931)); c = c.resize((round(398 * 1.095), round(660 * 1.095)), Image.LANCZOS)
at = (550 - c.width // 2, 214); under = np.asarray(e, float)[at[1]:at[1]+c.height, at[0]:at[0]+c.width]; f = np.asarray(c, float); lum = f.mean(2); f = np.clip(f * (np.median(under.reshape(-1, 3), 0) / np.median(f[:60][lum[:60] > 180], 0)), 0, 255)
yy, xx = np.mgrid[:c.height, :c.width]; m = np.clip(np.minimum.reduce([xx, yy, c.width - 1 - xx, c.height - 1 - yy]) / 5, 0, 1)[..., None]; e.paste(Image.fromarray((f * m + under * (1 - m)).astype('uint8')), at); e.save(O + 'paper-must.webp', quality=93)
# the pointing hand of TO THE HOLD: its light ink, in the black block at the right column's foot
from scipy import ndimage as N
a = np.asarray(Image.open(X('0764') + 'raw/pics/g-3.png').convert('L'), float)[835:906, 1570:1655]; l, n = N.label(N.binary_dilation(a > 120, iterations=2)); big = max(range(1, n + 1), key=lambda i: ((l == i) & (a > 120)).sum() * (N.find_objects(l)[i-1][1].start > 4)); q = N.find_objects(l)[big-1]
m = np.clip((a - 60) / 130, 0, 1) * (l == big); print('hand', q); h = np.zeros((*m.shape, 4), 'uint8'); h[..., :3] = (243, 230, 200); h[..., 3] = m * 255; Image.fromarray(h[q]).resize(((q[1].stop - q[1].start) * 2, (q[0].stop - q[0].start) * 2), Image.LANCZOS).save(O + 'hand.png')
for k, f in dict(farm=X('0779') + 'raw/pics/farm.png', bakery=X('0779') + 'raw/pics/bakery-1-far.png', cave=X('0553') + 'raw/retire/first/retire-cave-home.png').items():
    im = Image.open(f).convert('RGB'); print(k, im.size); im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS).save(O + k + '.webp', quality=90)
s = open(X('0776') + 'raw/play/room-art.js').read()
for k, n in dict(morale='morale', mail='mail', join='join', f9='dagg', f25='lugga', f14='vildrid', f4='silvan', f23='thessa', f22='zhibiao').items():
    d = re.search(rf'"{k}":\s*"data:[^,]+,([^"]+)"', s); im = Image.open(io.BytesIO(base64.b64decode(d[1]))); print(k, im.size, im.mode); im.save(O + f'i-{n}.webp', quality=92)
S = '/mnt/work/airaider/airaider-sprites-v6/cast/'; P = {}
for n, i, cm in (('dagg', 'orc-man--leadership-5', 194), ('lugga', 'orc-woman--lore-3', 177)):
    j = json.load(open(S + i + '.json')); im = Image.open(S + i + '.webp').convert('RGBA'); p = j['poses']['walk']; x, y, x2, y2 = p['box']; im.crop((x, y, x2, y2)).save(O + n + '.webp', quality=93); P[n] = [x2-x, y2-y, j['pxPerCm'], *p['points']['ground'], cm]
    p = j['poses']['leisure']; x, y, x2, y2 = p['box']; im.crop((x, y, x2, y2)).save(O + n + '-home.webp', quality=93); P[n + '-home'] = [x2-x, y2-y, j['pxPerCm'], *p['points']['ground'], cm]
print(json.dumps(P))

# the epilogue: the accepted Memories page's pictures (E-0775), portraits from the unit art, Dagg at home as one picture
I = X('0775') + 'raw/page/i/'
for f in 'pl-crypt pl-woods pl-snow pl-valley pl-gambling pl-treasure pl-tribute pl-grove ev-e1318 ev-e3822 b-0l b-0r b-1l b-1r b-2l b-2r b-3l b-3r k-award k-arm k-healed k-leg k-star k-learn k-tab k-quests k-friends k-hurt k-good k-loan f-me'.split(): shutil.copy(I + f + '.webp', O + f + '.webp')
for k in ('leadership', 'nature'): d = re.search(rf'"sk-{k}":\s*"data:[^,]+,([^"]+)"', s); Image.open(io.BytesIO(base64.b64decode(d[1]))).save(O + f'k-{k}.webp', quality=92)
t = open(X('0776') + 'raw/play/room-splash.js').read()
for i, n in ((9, 'dagg'), (23, 'thessa'), (22, 'zhibiao')):
    im = Image.open(io.BytesIO(base64.b64decode(re.search(rf'"s{i}":\s*"data:[^,]+,([^"]+)"', t)[1]))).convert('RGB'); w, h = im.size; print(n, w, h); im.crop((int(w * .12), 0, int(w * .88), int(w * .76 * .72))).resize((480, 346), Image.LANCZOS).save(O + f'p-{n}.webp', quality=90)
f = Image.open(O + 'farm.webp').convert('RGBA'); p = Image.open(O + 'dagg-home.webp'); W0, H0, z, gx, gy, cm = P['dagg-home']; k = f.height * .7 / 190 / z; q = p.resize((round(W0 * k), round(H0 * k)), Image.LANCZOS); f.alpha_composite(q, (round(f.width / 2 - gx * q.width), round(f.height * .955 - gy * q.height))); f.convert('RGB').crop((250, 0, 1150, 700)).resize((600, 467), Image.LANCZOS).save(O + 'ev-retired.webp', quality=90)

for k in 'ws-merc-uncommon ra-orc ra-man at-str at-dex at-int at-cha at-con tr-official tr-temperate tr-reckless sk-leadership sk-melee sk-negotiation sk-nature sk-athletics'.split():
    im = Image.open(io.BytesIO(base64.b64decode(re.search(rf'"{k}":\s*"data:[^,]+,([^"]+)"', s)[1]))); im.save(O + f'c-{k}.webp', quality=92); print(k, im.size, end=' ')
