"""E-0430: cut the full set's sheets into the game's files (v5/public/img/hold -> /home/irvan/airaider-assets/hold, the build plan's names).
   Rooms: 2 x 3 grid at the darkest gutters (E-0428 cutgrid.py), each panel resized to 1520x855 -> rooms/<slug>-<place>-t<n>.webp
   Chibi: 3 x 2 grid, each trimmed to its square (trimsq.py) -> chibi/<slug>-t<n>.webp (480)
   Open slots: transparent, 1 x 2 -> open/open-above.webp, open/open-below.webp
   Panoramas: four strips at the real seams (cutpano.py) -> pano/<biome>-s<n>.webp (3200 wide, bottoms aligned)
   Decorations: 12 objects a sheet by alpha (cutparts.py) -> decor/decor-<n>.webp (400 max)
   <slug> is v5 look.ts buildingSlug (lower-case alphanumerics). Also writes a JPG of every room panel to cut/ for the Haiku checks.
   python3 cut.py [id ...]   (default: every raw sheet whose outputs are missing)"""
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
H = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(H, 'raw'); CUT = os.path.join(H, 'cut')
OUT = '/home/irvan/airaider-assets/hold'
for d in ('rooms', 'chibi', 'open', 'pano', 'decor'): os.makedirs(os.path.join(OUT, d), exist_ok=True)
os.makedirs(CUT, exist_ok=True)

def gut(prof, at, span):
    lo, hi = int(at - span), int(at + span); i = lo + int(np.argmin(prof[lo:hi])); l = r = i
    while l > lo and prof[l - 1] < prof[i] + 25: l -= 1
    while r < hi - 1 and prof[r + 1] < prof[i] + 25: r += 1
    return l, r + 1

def grid(im, C, R):
    a = np.array(im.convert('RGBA')).astype(float); W, Hh = im.size
    lum = a[..., :3].mean(2) * (a[..., 3] / 255)
    cx = [gut(lum.mean(0), W * k / C, W * .04) for k in range(1, C)]; cy = [gut(lum.mean(1), Hh * k / R, Hh * .05) for k in range(1, R)]
    xs = [0] + [v for g in cx for v in g] + [W]; ys = [0] + [v for g in cy for v in g] + [Hh]
    xs = list(zip(xs[0::2], xs[1::2])); ys = list(zip(ys[0::2], ys[1::2]))
    return [im.crop((x0, y0, x1, y1)) for y0, y1 in ys for x0, x1 in xs]

def inset(p, k=6):  # drop the gutter's anti-aliased rim
    return p.crop((k, k, p.width - k, p.height - k))

def fixalpha(im):
    a = np.array(im.convert('RGBA')); al = a[..., 3].astype(int)
    a[..., 3] = np.where(al >= 128, 255, np.where(al < 40, 0, al)).astype(np.uint8); return Image.fromarray(a)

def save(im, rel, w=None, q=88):
    if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, rel + '.webp'), quality=q, method=4)

def room(n):
    _, *mid, place = n.split('-'); slug = ''.join(mid)
    for t, p in enumerate(grid(Image.open(os.path.join(RAW, n + '.png')).convert('RGB'), 2, 3), 1):
        p = inset(p).resize((1520, 855), Image.LANCZOS)
        save(p, f'rooms/{slug}-{place}-t{t}'); p.save(os.path.join(CUT, f'{n}-t{t}.jpg'), quality=88)

def chibi(n):
    slug = ''.join(n.split('-')[1:])
    for t, p in enumerate(grid(Image.open(os.path.join(RAW, n + '.png')).convert('RGB'), 3, 2), 1):
        a = np.array(p).astype(int); bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), 0); m = np.abs(a - bg).sum(2) > 60
        ys, xs = np.where(m)
        if len(ys):
            y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); s = max(y1 - y0, x1 - x0); cy, cx = (y0 + y1) // 2, (x0 + x1) // 2
            p = p.crop((max(0, cx - s // 2), max(0, cy - s // 2), min(p.width, cx + s // 2), min(p.height, cy + s // 2)))
        save(p, f'chibi/{slug}-t{t}', 480); p.save(os.path.join(CUT, f'{n}-t{t}.jpg'), quality=88)

def open_slots(n):
    im = fixalpha(Image.open(os.path.join(RAW, n + '.png')))
    for k, p in zip(('above', 'below'), grid(im, 1, 2)):
        p = inset(p, 4); save(p, f'open/open-{k}', 1520); p.convert('RGB').save(os.path.join(CUT, f'open-{k}.jpg'), quality=88)

def pano(n, N=4):
    biome = n.split('-', 1)[1]
    im = fixalpha(Image.open(os.path.join(RAW, n + '.png'))); a = np.asarray(im); W, Hh = im.size
    op = (a[..., 3] > 128).mean(1)
    seams = [y + 1 for y in range(Hh - 2) if op[y] > .97 and op[y + 1] <= .97 and min(op[y + 1], op[y + 2]) < .05]
    if len(seams) != N - 1:   # fall back to the four equal quarters, flagged
        print('  pano seams', n, seams, '-> quarters'); seams = [Hh * k // N for k in range(1, N)]
    edges = [0] + seams + [Hh]; strips = []
    for k in range(N):
        s = im.crop((0, edges[k], W, edges[k + 1])); al = np.asarray(s)[..., 3]
        rows = np.where((al > 128).mean(1) > .97)[0]; bot = rows.max() + 1 if len(rows) else s.height
        strips.append(s.crop((0, 0, W, bot)))
    hmax = max(s.height for s in strips)
    for k, s in enumerate(strips, 1):
        c = Image.new('RGBA', (W, hmax), (0, 0, 0, 0)); c.paste(s, (0, hmax - s.height)); save(c, f'pano/{biome}-s{k}', 3200, 86)
        c.convert('RGB').save(os.path.join(CUT, f'{n}-s{k}.jpg'), quality=85)

def decor(n, k=12, rows=3):
    base = (int(n.split('-')[1]) - 1) * k
    im = fixalpha(Image.open(os.path.join(RAW, n + '.png'))); a = np.array(im)
    m = a[..., 3] > 30
    for it in (3, 1, 0):   # objects standing close merge at a wide dilation (decor-1's bear and banner): retry narrower
        lab, _ = ndimage.label(ndimage.binary_dilation(m, iterations=it) if it else m); objs = ndimage.find_objects(lab)
        big = [s for _, s in sorted(((s[0].stop - s[0].start) * (s[1].stop - s[1].start), s) for s in objs)[-k:]]
        if len(big) == k and min((s[0].stop - s[0].start) * (s[1].stop - s[1].start) for s in big) > im.width * im.height / 400: break
    rh = im.height / rows; big = sorted(big, key=lambda s: (int(((s[0].start + s[0].stop) / 2) // rh), s[1].start))
    if len(big) != k: print('  decor objects', n, len(big))
    for j, s in enumerate(big, 1):
        p = im.crop((s[1].start, s[0].start, s[1].stop, s[0].stop)); save(p, f'decor/decor-{base + j}', 400)

DO = {'room': room, 'chibi': chibi, 'open': open_slots, 'pano': pano, 'decor': decor}
ids = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(RAW) if f.endswith('.png'))
for n in ids:
    kind = n.split('-')[0]
    if kind in DO:
        try: DO[kind](n); print('cut', n)
        except Exception as e: print('FAIL', n, e)
