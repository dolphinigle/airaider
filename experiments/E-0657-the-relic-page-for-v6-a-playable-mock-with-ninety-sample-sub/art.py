# Cuts the drawn sheets into one picture a relic (rel-*.webp), and gathers the faces, skill, attribute and building icons and the room. Usage: art.py [key|rest]
import importlib.util, json, os, glob, sys, numpy as np
from PIL import Image, ImageFilter, ImageEnhance
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); A = H + '/raw/art/'; os.makedirs(A, exist_ok=True); V = os.path.abspath(H + '/../../v5'); O = glob.glob(H + '/../E-0650*/mock/art')[0] + '/'
sp = importlib.util.spec_from_file_location('mk', V + '/server/unitart/magenta_key.py'); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
D = json.load(open(H + '/mock/data.json')); slug = lambda s: s.lower().replace(' ', '-').replace("'", '')
def sheet(t):
    a = np.asarray(Image.open(f'{H}/raw/pics/s1-{t}.png').convert('RGB')); k = K.key(a.copy()); k = np.asarray(k[0] if isinstance(k, tuple) else k).astype('uint8'); h, w = k.shape[:2]
    l, n = N.label(N.binary_dilation(k[..., 3] > 60, iterations=3)); s = np.bincount(l.ravel()); c = N.center_of_mass(np.ones_like(l), l, range(1, n + 1)); got = {}
    for i in range(1, n + 1):
        if s[i] < 60: continue
        y, x = c[i - 1]; got.setdefault(min(2, int(y * 3 / h)) * 5 + min(4, int(x * 5 / w)), []).append(i)
    out = []
    for j in range(15):
        m = k.copy(); m[~np.isin(l, got.get(j, []))] = 0; im = Image.fromarray(m, 'RGBA'); b = im.getbbox()
        if not b: out.append((j, 'EMPTY')); continue
        im = im.crop(b); out.append((j, len(got[j]), im.size)); q = max(im.size); sq = Image.new('RGBA', (q, q)); sq.paste(im, ((q - im.width) // 2, (q - im.height) // 2)); sq.resize((340, 340), Image.LANCZOS).save(f'{A}rel-{t}-{j}.webp', quality=88, method=5)
    return out
if sys.argv[1:] != ['rest']:
    from concurrent.futures import ProcessPoolExecutor as PP
    T = ['furniture', 'clothing', 'metalwork', 'baubles', 'literature', 'artwork']
    with PP(2) as ex:
        for t, o in zip(T, ex.map(sheet, T)): print(t, o)
for u in D['units']: f = f"pk-{u.get('pid') or u['art'].replace('/', '--')}-f.webp"; Image.open(O + f).convert('RGBA').save(A + f, quality=84); u['f'] = f
for f in os.listdir(O):
    if f.startswith(('sk-', 'at-')) and f.endswith('.webp'): Image.open(O + f).save(A + f, quality=88)
miss = []
for b in D['blds']:
    f = f'{V}/public/img/buildings/{slug(b).replace("-", "")}.jpg'
    if not os.path.exists(f): miss.append(b); continue
    im = Image.open(f).convert('RGB'); q = min(im.size); im.crop(((im.width - q) // 2, (im.height - q) // 2, (im.width + q) // 2, (im.height + q) // 2)).resize((84, 84), Image.LANCZOS).save(f'{A}bd-{slug(b)}.webp', quality=84)
if os.path.exists(H + '/raw/pics/s1-room.png'): r = Image.open(H + '/raw/pics/s1-room.png').convert('RGB').resize((1600, 900), Image.LANCZOS); r.save(A + 'room.webp', quality=82); ImageEnhance.Brightness(r.resize((800, 450)).filter(ImageFilter.GaussianBlur(4))).enhance(.42).save(A + 'room-dim.webp', quality=80)
print('no building picture', miss, sum(os.path.getsize(A + f) for f in os.listdir(A)) // 1024, 'KB')
