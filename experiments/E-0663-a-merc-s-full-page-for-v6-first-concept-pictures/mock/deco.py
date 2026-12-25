"""The paper's decoration and the borders -> mock/play/art/: dc-RACE-GENDER-KIND-{1,2,3}.webp, one alpha mask for each of the unit's three colours, in raw/deco and packed into mock/play/deco.js (a page opened from disk may not load masks); bd-KIND.webp, a piece of the border that repeats without a seam, 40 px wide on the screen (drawn at twice that)"""
import base64, glob, json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'mock/play/art/'; M = 'raw/deco/'; os.makedirs(M, exist_ok=True)
SET = dict(merc=2, thrall=3, captive=2)
for f in sorted(glob.glob('raw/pics/dc-*.png')):
    n = os.path.basename(f)[:-4]
    if os.path.exists(f'{M}{n}-3.webp') and os.path.getmtime(f'{M}{n}-3.webp') > os.path.getmtime(f) and 'all' not in sys.argv: continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); s = np.clip((232 - a.min(2)) / 190, 0, 1) # any ink on white, black or coloured
    L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)] # the three colours dealt out at random: each stroke one of them, long joined lines changing along their way
    P = np.stack([nd.gaussian_filter(R.randn(*[v // 8 for v in s.shape]), 7) for _ in range(3)]); P = np.kron((P / P.std((1, 2), keepdims=True)).argmax(0), np.ones((8, 8), int)); near = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[near[0], near[1]]; w = np.where(np.r_[0, size][L] > 2500, P, own[L])
    for c in range(3): m = Image.fromarray((s * (w == c) * 255).astype('u1')).resize((1100, 1100), Image.LANCZOS); i = Image.new('RGBA', m.size, 'black'); i.putalpha(m); i.save(f'{M}{n}-{c + 1}.webp', quality=60, alpha_quality=80, method=4)
    print(n, 'ink', round(float(s.mean()), 3), 'shares', [round(float((s * (w == c)).sum() / s.sum()), 2) for c in range(3)])
for k, v in SET.items():
    i = Image.open(f'raw/pics/bd-{k}-{v}.png').convert('RGBA'); a = np.asarray(i).astype(float); on = a[..., 3] > 128; l, r = int(np.percentile(np.nonzero(on)[1], .5)), int(np.percentile(np.nonzero(on)[1], 99.5)); a = a[:, l:r + 1]; W = 30
    P = a[..., :3] * a[..., 3:] / 255; best = min(((np.abs(P[y:y + W] - P[y + L:y + L + W]).mean(), y, L) for y in range(20, 500, 6) for L in range(900, 2048 - W - y - 10, 4)), key=lambda t: t[0])
    d, y, L = best; w = 80; h = round(L * w / (r - l + 1)); Image.fromarray(a[y:y + L].astype('u1'), 'RGBA').resize((w, h), Image.LANCZOS).save(f'{O}bd-{k}.webp', quality=88); print('border', k, v, 'drawn width', r - l + 1, 'repeats after', L, 'seam difference', round(d, 1), 'piece', (w, h))
# between picture and paper: the right side of the painted rarity card (compose16.py), the straight part between its corners: ink line (gold leaf before it from five stars), band, cream margin. The red band is taken out as a mask to be dyed in the rarity's colour, the green cut away; the paint's own unevenness stays as a light shade over the dye
for f in glob.glob(M + 'cf-*'): os.remove(f)
for k, v in dict(plain='plain-1', gold='gold-2').items():
    a = np.asarray(Image.open(f'raw/pics/cf-{v}.png').convert('RGB')).astype(float)[330:1690, 1462:1568]; r, gr, b = a[..., 0], a[..., 1], a[..., 2]
    G = np.clip((gr - np.maximum(r, b) - 15) / 130, 0, 1); B = np.clip((r - np.maximum(gr, b) - 70) / 90, 0, 1); c = a.copy(); c[..., 1] = np.minimum(gr, np.maximum(r, b)); dark = np.clip(1 - r / np.percentile(r[B > .9], 80), 0, 1) * .8
    al = (1 - G) * ((1 - B) + B * dark); c *= (1 - B)[..., None]; on = np.nonzero((G < .5).mean(0) > .5)[0]
    for n, col, m in (('base', c, al), ('band', np.zeros_like(c), B)): Image.fromarray(np.dstack([col, m * 255]).clip(0, 255).astype('u1'), 'RGBA').resize((84, 1080), Image.LANCZOS).save(f'{M}cs-{k}-{n}.webp', quality=92, alpha_quality=95)
    print('card side', k, 'drawn from', round(on.min() * 84 / 106), 'to', round(on.max() * 84 / 106), 'of 84 px, band', round(float((B > .5).sum(1).mean()) * 84 / 106), 'px')

open('mock/play/deco.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({os.path.basename(f): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(M + '[cd][cs]-*.webp'))}, indent=0) + ');\n'); print('deco.js', os.path.getsize('mock/play/deco.js') // 1024, 'KB')
