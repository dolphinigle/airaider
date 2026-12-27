"""python3 mock/assets.py -> into E-0693 raw/page/m/: the framed people (72, 600 x 800), one sheet of woodcut icons (icons.webp + icons.js), the place, the coin, the carved strips."""
import glob, json, os, re, sys
import numpy as np
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)) + '/..'; X = H + '/..'; N = glob.glob(X + '/E-0693*')[0]; O = N + '/raw/page/m'; os.makedirs(O, exist_ok=True); I = glob.glob(X + '/E-0670*')[0]
W = json.load(open(I + '/where.json')); G = ('Skills and attributes', 'Peoples, bodies, marks', 'Personality and mood', 'Backgrounds', 'Fighting styles'); S = 116
L = [(k.split(' / ')[1] if k.split(' / ')[0] != 'Fighting styles' else 'style ' + k.split(' / ')[1], v) for k, v in W.items() if k.split(' / ')[0] in G]
sh = Image.new('RGBA', (16 * S, -(-len(L) // 16) * S)); at = {}
for i, (n, v) in enumerate(L): im = Image.open(f'{I}/raw/cut/{v}.webp').convert('RGBA').resize((S, S), Image.LANCZOS); sh.paste(im, (i % 16 * S, i // 16 * S)); at[n] = [i % 16, i // 16]
sh.save(O + '/icons.webp', quality=90); open(O + '/icons.js', 'w').write('const IC=' + json.dumps(at) + ',ICR=' + str(-(-len(L) // 16)) + ',BGS=' + json.dumps(sorted(k.split(' / ')[1] for k in W if k.startswith('Backgrounds / ') and 'Freed' not in k)) + ';'); print(len(L), 'icons')
if not os.path.exists(O + '/p0.webp'):  # the same people as gather.py (same seed), larger
    s = open(N + '/gather.py').read().split("json.dump(P, open")[0].replace("os.path.dirname(os.path.abspath(__file__))", repr(N)).replace('.resize((420, 560), Image.LANCZOS).save(f\'{O}/p/{n}.webp\', quality=88)', f".resize((600, 800), Image.LANCZOS).save({O!r} + f'/p{{n}}.webp', quality=86)"); assert '/p{n}' in s; exec(s, {})
C = H + '/../../docs/img/concept-art/merc/strips/'
for r in ('common', 'uncommon', 'rare', 'epic', 'legendary'): im = Image.open(C + f'merc-{r}.webp').convert('RGB'); im.resize((84, round(im.height * 84 / im.width)), Image.LANCZOS).save(f'{O}/strip-{r}.webp', quality=86)
if os.path.exists(H + '/raw/pics/make-room.png'): Image.open(H + '/raw/pics/make-room.png').convert('RGB').save(O + '/room.webp', quality=88)
if os.path.exists(H + '/raw/pics/coin.png'):
    a = np.asarray(Image.open(H + '/raw/pics/coin.png').convert('RGB')).astype(int); m = ~((a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 110)); ys, xs = np.where(m); im = Image.fromarray(np.dstack([a, m * 255]).astype('uint8')).crop((xs.min() + 3, ys.min() + 3, xs.max() - 2, ys.max() - 2)); im.resize((96, 96), Image.LANCZOS).save(O + '/coin.webp', quality=92); print('coin', im.size)
print(len(os.listdir(O)), 'files')
for r in range(9):  # eight people a race on one sheet, as page/sheet
    t = Image.new('RGB', (8 * 600, 800))
    for i in range(8): t.paste(Image.open(f'{O}/p{r * 8 + i}.webp'), (i * 600, 0))
    t.save(f'{O}/r{r}.webp', quality=86)
