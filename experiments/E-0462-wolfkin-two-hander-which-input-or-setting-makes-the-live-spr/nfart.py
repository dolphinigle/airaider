"""E-0462 follow-up (magenta, no effects drawn): files in art/noeffects/ for the manifest and the Haiku reads.
  face-nf-<id>.png    the idle head (magart.py's method, the Haiku skull read)
  strip-nf-<id>.png   idle | hurt | attack at 1:1 on grey
  edges-nf-<id>.png   magart.py's four 48x48 edge crops at 4x on grey (idle head top, idle left, hurt right, attack far tip)
  edges-hard-nf-<id>.png  the same crops hard-keyed (step 2 only, no un-mix or despill) for WN-1 and XN-1: the positive control
  fx-<id>-<cell>.png  the wind-up and attack cells whole, keyed, on grey, for the "any effect drawn?" read; also for last round's
                      WK-1, WK-2, XP-1, XP-2 (which asked for a short burst): the positive controls
The functions are magart.py's, copied (importing it would rebuild art/magenta).
  python3 nfart.py"""
import glob, json, os
import numpy as np
from PIL import Image
from measure import run_sheet
import key_magenta2 as K
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
OUT = 'art/noeffects'; os.makedirs(OUT, exist_ok=True)
GREY = (128, 128, 128, 255); SIDE, ZOOM = 96, 384


def on_grey(im):
    bg = Image.new('RGBA', im.size, GREY); bg.alpha_composite(im.convert('RGBA')); return bg.convert('RGB')


def head_crop(path, side, skull=None):
    """sharpart.py head_crop, unchanged"""
    im = Image.open(path).convert('RGBA'); a = np.asarray(im); al = a[..., 3]
    rows = np.where((al >= 128).sum(1) >= 3)[0]; t = int(rows[0])
    y0 = int(skull - side // 5) if skull is not None else t - side // 16
    band = al[max(0, y0 + side // 5): y0 + side * 3 // 4] >= 250
    w = side // 3; col = np.convolve(band.sum(0).astype(float), np.ones(w), mode='same')
    cx = int(np.argmax(col)); x0 = cx - side // 2
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0)); can.alpha_composite(im, (-x0, -y0))
    return on_grey(can).resize((ZOOM, ZOOM), Image.NEAREST)


def strip(d):
    figs = [Image.open(f'{d}/{k}.png').convert('RGBA') for k in ('idle', 'hurt', 'attack')]
    H = max(f.height for f in figs); G = 16
    can = Image.new('RGBA', (sum(f.width for f in figs) + G * 4, H + 2 * G), GREY); x = G
    for f in figs: can.alpha_composite(f, (x, G + H - f.height)); x += f.width + G
    return can.convert('RGB')


def edge_points(d):
    pts = []
    for fr, where in (('idle', 'top'), ('idle', 'left'), ('hurt', 'right'), ('attack', 'tip')):
        a = np.asarray(Image.open(f'{d}/{fr}.png').convert('RGBA'))[..., 3] >= 128
        ys, xs = np.where(a)
        if where == 'top': y = ys.min(); x = int(np.median(xs[ys == y])); cy, cx = y + 14, x
        elif where == 'left': y = int(ys.min() + 0.5 * (ys.max() - ys.min())); x = np.where(a[y])[0].min(); cy, cx = y, x + 14
        elif where == 'right': y = int(ys.min() + 0.4 * (ys.max() - ys.min())); x = np.where(a[y])[0].max(); cy, cx = y, x - 14
        else: x = xs.max(); y = int(np.median(ys[xs == x])); cy, cx = y, x - 14
        pts.append((fr, int(cy), int(cx)))
    return pts


def edges(d, pts, S=48):
    tiles = []
    for fr, cy, cx in pts:
        im = Image.open(f'{d}/{fr}.png').convert('RGBA')
        can = Image.new('RGBA', (S, S), (0, 0, 0, 0)); can.alpha_composite(im, (-(cx - S // 2), -(cy - S // 2)))
        tiles.append(on_grey(can).resize((S * 4, S * 4), Image.NEAREST))
    G = 12; out = Image.new('RGB', (len(tiles) * (S * 4 + G) + G, S * 4 + 2 * G), (60, 60, 60))
    for i, t in enumerate(tiles): out.paste(t, (G + i * (S * 4 + G), G))
    return out


def fx_cells(sheet_dir, id_):
    raw = np.asarray(Image.open(f'{sheet_dir}/sheet.png').convert('RGB')); kk = np.asarray(Image.open(f'{sheet_dir}/sheet-keyed.png')).copy()
    kk[K.cyan_of(raw), 3] = 0
    cells, _ = K.cells_of(raw)
    for name, (y0, y1, x0, x1) in zip(K.NAMES, cells):
        if name not in ('windup', 'attack'): continue
        c = kk[y0:y1, x0:x1]; ys, xs = np.where(c[..., 3] > 0); P = 12
        c = c[max(0, ys.min() - P):ys.max() + P, max(0, xs.min() - P):xs.max() + P]
        on_grey(Image.fromarray(np.ascontiguousarray(c), 'RGBA')).save(f'{OUT}/fx-{id_}-{name}.png')


SKULL = {}
for l in open('raw/noeffects/headreads.jsonl'):
    j = json.loads(l)
    if j.get('skull') is not None and (j.get('head_ratio') or 9) <= 0.45: SKULL[j['file'].split('/')[3]] = j['skull']
PTS = {}
for d in sorted(glob.glob('raw/noeffects/cut/*')):
    id_ = os.path.basename(d)
    head_crop(f'{d}/idle.png', SIDE, SKULL.get(id_)).save(f'{OUT}/face-nf-{id_}.png')
    strip(d).save(f'{OUT}/strip-nf-{id_}.png', optimize=True)
    PTS[id_] = edge_points(d)
    edges(d, PTS[id_]).save(f'{OUT}/edges-nf-{id_}.png')
    fx_cells(f'raw/noeffects/{id_}', id_)
for id_ in ('WN-1', 'XN-1'):
    rgb = np.asarray(Image.open(f'raw/noeffects/{id_}/sheet.png').convert('RGB'))
    _, _, m = K.key(rgb)
    hard = np.dstack([rgb, np.where(m['clear'], 0, 255)]).astype(np.uint8)
    hard[m['cyan'], 3] = 255
    p = f'raw/noeffects/{id_}/sheet-hardkey-lines.png'; Image.fromarray(hard, 'RGBA').save(p)
    run_sheet(p, f'raw/noeffects/cut-hard/{id_}')
    edges(f'raw/noeffects/cut-hard/{id_}', PTS[id_]).save(f'{OUT}/edges-hard-nf-{id_}.png')
for id_ in ('WK-1', 'WK-2', 'XP-1', 'XP-2'): fx_cells(f'raw/magenta/{id_}', f'mag-{id_}')
json.dump(PTS, open('raw/noeffects/edge-points.json', 'w'))
for p in glob.glob(f'{OUT}/*.png'): assert os.path.getsize(p) < 1.5e6, p
print(sorted(os.listdir(OUT)))
