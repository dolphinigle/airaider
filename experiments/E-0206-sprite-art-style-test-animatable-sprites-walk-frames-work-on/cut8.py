# E-0206 final prompt tests: also raw/final-sprites-*.png (FINAL_ONLY=1 for just those).
# E-0206 round 10: also the r10 sheets (serious, leisure, one trade; splash = round 9 draw c's panel, raw/r9-splash-<c>-c.png).
# E-0206 round 8 (cut8.py, from cut7.py): r8o sheets drawn from the medium splash (1280x1024, 5x3 units, 12 boxes).
# E-0206 round 7 (cut7.py, from cut4.py): r7 sheets (gpt-image-2.5-sunburst, 11 boxes; frame names by walk layout), the r7 splash.
# E-0206 round 4 (cut4.py, from cut3.py): r4 sprite sheets (frames idle A, idle B, walk A, walk B, hurt, victory, attack, work A, work B), the
# square splash draw a as their splash; boxes left empty (the narrow-work sheets' unboxed corner) are dropped.
# E-0206 round 3 (cut3.py, from cut2.py): r3 sheets, three sprite rows, an optional boxed splash; separate splash sheets keyed whole.
# E-0206 round 2: cuts raw/r2-one-<style>-<char>.png (3072x1024: splash left, nine sprites in cyan boxes right) into the splash and
# nine frames, with each frame's anchor: the feet's ground row and the torso's x (median of opaque pixels in a chest band), so loops
# hold the body still. Reports frames whose figure touches its box edge (clipping).
#   python3 cut2.py   ->  raw/frames2/<tag>-<i>.png, raw/frames2/<tag>-splash.webp, raw/frames2/meta.json
import os, glob, json, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.cluster.vq import kmeans2, vq
HERE = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(HERE, 'raw'); OUT = os.environ.get('OUT') or os.path.join(RAW, 'frames8')
os.makedirs(OUT, exist_ok=True)
NAMES_BY = {'r12': ['idleA', 'idleB', 'leisure', 'restA', 'restB', 'serious', 'hurt', 'victory', 'workA', 'workB', 'walkA', 'walkB', 'windup', 'attack'], 'r12s': ['idleA', 'idleB', 'leisure', 'restA', 'restB', 'serious', 'hurt', 'victory', 'workA', 'workB', 'walkA', 'walkB', 'windup', 'attack'], 'r11s': ['idleA', 'idleB', 'serious', 'restA', 'restB', 'walkA', 'walkB', 'leisure', 'victory', 'hurt', 'workA', 'workB', 'windup', 'attack'], 'r10s': ['idleA', 'idleB', 'walkA', 'walkB', 'victory', 'serious', 'hurt', 'leisure', 'workA', 'workB', 'restA', 'restB', 'windup', 'attack'], 'r10': ['idleA', 'idleB', 'walkA', 'walkB', 'victory', 'serious', 'hurt', 'leisure', 'workA', 'workB', 'restA', 'restB', 'windup', 'attack'], 'r8c': ['idleA', 'idleB', 'victory', 'workA', 'walkA', 'walkB', 'hurt', 'workB', 'restA', 'restB', 'windup', 'attack'], 'r8f': ['idleA', 'idleB', 'walkA', 'walkB', 'victory', 'hurt', 'workA', 'workB', 'restA', 'restB', 'attack'], 'r8s': ['idleA', 'idleB', 'walkA', 'walkB', 'victory', 'hurt', 'trade1A', 'trade1B', 'trade2A', 'trade2B', 'restA', 'restB', 'windup', 'attack'], 'r8o': ['idleA', 'idleB', 'walkA', 'walkB', 'victory', 'restA', 'restB', 'windup', 'attack', 'hurt', 'workA', 'workB'], 'w2p': ['idleA', 'idleB', 'walkA', 'walkB', 'windup', 'attack', 'hurt', 'victory', 'workA', 'workB', 'rest'], 'w2': ['idleA', 'idleB', 'walkA', 'walkB', 'windup', 'attack', 'hurt', 'victory', 'workA', 'workB', 'rest'],
            'w3': ['idleA', 'idleB', 'walkA', 'walkB', 'walkC', 'hurt', 'attack', 'victory', 'workA', 'workB', 'rest']}
NAMES = NAMES_BY['w2']
PIX = {'hibit': (96, 48)}  # true-pixel figure height, palette size
SMOOTH_FIG = int(os.environ.get('FIG', 200))            # smooth styles: frames saved so the figure is about this tall

BG = np.array([250.0, 6.0, 247.0])
def key(rgb):
    """E-0041 cut-unit-sheets.py key(), verbatim: the backdrop is measured on the given array's border (its median), so a paler
    magenta keys out too; edge pixels are unmixed from it."""
    f = rgb.astype(np.float32)
    border = np.concatenate([f[:4].reshape(-1, 3), f[-4:].reshape(-1, 3), f[:, :4].reshape(-1, 3), f[:, -4:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    if not (min(bg[0], bg[2]) - bg[1] > 120): bg = BG
    bg_lo = min(bg[0], bg[2])
    m0 = min(90, bg_lo - bg[1] - 104); l0 = min(120, bg_lo - 90)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lo = np.minimum(r, b)
    s = np.clip((lo - g - m0) / 80, 0, 1) * np.clip((lo - l0) / 80, 0, 1)
    a = 1 - s
    fg = np.where(a[..., None] > 0.02, (f - s[..., None] * bg) / np.maximum(a[..., None], 0.02), 0)
    return np.dstack([np.clip(fg, 0, 255), a * 255]).astype(np.uint8)

def cyan(rgb):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    return (b > 170) & (g > 120) & (r < 150) & (b - r > 70)

meta = {}
JOBS = []; SRC = {}
for c in ['wolf', 'alch']:
    JOBS.append((os.path.join(RAW, f'r8o-mini-{c}-medsplash.png'), f'mini-{c}-r8o', 'mini', os.path.join(RAW, f'r7-splash-{c}-med.png')))
    JOBS.append((os.path.join(RAW, f'r8c-mini-{c}-medsplash-a.png'), f'mini-{c}-r8c', 'mini', os.path.join(RAW, f'r7-splash-{c}-med.png')))  # every row 3 narrow + 1 wide
    JOBS.append((os.path.join(RAW, f'r8f-mini-{c}-medsplash-a.png'), f'mini-{c}-r8f', 'mini', os.path.join(RAW, f'r7-splash-{c}-med.png')))  # designer's 4x3
    for v in ['eat', 'doze', 'sip']:  # round 13: per-merc serious and rest poses (specs-r13.json)
        if os.path.exists(os.path.join(RAW, f'r13-mini-{c}-{v}.png')): JOBS.append((os.path.join(RAW, f'r13-mini-{c}-{v}.png'), f'mini-{c}-r13{v}', 'mini', os.path.join(RAW, f'r9-splash-{c}-c.png')))
    for t2 in ['r11s-mini-{}', 'r11s-mini-{}-b', 'r12s-mini-{}', 'r12s-mini-{}-b', 'r12-mini-{}']:
        if os.path.exists(os.path.join(RAW, t2.format(c) + '.png')): JOBS.append((os.path.join(RAW, t2.format(c) + '.png'), 'mini-' + c + '-' + t2.split('-')[0] + ('b' if t2.endswith('-b') else ''), 'mini', os.path.join(RAW, f'r9-splash-{c}-c.png')))
    for t2, sf in [('r10-mini-{}-b', 'r9-splash-{}-c.png'), ('r10s-mini-{}', 'r9-splash-{}-c.png')]:
        JOBS.append((os.path.join(RAW, t2.format(c) + '.png'), 'mini-' + c + '-' + t2.split('-')[0] + ('b' if t2.endswith('-b') else ''), 'mini', os.path.join(RAW, sf.format(c))))
    JOBS.append((os.path.join(RAW, f'r10-mini-{c}.png'), f'mini-{c}-r10', 'mini', os.path.join(RAW, f'r9-splash-{c}-c.png')))  # round 10
    JOBS.append((os.path.join(RAW, f'r8s-mini-{c}-medsplash-a.png'), f'mini-{c}-r8s', 'mini', os.path.join(RAW, f'r7-splash-{c}-med.png')))  # designer's swapped layout
# Final prompt tests (gen-final.mjs): every raw/final-sprites-*.png, with the splash panel cropped from the reference it was drawn from
# (cost.json's ref). FINAL_ONLY=1 cuts only these and writes frames8/meta-final.json, leaving meta.json for the earlier pages.
FINAL_ONLY = bool(os.environ.get('FINAL_ONLY'))
if FINAL_ONLY: JOBS = []
REFS = {e['tag']: e.get('ref') for e in json.load(open(os.path.join(HERE, 'cost.json'))) if e.get('ok')}
ONLY = set(filter(None, os.environ.get('ONLY', '').split(',')))  # v5/scripts/cut-unit-v2.py cuts just its sheets
for p in sorted(glob.glob(os.path.join(RAW, 'final-sprites-*.png'))):
    t = os.path.basename(p)[:-4]; ref = REFS.get(t)
    if not ref or (ONLY and t not in ONLY): continue
    crop = os.path.join(RAW, 'crop-' + ref)
    if not os.path.exists(crop): Image.open(os.path.join(RAW, ref)).convert('RGB').crop((6, 6, 762, 1018)).save(crop)
    cid, rest = t[len('final-sprites-'):].split('-', 1)
    JOBS.append((p, f'mini-{cid}-final_' + rest.replace('-', '_'), 'mini', crop))
for p, tag, style, splash_file in JOBS:
    NAMES = NAMES_BY['r12'] if tag.split('-')[2].startswith(('r13', 'final')) else NAMES_BY[tag.split('-')[2].rstrip('b') if tag.split('-')[2].startswith(('r10', 'r11', 'r12')) else tag.split('-')[2]]
    SRC[tag] = os.path.basename(p)
    rgb = np.array(Image.open(p).convert('RGB')); H, W = rgb.shape[:2]
    cm = cyan(rgb)
    r_, g_, b_ = [rgb[..., i].astype(int) for i in range(3)]
    line = cm | ((b_ > 150) & (g_ > 100) & (b_ - r_ > 50))  # the box lines and their blended fringe
    def runs(mask_1d, lo, hi, minw):  # intervals between line runs (the box interiors along one axis), with lo/hi as virtual lines
        idx = np.where(mask_1d)[0] + lo; edges = [lo] + list(idx) + [hi]; out = []
        for u, v in zip(edges, edges[1:]):
            if v - u - 1 >= minw: out.append((u + 1, v))
        return out
    has_splash = splash_file is None
    sx = 0; sbox = []
    if has_splash:  # the splash/sprite divider: the first mostly-line column past a fifth of the width
        cf = line.mean(0); cand = [x for x in range(int(W * 0.2), int(W * 0.6)) if cf[x] > 0.45]
        if not cand: print(tag, 'no splash divider'); continue
        sx = cand[0]
        while sx < W and cf[sx] > 0.2: sx += 1  # past the double line and the gap
        lx = [x for x in range(0, int(W * 0.1)) if cf[x] > 0.45]; l0 = (lx[-1] + 1) if lx else 0
        sbox = [(0, H, l0, cand[0])]
    rf = line[:, sx:].mean(1) > 0.3
    bands = runs(rf, -1, H, int(H * 0.15))
    boxes = []
    for (y0, y1) in bands:
        cfb = line[y0:y1, sx:].mean(0) > 0.3
        for (x0, x1) in runs(cfb, -1, W - sx, 60): boxes.append((y0, y1, x0 + sx, x1 + sx))
    def filled(b):
        y0, y1, x0, x1 = b; k = key(rgb[y0 + 4:y1 - 4, x0 + 4:x1 - 4]); k[line[y0 + 4:y1 - 4, x0 + 4:x1 - 4], 3] = 0
        return (k[..., 3] > 128).mean() > 0.01
    boxes = [b for b in boxes if filled(b)]
    if len(boxes) != len(NAMES): print(tag, 'found', len(boxes), 'boxes', boxes); continue
    # splash: everything left of the first box, trimmed to the figure
    if splash_file:
        srgb = np.array(Image.open(splash_file).convert('RGB')); sp = key(srgb)
    elif not sbox:  # the splash box's outer line was not closed: everything left of the sprite boxes
        left = min(b[2] for b in boxes) - 6; sp = key(rgb[8:-8, 8:left]); sp[cm[8:-8, 8:left], 3] = 0
    else:
        sy0, sy1, sx0, sx1 = sbox[0]; sp = key(rgb[sy0 + 10:sy1 - 10, sx0 + 10:sx1 - 10]); sp[line[sy0 + 10:sy1 - 10, sx0 + 10:sx1 - 10], 3] = 0
        sp[..., 3] = np.where(cyan(rgb[sy0 + 10:sy1 - 10, sx0 + 10:sx1 - 10]), 0, sp[..., 3])
    ys, xs = np.where(sp[..., 3] > 128)
    spi = Image.fromarray(sp[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    spi.resize((round(spi.width * 600 / spi.height), 600), Image.LANCZOS).save(os.path.join(OUT, f'{tag}-splash.webp'), quality=88)
    crops = []
    def inner(b):  # walk in from each side of the box until the rows/columns stop being line (cyan or its blended fringe)
        y0, y1, x0, x1 = b; line = cm | ((rgb[..., 2].astype(int) > 150) & (rgb[..., 1].astype(int) > 60) & (rgb[..., 0].astype(int) < 200))
        fy = lambda y: line[y, x0 + 20:x1 - 20].mean() > 0.3
        fx = lambda x: line[y0 + 20:y1 - 20, x].mean() > 0.3
        t = y0; bt = y1 - 1; l = x0; r = x1 - 1
        while t < y0 + 40 and (fy(t) or not fy(t) and t < y0 + 2): t += 1
        while bt > y1 - 40 and (fy(bt) or bt > y1 - 3): bt -= 1
        while l < x0 + 40 and (fx(l) or l < x0 + 2): l += 1
        while r > x1 - 40 and (fx(r) or r > x1 - 3): r -= 1
        return t + 3, bt - 2, l + 3, r - 2
    for b in boxes:
        y0, y1, x0, x1 = b[0] + 4, b[1] - 4, b[2] + 4, b[3] - 4
        c = key(rgb[y0:y1, x0:x1]); c[line[y0:y1, x0:x1], 3] = 0
        a = c[..., 3] > 128
        lab2, n2 = ndimage.label(ndimage.binary_dilation(a, iterations=2))  # drop specks
        if n2 > 1:
            sz = ndimage.sum(a, lab2, range(1, n2 + 1)); drop = [i + 1 for i, s in enumerate(sz) if s < sz.max() * 0.003]
            c[np.isin(lab2, drop), 3] = 0; a = c[..., 3] > 128
        ring = np.zeros(a.shape, bool); ring[:8] = ring[-8:] = True; ring[:, :8] = ring[:, -8:] = True
        cf = c[..., :3].astype(int)
        fringe = ring & (((cf[..., 2] - cf[..., 0] > 40) & (cf[..., 2] > 140)) | ((cf[..., 1] < 40) & (np.minimum(cf[..., 0], cf[..., 2]) - cf[..., 1] > 40)))
        c[fringe, 3] = 0; a = c[..., 3] > 128  # the box line's blended fringe (bluish) and dark magenta left on the ring
        lab3, n3 = ndimage.label(a); edge = 0
        if n3:
            sz = ndimage.sum(a, lab3, range(1, n3 + 1)); border = np.zeros(a.shape, bool); border[:3] = True; border[:, :3] = border[:, -3:] = True  # round 4: feet stand on the bottom line by design, so only top/left/right count
            for j in set(np.unique(lab3[border])) - {0}:
                if sz[j - 1] >= 0.005 * a.sum(): edge += int((lab3[border] == j).sum())
                else: c[lab3 == j, 3] = 0
            a = c[..., 3] > 128
        rows = np.where(a.sum(1) >= 4)[0]
        crops.append({'img': c, 'ground': int(rows.max()), 'top': int(rows.min()), 'edge': edge})
    figH = crops[0]['ground'] - crops[0]['top']
    for cr in crops:  # torso x: median opaque x in the chest band, measured up from this frame's ground
        a = cr['img'][..., 3] > 128; g = cr['ground']
        band = a[max(0, int(g - 0.85 * figH)):int(g - 0.55 * figH)]
        xs = np.where(band)[1]; cr['ax'] = float(np.median(xs)) if len(xs) else cr['img'].shape[1] / 2
    frames = []
    if style in PIX:
        th, ncol = PIX[style]; k = th / figH
        smalls = [np.array(Image.fromarray(cr['img']).resize((max(1, round(cr['img'].shape[1] * k)), max(1, round(cr['img'].shape[0] * k))), Image.BOX)).astype(np.float32) for cr in crops]
        opq = np.concatenate([s[..., :3][s[..., 3] > 110] for s in smalls])
        rng = np.random.default_rng(1); pal, _ = kmeans2(opq[rng.choice(len(opq), min(len(opq), 40000), replace=False)], ncol, minit='++', seed=1, iter=30)
        for i, (s, cr) in enumerate(zip(smalls, crops)):
            idx, _ = vq(s[..., :3].reshape(-1, 3), pal)
            out = np.dstack([np.clip(pal[idx].reshape(s.shape[0], s.shape[1], 3), 0, 255), np.where(s[..., 3] > 110, 255, 0)]).astype(np.uint8)
            Image.fromarray(out, 'RGBA').save(os.path.join(OUT, f'{tag}-{i}.png'))
            frames.append({'w': out.shape[1], 'h': out.shape[0], 'ax': cr['ax'] * k, 'cx': out.shape[1] / 2, 'gy': (cr['ground'] + 1) * k, 'edge': cr['edge']})
        fig = th
    else:
        k = min(1, SMOOTH_FIG / figH)
        for i, cr in enumerate(crops):
            im = Image.fromarray(cr['img']); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            im.save(os.path.join(OUT, f'{tag}-{i}.webp'), quality=88)
            frames.append({'w': im.width, 'h': im.height, 'ax': cr['ax'] * k, 'cx': im.width / 2, 'gy': (cr['ground'] + 1) * k, 'top': cr['top'] * k, 'edge': cr['edge']})
        fig = figH * k
    meta[tag] = {'src': SRC[tag], 'px': style in PIX, 'fig': fig, 'frames': frames}
    print(tag, 'boxes', len(crops), ', figH', figH, 'edge-touching frames:', [NAMES[i] for i, cr in enumerate(crops) if cr['edge'] > 0], [cr['edge'] for cr in crops])
json.dump(meta, open(os.path.join(OUT, 'meta-final.json' if FINAL_ONLY else 'meta.json'), 'w'), indent=1)
