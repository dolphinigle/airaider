"""The finished sheets as a page of their own, one race and gender at a time: SET=pose10 python3 -B page/gallery.py  -> <SET>/pub/index.html, s/ (sheet), p/ (splash), w/ (work, both pictures in turn), packed as base64 into d/<race>-<gender>-<merc|thrall>.json, which the page fetches at a click"""
import base64, json, os, sys
from PIL import Image
from concurrent.futures import ProcessPoolExecutor as PP
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [H, H + '/page']; import table as T, flip
W = '/mnt/work/airaider-splash/pages/' + os.environ.get('SET', 'pose10'); PUB = W + '/pub'; q = lambda s: s.replace('/', '--')
PEOPLE = {'catkin': 'Catkin', 'dragonkin': 'Dragonkin', 'easterner': 'Eastern', 'elf': 'Elf', 'northerner': 'Northern', 'orc': 'Orc', 'southerner': 'Southern', 'westerner': 'Western', 'wolfkin': 'Wolfkin'}
nm = lambda t: f'{PEOPLE[t.rsplit("-", 1)[0]]} {"men" if t.endswith("-man") else "women"}'
def work(m, f):
    """a light cut of pictures 9 and 10 by their cyan lines, only good enough to see the movement"""
    import numpy as np, tempfile
    from scipy import ndimage as N
    im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(int); Y, X = a.shape[:2]; cy = (a[..., 0] < 130) & (a[..., 1] > 150) & (a[..., 2] > 150); y0, y1 = Y // 3 + 8, 2 * Y // 3 - 8; c = np.flatnonzero(cy[y0:y1].mean(0) > .45); near = lambda x: int(np.median(c[abs(c - x * X / 1280) < 25])) if (abs(c - x * X / 1280) < 25).any() else round(x * X / 1280)
    p, q2 = near(687), near(985)
    with tempfile.TemporaryDirectory(dir=W) as d:
        os.makedirs(d + '/pub/s')
        for n, x0, x1 in ((8, p + 6, q2 - 6), (9, q2 + 6, X - 6)):
            b = a[y0:y1, x0:x1]; k = (b[..., 0] > 150) & (b[..., 1] < 120) & (b[..., 2] > 140) & (abs(b[..., 0] - b[..., 2]) < 90); k = N.binary_dilation(k) & (b[..., 1] < 150); al = np.where(k | cy[y0:y1, x0:x1], 0, 255).astype('uint8'); g = Image.fromarray(np.dstack([b.astype('uint8'), al]), 'RGBA'); g.crop(g.getbbox()).save(f'{d}/pub/s/{m}-{n}.webp', lossless=True, method=0)
        flip.pair(d, m, 8, 9, f'{PUB}/w/{m}.webp')
def pics(s):
    m = q(s); f = f'{W}/out/{m}.png'
    if not os.path.exists(f): return None
    if not os.path.exists(f'{PUB}/s/{m}.webp') or not os.path.exists(f'{PUB}/w/{m}.webp') or os.path.getmtime(f'{PUB}/s/{m}.webp') < os.path.getmtime(f):
        a = Image.open(f'{W}/raw/inputs/{m}.png').convert('RGB'); a.thumbnail((300, 340)); a.save(f'{PUB}/p/{m}.webp', quality=68, method=4)
        try: work(m, f)
        except Exception as x: print('no flip', m, x)
        Image.open(f).convert('RGB').save(f'{PUB}/s/{m}.webp', quality=80, method=4)
    return Image.open(f'{PUB}/s/{m}.webp').size, Image.open(f'{PUB}/p/{m}.webp').size, Image.open(f'{PUB}/w/{m}.webp').size if os.path.exists(f'{PUB}/w/{m}.webp') else None
def unit(s):
    r = T.get(s)[0]; m = q(s); b = lambda d: base64.b64encode(open(f'{PUB}/{d}/{m}.webp', 'rb').read()).decode() if os.path.exists(f'{PUB}/{d}/{m}.webp') else ''
    return {'name': r['name'], 'twist': r['twist'], 'job': r['group'].replace('thrall-', '').replace('-', ' '), 'work': T.job(r).split(':')[0].rstrip('.'), 's': b('s'), 'p': b('p'), 'w': b('w')}
if __name__ == '__main__':
    [os.makedirs(f'{PUB}/{d}', exist_ok=True) for d in 'spwd']; U = T.J(W + '/units.json')
    with PP(3) as ex: G = {s: z for s, z in zip(U, ex.map(pics, U, chunksize=4)) if z}
    N = {}
    for t in T.TABLES:
        for k in ('merc', 'thrall'):
            I = [s for s in U if s in G and s.startswith(t + '/') and ('/thrall-' in s) == (k == 'thrall')]; N[f'{t}-{k}'] = len(I); json.dump([unit(s) for s in I], open(f'{PUB}/d/{t}-{k}.json', 'w'), ensure_ascii=False, indent=0)
    MEN, WOMEN = 'https://claude.ai/artifact/V5bZWcvGhrsQd8ZLoT2dAH', 'https://claude.ai/artifact/5UEbGhAETmLp8c3KKR3xh1'   # one artifact holds 256 MB at most, so the men and the women have a page each
    for f, end, title, other in (('index.html', '-man', 'Finished sprites', f'<a href="{WOMEN}">The women are on their own page.</a>' if WOMEN else ''), ('women.html', '-woman', 'Finished sprites, women', f'<a href="{MEN}">The men are on their own page.</a>')):
        g = [[t, nm(t), N[t + '-merc'], N[t + '-thrall']] for t in T.TABLES if t.endswith(end)]; page = open(H + '/page/gallery.html').read()
        for a, b in (('/*GROUPS*/', json.dumps(g)), ('/*DONE*/', f'{sum(x[2] + x[3] for x in g):,} of {sum(s.split("/")[0].endswith(end) for s in U):,} sheets'), ('/*TITLE*/', title), ('/*OTHER*/', other)): page = page.replace(a, b)
        open(f'{PUB}/{f}', 'w').write(page)
    z = [os.path.getsize(f'{PUB}/d/{f}') for f in os.listdir(PUB + '/d')]; print(len(G), 'shown;', len(z), 'packs,', sum(z) >> 20, 'MB, largest', max(z) >> 20, 'MB')
