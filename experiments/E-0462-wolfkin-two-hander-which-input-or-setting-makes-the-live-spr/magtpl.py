"""E-0462 follow-up (magenta with black outlines): the magenta layout templates, in raw/magenta/inputs/.
  K  t-K-mag.png  t-v76.png (640x504) with its clear px made flat #FF00FF
  M  t-M-mag.png  the sharp follow-up's t-M.png (1280x1008, the in-game wolfkin frames) the same way
  P  t-P-mag.png  1280x1008: t-v76's lines at 2x; each stand-in replaced by the placeholder's matching frame (art/magenta/placeholder/
                  <frame>.png, keyed by key_magenta2.py from raw/magenta/PH-<n>/sheet.png), placed as sharptpl.make_M places the
                  in-game frames (one scale for all from the idle, feet on the stand-in's bottom, centred on it; attack left-aligned)
Flattening: px with alpha >= 128 keep their own colour at full opacity, the rest become #FF00FF (no blend, so no pink rim is put in
the input); the cyan lines are kept.
  python3 magtpl.py KM          python3 magtpl.py P <PH run id, e.g. PH-1>
  python3 magtpl.py Pframes PH-1   (after a key change: rewrites art/magenta/placeholder/ and t-P.png only, not the sent t-P-mag.png)"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, HERE)
from standins import standins, cyan_mask, T76, NAMES  # noqa: E402
OUT = 'raw/magenta/inputs'; os.makedirs(OUT, exist_ok=True)
MAG = np.array([255, 0, 255, 255], np.uint8)


def flatten(a):
    a = np.asarray(a.convert('RGBA') if hasattr(a, 'convert') else a).copy()
    keep = a[..., 3] >= 128
    a[..., 3] = 255
    a[~keep] = MAG
    return a


def frames_from_sheet(keyed_path, outdir):
    """the 14 frames of a keyed placeholder sheet: each cell (key_magenta2.cells_of on the raw sheet) cropped to its alpha, specks
    under 2% of the biggest part dropped"""
    from key_magenta2 import cells_of
    raw = np.asarray(Image.open(keyed_path.replace('sheet-keyed.png', 'sheet.png')).convert('RGB'))
    k = np.asarray(Image.open(keyed_path).convert('RGBA'))
    cells, how = cells_of(raw)
    os.makedirs(outdir, exist_ok=True)
    for name, (y0, y1, x0, x1) in zip(NAMES, cells):
        c = k[y0 + 4:y1 - 4, x0 + 4:x1 - 4].copy()
        m = c[..., 3] >= 128
        lab, n = ndimage.label(m)
        sz = ndimage.sum(m, lab, range(1, n + 1))
        keep = ndimage.binary_dilation(np.isin(lab, 1 + np.where(sz >= 0.02 * sz.max())[0]), iterations=2)
        c[..., 3] = np.where(keep, c[..., 3], 0)
        ys = np.where((c[..., 3] >= 128).sum(1) >= 1)[0]; xs = np.where((c[..., 3] >= 128).sum(0) >= 1)[0]
        Image.fromarray(c[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], 'RGBA').save(f'{outdir}/{name}.png')
    return how


def place(frame_path):
    """sharptpl.make_M's placement with frames from frame_path.format(name)"""
    t = np.asarray(Image.open(T76).convert('RGBA')); cy = cyan_mask(t)
    H2, W2 = 2 * t.shape[0], 2 * t.shape[1]
    m = np.kron(cy, np.ones((2, 2), bool))
    can = np.zeros((H2, W2, 4), np.uint8); can[m] = (0, 255, 255, 255)
    out = np.zeros_like(can)
    sis = standins(t)
    ia = np.asarray(Image.open(frame_path.format('idle')).convert('RGBA'))[..., 3]
    ys = np.where((ia >= 128).sum(1) >= 1)[0]
    s_i = sis[0][2]; scale = 2 * (s_i[1] - s_i[0]) / (ys[-1] + 1 - ys[0])
    for name, (y0, y1, x0, x1), (st, sb, sl, sr) in sis:
        im = Image.open(frame_path.format(name)).convert('RGBA')
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
        a = np.asarray(im); al = a[..., 3]
        ys = np.where((al >= 128).sum(1) >= 1)[0]; xs = np.where((al >= 128).sum(0) >= 1)[0]
        fb, fl = ys[-1] + 1, xs[0]
        sa = (t[st:sb, sl:sr, 3] >= 128) & ~cy[st:sb, sl:sr]
        if name == 'attack':
            ox = 2 * sl - fl
        else:
            fcx = (al.astype(float).sum(0) * np.arange(al.shape[1])).sum() / al.sum()
            scx = 2 * sl + 2 * (sa.sum(0) * np.arange(sa.shape[1])).sum() / sa.sum()
            ox = round(scx - fcx)
        oy = 2 * sb - fb
        X0, X1, Y0 = 2 * x0 + 6, 2 * x1 - 6, 2 * y0 + 6
        ox = int(min(max(ox, X0 - fl), X1 - (xs[-1] + 1)))
        oy = int(max(oy, Y0 - ys[0]))
        L = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); L.paste(im, (ox, oy), im)
        cell = np.zeros((H2, W2), bool); cell[2 * y0:2 * y1, 2 * x0:2 * x1] = True
        la = np.asarray(L); out = np.where((cell & (la[..., 3] > 0))[..., None], la, out)
    out[m] = can[m]
    return out, round(float(scale), 4)


if __name__ == '__main__':
    what = sys.argv[1]
    if 'K' in what: Image.fromarray(flatten(Image.open(T76)), 'RGBA').convert('RGB').save(f'{OUT}/t-K-mag.png')
    if 'M' in what: Image.fromarray(flatten(Image.open('raw/sharp/inputs/t-M.png')), 'RGBA').convert('RGB').save(f'{OUT}/t-M-mag.png')
    if what == 'Pframes':
        # after a key change: the reusable clear frames and t-P.png again, the sent t-P-mag.png left as it was
        fd = 'art/magenta/placeholder'
        print('grid', frames_from_sheet(f'raw/magenta/{sys.argv[2]}/sheet-keyed.png', fd))
        tp, scale = place(fd + '/{}.png'); Image.fromarray(tp, 'RGBA').save('art/magenta/t-P.png'); print('P scale', scale)
    if what == 'P':
        run = sys.argv[2]
        fd = 'art/magenta/placeholder'
        print('grid', frames_from_sheet(f'raw/magenta/{run}/sheet-keyed.png', fd))
        tp, scale = place(fd + '/{}.png')
        Image.fromarray(tp, 'RGBA').save('art/magenta/t-P.png')                    # the clear version, for reuse
        Image.fromarray(flatten(tp), 'RGBA').convert('RGB').save(f'{OUT}/t-P-mag.png')
        Image.fromarray(flatten(tp), 'RGBA').convert('RGB').save('art/magenta/t-P-mag.png')
        print('P scale', scale)
    for f in sorted(os.listdir(OUT)):
        a = np.asarray(Image.open(f'{OUT}/{f}').convert('RGB')).astype(int)
        print(f, a.shape[1::-1], 'magenta share', round(float((np.abs(a - [255, 0, 255]).max(-1) == 0).mean()), 3))
