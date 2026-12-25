"""The paper's decoration and the borders -> mock/play/art/: dc-RACE-GENDER-KIND-{1,2,3}.webp, one alpha mask an ink (1 creature, 2 plants, 3 the rest), in raw/deco and packed into mock/play/deco.js (a page opened from disk may not load masks); bd-KIND.webp, a piece of the border that repeats without a seam, 40 px wide on the screen (drawn at twice that)"""
import base64, glob, json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'mock/play/art/'; M = 'raw/deco/'; os.makedirs(M, exist_ok=True)
SET = dict(merc=2, thrall=3, captive=2)
for f in sorted(glob.glob('raw/pics/dc-*.png')):
    n = os.path.basename(f)[:-4]
    if os.path.exists(f'{M}{n}-3.webp') and ('wolfkin' not in n or os.path.exists(f'{M}{n}-m3.webp')) and os.path.getmtime(f'{M}{n}-3.webp') > os.path.getmtime(f) and 'all' not in sys.argv: continue
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); top = a.argmax(2); s = np.clip((a.max(2) - a.min(2) - 24) / 190, 0, 1); z = []
    for c in range(3): m = Image.fromarray((s * (top == c) * 255).astype('u1')).resize((1100, 1100), Image.LANCZOS); i = Image.new('RGBA', m.size, 'black'); i.putalpha(m); i.save(f'{M}{n}-{c + 1}.webp', quality=60, alpha_quality=80, method=4); z.append(os.path.getsize(f'{M}{n}-{c + 1}.webp') // 1024)
    print(n, 'KB', z)
    if 'wolfkin' in n: # B: the three inks dealt out at random over the whole drawing: each stroke one of them, long joined lines changing along their way
        L, m = nd.label(s > .25, np.ones((3, 3))); size = nd.sum(s > .25, L, range(1, m + 1)); R = np.random.RandomState(7); own = np.r_[0, R.randint(0, 3, m)]
        P = np.stack([nd.gaussian_filter(R.randn(*[v // 8 for v in s.shape]), 7) for _ in range(3)]); region = np.kron(P.argmax(0), np.ones((8, 8), int)); near = nd.distance_transform_edt(L == 0, return_distances=False, return_indices=True); L = L[near[0], near[1]]; w = np.where(np.r_[0, size][L] > 2500, region, own[L])
        for c in range(3): m = Image.fromarray((s * (w == c) * 255).astype('u1')).resize((1100, 1100), Image.LANCZOS); i = Image.new('RGBA', m.size, 'black'); i.putalpha(m); i.save(f'{M}{n}-m{c + 1}.webp', quality=60, alpha_quality=80, method=4)
        print(n, 'mixed: strokes', len(size), 'joined big ones', int((size > 2500).sum()), 'share', [round(float((s * (w == c)).sum() / s.sum()), 2) for c in range(3)], 'inside the creature', [round(float((s * (w == c) * (top == 0)).sum() / (s * (top == 0)).sum()), 2) for c in range(3)])
for k, v in SET.items():
    i = Image.open(f'raw/pics/bd-{k}-{v}.png').convert('RGBA'); a = np.asarray(i).astype(float); on = a[..., 3] > 128; l, r = int(np.percentile(np.nonzero(on)[1], .5)), int(np.percentile(np.nonzero(on)[1], 99.5)); a = a[:, l:r + 1]; W = 30
    P = a[..., :3] * a[..., 3:] / 255; best = min(((np.abs(P[y:y + W] - P[y + L:y + L + W]).mean(), y, L) for y in range(20, 500, 6) for L in range(900, 2048 - W - y - 10, 4)), key=lambda t: t[0])
    d, y, L = best; w = 80; h = round(L * w / (r - l + 1)); Image.fromarray(a[y:y + L].astype('u1'), 'RGBA').resize((w, h), Image.LANCZOS).save(f'{O}bd-{k}.webp', quality=88); print('border', k, v, 'drawn width', r - l + 1, 'repeats after', L, 'seam difference', round(d, 1), 'piece', (w, h))

open('mock/play/deco.js', 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({os.path.basename(f): 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(M + 'dc-*.webp'))}, indent=0) + ');\n'); print('deco.js', os.path.getsize('mock/play/deco.js') // 1024, 'KB')
