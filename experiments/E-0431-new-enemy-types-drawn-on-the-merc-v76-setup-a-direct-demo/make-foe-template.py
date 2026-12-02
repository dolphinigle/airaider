"""E-0431: the enemy sheet template on the merc v76 rules (D-1210, D-1214; E-0429 make-sep2-template.py VARIANT v76), on the enemy box
layout of E-0393/E-0401 (cut-foe-sheets.py layout 'E-0393'): three equal rows; row 1 four narrow cells (idle, idle-b, hurt, cry); rows 2
and 3 two narrow cells and one wide cell (kneel, windup, attack; corpse, cast-windup, cast).
  python3 make-foe-template.py   -> templates/t-foe-v76.png (640x504, half size) and templates/t-foe-v76.json (the measurements)
Geometry (full size 1280x1008, as D-1214): cells 332 px tall with 6 px row separators (332 + 6 + 332 + 6 + 332 = 1008); columns 315, 315,
316 and 316 px with 6 px separators (lines at x 315, 636, 958); the wide cell spans the last two columns and their separator (642-1279,
638 px). Separators only: no line on an image edge; the two left cell lines run top to bottom, the third (x 958) only through row 1, to the
row separator it meets. Stand-ins: E-0211's unarmed library (lib-v1, sheets A and B, its calib.json), loaded by running E-0211's
make-pose-template2.py read only up to its drawing part, as E-0429 does. One scale for the sheet: a standing stand-in's hair top at 75% of
the cell height above the cell bottom; the other poses at the straight-standing serious figure's scale with E-0211's head-size factors;
every stand-in's lowest opaque row on its cell's last row (feet on the bottom). A short burst (an 8-point star, radius 24 px at full size,
D-1214's) at the rightmost point of each wide cell's stand-in.
Claude's choices (flagged in the README): the column widths; which library figure stands in each enemy cell (below); the wide cells'
stand-in centred at 40% of the cell width so the body stands in the left half; the burst on both wide cells (attack and cast)."""
import glob, json, os, sys
VARIANT = sys.argv[1] if len(sys.argv) > 1 else 'v76'   # 'v76b' (round 2, D-1222): no burst; the corpse stand-in idle A laid flat on its back
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); E11 = glob.glob(os.path.join(HERE, '..', 'E-0211-*', 'make-pose-template2.py'))[0]
src = open(E11).read(); src = src[:src.index('W, H, BOX_CM = 1280')]
_argv = sys.argv; sys.argv = ['make-pose-template2.py', 'smith', os.devnull, '--scale', '0.5', '--cm', '185']
G = {'__file__': os.path.abspath(E11), '__name__': 'e0211'}; exec(compile(src, E11, 'exec'), G)
A, B, hair_top, sf, sbh = G['A'], G['B'], G['hair_top'], G['sf'], G['sbh']
W, H, LW, CELL_H = 1280, 1008, 6, 332
ROWS = [(r * (CELL_H + LW), r * (CELL_H + LW) + CELL_H) for r in range(3)]   # (top, bottom+1)
XS, CW = [0, 321, 642, 964], [315, 315, 316, 316]                             # cell lines at 315, 636, 958
NAMES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']
# enemy cell -> library figure (sheet, index), standing?: E-0211 sheet A is 0 idle A, 1 idle B, 5 serious (arms folded), 6 hurt, 12 wind-up
# (crouched, fist back), 13 attack (lunging punch); sheet B 0 kneeling on one knee, 6 knocked down onto one knee, 7 standing, arms crossed.
PICK = {'idle': ('A', 0, True), 'idle-b': ('A', 1, True), 'hurt': ('A', 6, False), 'cry': ('A', 5, True), 'kneel': ('B', 0, False),
        'windup': ('A', 12, False), 'attack': ('A', 13, False), 'corpse': ('B', 6, False), 'cast-windup': ('B', 7, True), 'cast': ('A', 13, False)}
WIDE = {'attack', 'cast'}
CYAN = (0, 255, 255, 255)
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); meas = []
sfa = np.asarray(sf)[..., 3] > 40; sbot = int(np.where(sfa.any(1))[0].max())
cells = []
for r, (y0, y1) in enumerate(ROWS):
    spans = [(XS[c], XS[c] + CW[c]) for c in range(4)] if r == 0 else [(XS[0], XS[0] + CW[0]), (XS[1], XS[1] + CW[1]), (XS[2], W)]
    cells += [(x0, y0, x1, y1) for x0, x1 in spans]
for name, (x0, y0, x1, y1) in zip(NAMES, cells):
    sheet, i, standing = PICK[name]; f, bh = (A if sheet == 'A' else B)[i]
    lying = VARIANT in ('v76b', 'v76c') and name == 'corpse'
    if lying and VARIANT == 'v76b': f, bh, standing = A[0][0], A[0][1], True; sheet, i = 'A', '0 lying'   # idle A at the standing scale, then turned onto its back below
    ROT = 90
    if lying and VARIANT == 'v76c':   # round 3 (point 884): a curled figure, from CORPSE="<sheet><index>,<degrees>" (default B6 turned clockwise: Haiku's pick of 8 candidates as the most curled, E-0431 round 3)
        cs, ROT = os.environ.get('CORPSE', 'B6,-90').split(','); ROT = int(ROT); sheet, i = cs[0], int(cs[1:]); f, bh = (A if sheet == 'A' else B)[i]; standing = False
        sheet, i = sheet, f'{i} turned {ROT}'
    fa = np.asarray(f)[..., 3] > 40; fbot = int(np.where(fa.any(1))[0].max())
    s = 0.75 * CELL_H / (fbot - hair_top(f)) if standing else (0.75 * CELL_H / (sbot - hair_top(sf))) * sbh / bh
    f2 = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
    if lying: f2 = f2.rotate(ROT, expand=True)   # 90 = counter-clockwise: head to the left
    a = np.asarray(f2)[..., 3] > 40; ys, xs = np.where(a); wd = x1 - x0
    cxf = (xs.min() + xs.max() + 1) / 2
    px = round(x0 + (0.4 if name in WIDE else 0.5) * wd - cxf); py = (y1 - 1) - int(ys.max())   # lowest opaque row on the cell's last row
    px = min(max(px, x0 + 4 - int(xs.min())), x1 - 4 - int(xs.max()) - 1)
    im.paste(f2, (px, py), f2)
    m = {'cell': name, 'figure': f'{sheet}{i}', 'standing': standing, 'cell_box': [x0, y0, x1, y1],
         'sample_box': [px + int(xs.min()), py + int(ys.min()), px + int(xs.max()) + 1, py + int(ys.max()) + 1]}
    sb = m['sample_box']
    m.update({'height_pct_of_cell': round(100 * (sb[3] - sb[1]) / CELL_H, 1),
              'hair_top_pct': round(100 * ((y1 - 1) - (py + hair_top(f2))) / CELL_H, 1) if standing and not lying else None,
              'feet_gap_px': (y1 - 1) - (sb[3] - 1), 'clear_left_px': sb[0] - x0, 'clear_right_px': x1 - sb[2], 'clear_top_px': sb[1] - y0})
    meas.append(m)
for r in range(2): d.rectangle((0, ROWS[r][1], W - 1, ROWS[r][1] + LW - 1), fill=CYAN)                     # row separators, edge to edge
for c in range(3):
    xv = XS[c] + CW[c]; d.rectangle((xv, 0, xv + LW - 1, (ROWS[0][1] - 1) if c == 2 else H - 1), fill=CYAN)  # the third stops at row 1's separator
# the short burst at each wide stand-in's rightmost point, in the stand-in's own median colour (E-0429 v76)
A_ = np.asarray(im)
for m in meas:
    if m['cell'] not in WIDE or VARIANT in ('v76b', 'v76c'): continue
    x0c, y0c, x1c, y1c = m['cell_box']; sub = A_[y0c:y1c, x0c:x1c, 3] > 40
    # only the stand-in: cyan lines are outside the cell box, so the alpha inside it is the figure
    ys_, xs_ = np.where(sub); xr = int(xs_.max()); yr = int(np.median(ys_[xs_ >= xr - 3]))
    cx, cy_ = x0c + xr, y0c + yr; R_ = min(24, x1c - 30 - cx)
    pts = [(cx + (R_ if k % 2 == 0 else R_ * 0.45) * np.cos(np.pi * k / 8), cy_ + (R_ if k % 2 == 0 else R_ * 0.45) * np.sin(np.pi * k / 8)) for k in range(16)]
    col = tuple(int(v) for v in np.median(A_[y0c:y1c, x0c:x1c][sub][:, :3], axis=0)) + (255,)
    d.polygon(pts, fill=col)
    m['burst'] = {'centre': [cx, cy_], 'radius': R_, 'right_end': cx + R_, 'clear_to_cell_right_px': x1c - 1 - (cx + R_), 'colour': list(col)}
os.makedirs(os.path.join(HERE, 'templates'), exist_ok=True)
im = im.resize((W // 2, H // 2), Image.NEAREST); out = os.path.join(HERE, 'templates', f't-foe-{VARIANT}.png'); im.save(out)
# measure the saved template (half size): every cyan line's position and extent, the border, the rows
Ah = np.asarray(im).astype(int); cy = (Ah[..., 2] > 150) & (Ah[..., 1] > 100) & (Ah[..., 2] - Ah[..., 0] > 50) & (Ah[..., 3] > 0)
def lines(mask, axis):
    res = []
    for i in np.where(mask.sum(axis) > 0.25 * mask.shape[axis])[0]:
        v = mask[:, i] if axis == 0 else mask[i]; idx = np.where(v)[0]
        res.append({'at': int(i), 'from': int(idx.min()), 'to': int(idx.max()), 'drawn_px': int(v.sum())})
    return res
alpha = Ah[..., 3] > 40
info = {'template': os.path.relpath(out, HERE), 'size': list(im.size), 'full_size': [W, H], 'cells_full': dict(zip(NAMES, cells)),
        'row_heights_full': [y1 - y0 for y0, y1 in ROWS], 'vertical_half': lines(cy, 0), 'horizontal_half': lines(cy, 1),
        'outer_border_cyan_px_half': int(cy[0].sum() + cy[-1].sum() + cy[:, 0].sum() + cy[:, -1].sum()),
        'non_cyan_alpha_on_outer_2px_half': {'top': int((alpha & ~cy)[:2].sum()), 'left': int((alpha & ~cy)[:, :2].sum()), 'right': int((alpha & ~cy)[:, -2:].sum()),
                                              'bottom': int((alpha & ~cy)[-2:].sum())},
        'samples_full': meas}
json.dump(info, open(os.path.join(HERE, 'templates', f't-foe-{VARIANT}.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in info.items() if k != 'samples_full'}))
for m in meas: print(m)
