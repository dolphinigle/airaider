"""Cuts the drawn sheets for the playable opening into raw/loot-page/play/: every box closed and open on one frame, the finds, the covers, the hall, the sounds as mp3; writes play/data.js (sizes, the lid's seam). Usage: art.py"""
import glob, json, os, subprocess, warnings
import numpy as np
from PIL import Image
warnings.filterwarnings('ignore')
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = H + '/raw/'; O = R + 'loot-page/play/'; os.makedirs(O, exist_ok=True); V = H + '/../../v5/public/'; E = glob.glob(H + '/../E-0650*')[0] + '/mock/art/'
arr = lambda i: np.array(i)
def runs(b, least=30): e = np.flatnonzero(np.diff(np.r_[0, b.astype(int), 0])); return [(int(x), int(y)) for x, y in zip(e[::2], e[1::2]) if y - x > least]
D = {}
for n in range(1, 6):
    c, o = (Image.open(f'{R}pics/l3-{k}-{n}.png').convert('RGBA') for k in ('star', 'open')); A, B = arr(c), arr(o)
    for k, ((x, y), (u, v)) in enumerate(zip(runs((A[..., 3] > 40).any(0)), runs((B[..., 3] > 40).any(0))), 1):
        l, r = max(0, min(x, u) - 4), min(2048, max(y, v) + 4); ya, yb = (np.flatnonzero((M[:, l:r, 3] > 40).any(1)) for M in (A, B)); top = yb[0] - 6; h = yb[-1] + 4 - top
        s = 600 / (r - l) if r - l > 600 else 1
        lum = B[:, (u + v) // 2 - 60:(u + v) // 2 + 60, :3].astype(float).mean((1, 2)); lum[B[:, (u + v) // 2, 3] < 40] = 0; br = max(runs(lum > 205, 8), key=lambda t: t[1] - t[0]); seam = min(max(yb[-1] - br[1], .42 * (ya[-1] - ya[0])), .74 * (ya[-1] - ya[0]))
        cc = Image.new('RGBA', (r - l, h)); cc.alpha_composite(c.crop((l, ya[-1] + 4 - h, r, ya[-1] + 4)) if ya[-1] + 4 >= h else c.crop((l, 0, r, ya[-1] + 4)), (0, 0 if ya[-1] + 4 >= h else h - ya[-1] - 4))
        for i, f in ((cc, 'c'), (o.crop((l, top, r, top + h)), 'o')): i.resize((round((r - l) * s), round(h * s)), Image.LANCZOS).save(f'{O}box-{n}{k}{f}.webp', quality=88)
        D[f'{n}{k}'] = dict(w=round((r - l) * s), h=round(h * s), seam=round(seam * s), top=round((ya[-1] - ya[0]) * s))
F = arr(Image.open(R + 'pics/l3-finds.png').convert('RGBA'))
N = iter(('gold', 'melee', 'farming', 'gold2', 'potion', 'ranged')); im = Image.fromarray(F)
for a, b in runs((F[..., 3] > 40).sum(1) > 3):
    for x, y in runs((F[a:b, :, 3] > 40).sum(0) > 2): im.crop((max(0, x - 6), max(0, a - 6), min(2048, y + 6), min(1152, b + 6))).save(f'{O}f-{next(N)}.webp', quality=88)
for a, b in (('f-cloak-elf', 'recruit'), ('f-cloak-melee', 'recruit5'), ('r-bundle-3', 'relic')): Image.open(E + a + '.webp').save(f'{O}f-{b}.webp', quality=90)
Image.open(E + 'bg-t3.jpg').convert('RGB').save(O + 'hall.jpg', quality=88); Image.open(R + 'pics/l3-ware-a-rows.png').convert('RGB').resize((1600, 900), Image.LANCZOS).save(O + 'list.jpg', quality=90)
S = dict(click='click-1', thud='hit-wood-1', land='drop-1', rattle='chest-1', lock='lock-open-1', wood='v6-open-wood-1', metal='v6-open-metal-1', magic='v6-open-magic-1', coins='coins-pile-1', few='coins-few-1', thunder='thunder-1', card='v6-paper', tick='xp-tick-1', star='v6-star-up', whoosh='throw-1', t0='v6-loot-common-soft', t1='v6-loot-common', t2='v6-loot-uncommon', t3='v6-loot-rare', t4='v6-loot-epic', t5='v6-loot-legendary')
for k, f in S.items():
    if not os.path.exists(f'{O}{k}.mp3'): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{V}sound/{f}.ogg', '-b:a', '128k', f'{O}{k}.mp3'], check=True)
open(O + 'spectral.woff2', 'wb').write(open(V + 'fonts/spectral-sc-latin-700-normal.woff2', 'rb').read())
open(O + 'sans.woff2', 'wb').write(open(V + 'fonts/source-sans-3-latin-700-normal.woff2', 'rb').read())
open(O + 'data.js', 'w').write('// the boxes: their frame, where the lid begins above the foot, the closed height\nconst BOX = ' + json.dumps(D) + ', SND = ' + json.dumps(list(S)) + ';\n'); print(json.dumps(D)); print(sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB', len(os.listdir(O)))
