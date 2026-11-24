# Cuts the fixed unit art set (D-0327, E-0041) into the files the GUI loads: keys out the magenta, crops each cell, writes webp.
# Source: experiments/E-0041-…/raw/set (machine-local, gitignored). Output: public/img/units/ and src/web/unit-art.json (posture per sheet).
#   Units (2048x1024): splash = left third (trimmed to the figure; the GUI scales it by race/gender height and posture), plus a face crop;
#   sprites = right two thirds, two rows split 1:1:2: idle, walk, attack / hurt, celebrate, work (cells kept whole, each pose moved onto
#   one ground line and the body onto the narrow cell's centre: ground()).
#   Foes: a 2x2 grid of idle, walk / attack, hurt, each half the image wide, facing right (the GUI mirrors them), grounded the same way
#   (no sideways move). Keyed by family (+ "-boss").
#   python3 scripts/cut-unit-sheets.py            (from v5/)
import glob, json, os, sys
import numpy as np
from scipy import ndimage
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
V5 = os.path.dirname(HERE)
EXP = os.path.join(os.path.dirname(V5), 'experiments')
SRC = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith('E-0041-')), 'raw', 'set')
SPECS = os.path.join(os.path.dirname(SRC), '..', 'specs')
OUT = os.path.join(V5, 'public', 'img', 'units')
META = os.path.join(V5, 'src', 'web', 'unit-art.json')
BG = np.array([250.0, 6.0, 247.0])  # the sheets' magenta drifts around (245–252, 0–20, 230–250)

def slug(s): return '-'.join(w for w in ''.join(c if c.isalnum() else ' ' for c in s.lower()).split())

def load_sheet(path):
    """A sheet as (RGB, alpha). A sheet drawn on the API's real transparency (D-1103 points 281-283) brings its own alpha, which the cut
    uses as it is; an older sheet drawn on the magenta key has none (alpha None) and is keyed by key() below."""
    im = Image.open(path)
    if im.mode in ('RGBA', 'LA', 'P'):
        rgba = np.asarray(im.convert('RGBA'))
        if (rgba[..., 3] < 10).mean() > 0.2: return rgba[..., :3], rgba[..., 3]
    return np.asarray(im.convert('RGB')), None


def to_rgba(rgb, alpha):
    """A crop of load_sheet()'s sheet as RGBA: its own alpha when it has one, else keyed from the magenta."""
    return np.dstack([rgb, alpha]).astype(np.uint8) if alpha is not None else key(rgb)


def key(rgb):
    """RGBA from RGB: alpha falls as a pixel nears the magenta; edge pixels are unmixed from it (despill). The backdrop is measured
    per sheet (its border's median), and a paler one (e.g. 240, 30, 194) lowers the thresholds with it, so it keys out too."""
    f = rgb.astype(np.float32)
    border = np.concatenate([f[:4].reshape(-1, 3), f[-4:].reshape(-1, 3), f[:, :4].reshape(-1, 3), f[:, -4:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    if not (min(bg[0], bg[2]) - bg[1] > 120): bg = BG  # the border is mostly figure: the usual magenta
    bg_lo = min(bg[0], bg[2])
    m0 = min(90, bg_lo - bg[1] - 104); l0 = min(120, bg_lo - 90)  # where background starts (s > 0); full at +80
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lo = np.minimum(r, b)
    s = np.clip((lo - g - m0) / 80, 0, 1) * np.clip((lo - l0) / 80, 0, 1)  # 1 = background
    a = 1 - s
    fg = np.where(a[..., None] > 0.02, (f - s[..., None] * bg) / np.maximum(a[..., None], 0.02), 0)
    out = np.dstack([np.clip(fg, 0, 255), a * 255]).astype(np.uint8)
    return out

def clean(arr):
    """Drops what bled in from a neighbouring cell: small blobs touching the cell's edge, and specks anywhere."""
    a = arr[..., 3]
    lab, n = ndimage.label(ndimage.binary_dilation(a > 64, iterations=2), structure=np.ones((3, 3)))
    if n < 2: return arr
    sizes = ndimage.sum(a > 64, lab, range(1, n + 1))
    big = sizes.max()
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    drop = [i + 1 for i, sz in enumerate(sizes) if sz < big * 0.004 or (i + 1 in edge and sz < big * 0.15)]
    out = arr.copy()
    out[np.isin(lab, drop), 3] = 0
    return out

def save(arr, path, scale, quality=88):
    im = Image.fromarray(arr, 'RGBA')
    if scale != 1: im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=quality, method=4)

def bbox(alpha, min_run=4):
    """The figure's box: rows/cols with a few solid pixels (stray specks ignored)."""
    solid = alpha > 128
    rows, cols = np.where(solid.sum(1) >= min_run)[0], np.where(solid.sum(0) >= min_run)[0]
    if not len(rows) or not len(cols): return 0, 0, alpha.shape[1], alpha.shape[0]
    return cols[0], rows[0], cols[-1] + 1, rows[-1] + 1

GROUND = 500  # every sprite cell's lowest solid row lands here (of 512): one ground line for all poses and sheets

def ground(cell, wide=False, centre=True):
    """Moves a sprite cell's content so its lowest solid row sits on GROUND and its body (the median column of the figure's bottom
    quarter, in the left half for a double-wide cell) on the narrow cell's centre line; clamped so nothing leaves the cell.
    The model draws each pose wherever it likes in its cell: without this, swapping poses makes the body jump."""
    a = cell[..., 3] > 128
    rows, cols = np.where(a.sum(1) >= 4)[0], np.where(a.sum(0) >= 1)[0]
    if not len(rows): return cell
    H, W = a.shape
    top, bot = rows[0], rows[-1]
    dy = int(np.clip(GROUND - bot, -top, H - 1 - bot))
    dx = 0
    if centre:
        body = a[bot - max(4, (bot - top) // 4):bot + 1, :(W // 2 if wide else W)]
        xs = np.where(body)[1]
        cx, want = (int(np.median(xs)) if len(xs) else W // 2), (W // 4 if wide else W // 2)
        dx = int(np.clip(want - cx, -cols[0], W - 1 - cols[-1]))
    out = np.zeros_like(cell)
    ys, ye, xs_, xe = max(0, dy), H + min(0, dy), max(0, dx), W + min(0, dx)
    out[ys:ye, xs_:xe] = cell[ys - dy:ye - dy, xs_ - dx:xe - dx]
    return out

def face_of(cell, px=256, top_frac=None, dx=0.0, crop=None):
    """A square head-and-shoulders crop from splash art, its side about a quarter of the figure height. The head is the topmost solid part
    near the torso's centre line, so a raised weapon or effect off to the side is skipped."""
    if crop:
        # Normalized splash centre and square size, for the few obvious sampled misses.
        H, W = cell.shape[:2]
        cx, cy, fraction = crop
        side = max(8, min(W, H, int(H * fraction)))
        left = int(np.clip(cx * W - side / 2, 0, W - side))
        top = int(np.clip(cy * H - side / 2, 0, H - side))
        return np.asarray(Image.fromarray(cell[top:top + side, left:left + side], 'RGBA').resize((px, px), Image.LANCZOS))
    solid = cell[..., 3] > 128
    x0, y0, x1, y1 = bbox(cell[..., 3])
    fh = y1 - y0
    side = max(8, int(fh * 0.26))
    xs = np.where(solid[y0 + int(fh * 0.3):y0 + int(fh * 0.5)])[1]
    cx = int(np.median(xs)) if len(xs) else (x0 + x1) // 2
    # a head row: the solid run through the centre line is about a head wide (a pole is thinner, a flag or blade wider) for a third of a head, in the figure's top 30%
    def run(y):
        row = solid[y]
        if not row[max(0, cx - side // 5):cx + side // 5].any(): return 0
        c = cx if row[cx] else max(0, cx - side // 5) + int(np.argmax(row[max(0, cx - side // 5):cx + side // 5]))
        l = c
        while l > 0 and row[l - 1]: l -= 1
        r = c
        while r < len(row) - 1 and row[r + 1]: r += 1
        return r - l + 1
    ok = [0.35 * side <= run(y) <= 1.7 * side for y in range(cell.shape[0])]
    need = max(2, side // 3)
    top = next((y for y in range(y0, y0 + int(fh * 0.3)) if all(ok[y:y + need])), y0)  # the head is in the top 30%
    if top_frac is not None: top = y0 + int(fh * top_frac)  # set by hand (FACE_TOP) where a prop stands over the head
    ty = int(max(0, top - side * 0.12))
    hx = np.where(solid[ty:ty + side // 2, max(0, cx - side // 2):cx + side // 2])[1]
    if len(hx): cx = max(0, cx - side // 2) + int(np.median(hx))
    cx += int(dx * side)
    fx = int(np.clip(cx - side // 2, 0, max(0, cell.shape[1] - side)))
    im = Image.fromarray(cell[ty:ty + side, fx:fx + side], 'RGBA').resize((px, px), Image.LANCZOS)
    return np.asarray(im)

# Splash-only overrides: (centre x / width, centre y / height, square side / height).
# Idle-sprite offsets no longer apply (D-0338). Seven obvious misses in a cursory 26-entry sample.
FACE_CROPS = {
    'dragonkin-woman/two-handed': (0.32, 0.17, 0.29),
    'elf-man/leadership': (0.41, 0.30, 0.24),
    'human-man/leadership': (0.39, 0.12, 0.27),
    'human-woman/leadership': (0.57, 0.07, 0.22),
    'wolfkin-man/two-handed': (0.50, 0.28, 0.27),
    'wolfkin-man/leadership': (0.46, 0.25, 0.28),
    'wolfkin-woman/two-handed': (0.47, 0.16, 0.30),
}

POSTURE_SCALE = {'kneeling': 2 / 3, 'crouching': 2 / 3, 'sitting': 1 / 2}

def unit(path, dest, posture, face=None):
    rgba = to_rgba(*load_sheet(path))
    H, W = rgba.shape[:2]
    third = W // 3
    # splash: trimmed to the figure, padded a little
    sp = clean(rgba[:, :third])
    x0, y0, x1, y1 = bbox(sp[..., 3])
    pad = 6
    x0, y0, x1, y1 = max(0, x0 - pad), max(0, y0 - pad), min(third, x1 + pad), min(H, y1 + pad)
    fig = sp[y0:y1, x0:x1]
    save(fig, dest + '-splash.webp', 1)
    save(face_of(fig, crop=face), dest + '-face.webp', 1)
    # sprites: two rows, each split 1:1:2 across the right two thirds
    right, half = W - third, H // 2
    edges = [third, third + right // 4, third + right // 2, W]
    for row, poses in enumerate([('idle', 'walk', 'attack'), ('hurt', 'celebrate', 'work')]):
        for i, pose in enumerate(poses):
            cell = ground(clean(rgba[row * half:(row + 1) * half, edges[i]:edges[i + 1]]), wide=pose in ('attack', 'work'))
            save(cell, dest + f'-{pose}.webp', 1)

def foe(path, dest):
    rgba = to_rgba(*load_sheet(path))
    H, W = rgba.shape[:2]
    for i, pose in enumerate(['idle', 'walk', 'attack', 'hurt']):
        r, c = divmod(i, 2)
        save(ground(clean(rgba[r * H // 2:(r + 1) * H // 2, c * W // 2:(c + 1) * W // 2]), centre=False), dest + f'-{pose}.webp', 1)

def faces_only():
    paths = sorted(glob.glob(os.path.join(OUT, '*', '*-splash.webp')))
    for path in paths:
        dest = path[:-len('-splash.webp')]
        group = os.path.basename(os.path.dirname(path))
        face = FACE_CROPS.get(f'{group}/{os.path.basename(dest)}')
        rgba = np.asarray(Image.open(path).convert('RGBA'))
        save(face_of(rgba, crop=face), dest + '-face.webp', 1)
    print(f'Updated {len(paths)} portraits from existing splash art; no other assets changed.')

def main():
    if '--faces-only' in sys.argv:
        faces_only()
        return
    only = sys.argv[1] if len(sys.argv) > 1 else None  # optional group filter, e.g. orc-woman
    meta = {'postures': {}, 'foes': {}}
    for f in sorted(os.listdir(SPECS)):
        if not f.endswith('.json'): continue
        group = f[:-5]
        for sp in json.load(open(os.path.join(SPECS, f))):
            if group == 'foes':
                name = slug(sp['name'])
                k = sp['race'].lower() + ('-boss' if sp['skill'] == 'Boss' else '')
                meta['foes'][k] = name
                if only and only != group: continue
                foe(os.path.join(SRC, 'foes', name + '.png'), os.path.join(OUT, 'foes', k))
            else:
                sk = slug(sp['skill'])
                if sp.get('posture'): meta['postures'][f'{group}/{sk}'] = sp['posture']
                if only and only != group: continue
                unit(os.path.join(SRC, group, sk + '.png'), os.path.join(OUT, group, sk), sp.get('posture'), FACE_CROPS.get(f'{group}/{sk}'))
        print('done', group, flush=True)
    json.dump(meta, open(META, 'w'), indent=1, sort_keys=True)

if __name__ == '__main__': main()
