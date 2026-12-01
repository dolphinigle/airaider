"""E-0429, the designer's round 2 on the sprite template: separators only (no outer border), each separator running its FULL length
with no gap (a row line edge to edge of the image, a cell line from row line to row line, or to the image edge), and each stand-in sample
filling its slot: scaled so it spans the cell from just under the top to the ground, centred, never wider than the cell, with the yellow
dashed head line at the standing samples' head top. The samples, their library and calibration are E-0211's (make-pose-template2.py's own
loading code is run read only, up to its drawing part); the drawing is new.
Equal cells (the designer's hard rules): the sheet is 1280x1008 (the edit is asked for that size; 1008 = 3 x 336 and a multiple of 16):
three cells of 332 px height with two 6 px separators between them (332 + 6 + 332 + 6 + 332), so every cell is exactly the same height
(166 px at the half size: 166 + 3 + 166 + 3 + 166 = 504). Columns: cells of 251 px (the last 252) with 6 px separators. No line along an
image edge. Every separator is drawn fresh from pixel 0 to the last pixel; the one exception is the cell line between the 4th and 5th
columns, which ends at the bottom row's top separator (the wide attack cell spans those two columns). Feet on the ground (the designer):
each sample's lowest opaque pixel sits on its cell's last row, i.e. on the separator below it or the image's bottom edge.
  python3 make-sep2-template.py <cm> [sep3]   -> templates/t-<cm>-sep2.png, or -sep3: E-0211's scale rule (each cell a 220 cm box, the
  head line at ground - height_cm x 332/220 px at full size, in every cell; the samples at that one scale, feet on the cell bottom) (640x504, half size as E-0213's) and prints the measurements
(The cm only picks E-0211's figure set as make-template.py does; at fill-the-slot every height draws the same.)"""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); E11 = glob.glob(os.path.join(HERE, '..', 'E-0211-*', 'make-pose-template2.py'))[0]
cm = sys.argv[1]; VAR = sys.argv[2] if len(sys.argv) > 2 else 'sep2'  # sep3: E-0211's 220 cm box, the head line at ground - cm x px-per-cm
src = open(E11).read(); src = src[:src.index('W, H, BOX_CM = 1280')]
sys.argv = ['make-pose-template2.py', 'smith', os.devnull, '--scale', '0.5', '--cm', cm]
G = {'__file__': os.path.abspath(E11), '__name__': 'e0211'}; exec(compile(src, E11, 'exec'), G)
pick, hair_top, STAND = G['pick'], G['hair_top'], G['STAND']
W, H, LW, CELL_H = 1280, 1008, 6, 332
TOPM = 6  # sep2: samples from 6 px under the cell top
PPC = CELL_H / 220  # sep3 (the coordinator's correction): E-0211's rule, every cell a fixed 220 cm box (BOX_CM), one px-per-cm for every merc
ROWS = [(r * (CELL_H + LW), r * (CELL_H + LW) + CELL_H) for r in range(3)]          # (top, bottom+1) of each cell row
XS = [0, 257, 514, 771, 1028]; CW = [251, 251, 251, 251, 252]                        # cell starts and widths; lines at 251, 508, 765, 1022
CYAN, YEL = (0, 255, 255, 255), (255, 255, 0, 255)
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); k = 0; meas = []
for r, (y0, y1) in enumerate(ROWS):
    spans = [(XS[c], XS[c] + CW[c]) for c in range(5)] if r < 2 else [(XS[c], XS[c] + CW[c]) for c in range(3)] + [(XS[3], W)]
    for x0, x1 in spans:
        wd = x1 - x0; top, ground = y0 + TOPM, y1 - 1  # ground: the cell's last row
        f, bh = pick[k]
        fa = np.asarray(f)[..., 3] > 40; fy = np.where(fa.any(1))[0]; ftop, fbot = int(fy.min()), int(fy.max())
        if VAR in ('free75', 'v76'):
            # the designer: "the sample unit should be so it with its head is roughly 75%": one scale for the sheet, a standing sample's hair
            # top at 75% of the cell height above the cell bottom; the other poses at that scale (E-0211's serious-figure rule); no shrinking
            sf, sbh = G['sf'], G['sbh']; sfa = np.asarray(sf)[..., 3] > 40; sbot = int(np.where(sfa.any(1))[0].max())
            s = 0.75 * CELL_H / (fbot - hair_top(f)) if k in STAND else (0.75 * CELL_H / (sbot - hair_top(sf))) * sbh / bh
            hy = None
        elif VAR == 'sep3':
            # E-0211's scale: a standing sample's hair top meets the head line at ground - height_cm * px-per-cm; the others keep the
            # straight-standing serious figure's scale with E-0211's head-size factors; any pose too wide for its cell is capped
            sf, sbh = G['sf'], G['sbh']; sfa = np.asarray(sf)[..., 3] > 40; sbot = int(np.where(sfa.any(1))[0].max())
            s = int(cm) * PPC / (fbot - hair_top(f)) if k in STAND else (int(cm) * PPC / (sbot - hair_top(sf))) * sbh / bh
            hy = round(ground - int(cm) * PPC)  # no shrinking (the coordinator): E-0211 only clamps the position, so a wide pose may overlap
        else:
            ht = hair_top(f) if k in STAND else ftop  # a standing sample fills from its hair top (the head line), the others from their top
            s = min((ground - top) / (fbot - ht), (wd - 12) / f.width)  # never wider than its cell
            hy = top
        f2 = f.resize((max(1, round(f.width * s)), max(1, round(f.height * s))), Image.LANCZOS)
        a = np.asarray(f2)[..., 3] > 40; ys, xs = np.where(a)
        px, py = round(x0 + wd / 2 - f2.width / 2), ground - int(ys.max())  # its lowest opaque row on the ground row
        if VAR in ('sep3', 'free75', 'v76'): px = min(max(px, x0 + 4), x1 - 4 - f2.width)  # E-0211's position clamp (when wider than the cell it ends past the left edge)
        im.paste(f2, (px, py), f2)
        meas.append({'cell': k, 'standing': k in STAND, 'cell_box': [x0, y0, x1, y1], 'sample_box': [px + int(xs.min()), py + int(ys.min()), px + int(xs.max()) + 1, py + int(ys.max()) + 1],
                     'height_fill': round((ys.max() - ys.min() + 1) / (y1 - y0), 3), 'width_fill': round((xs.max() - xs.min() + 1) / (x1 - x0), 3),
                     'scale_capped': bool(s == (wd - 12) / f.width), 'head_line_y_full': hy, 'hair_top_pct': round(100 * (ground - (py + (hair_top(f2) if k in STAND else int(ys.min())))) / CELL_H, 1),
                     'width_over_cell_px': max(0, int(xs.max() - xs.min() + 1) - wd),
                     'past_left_px': max(0, x0 - (px + int(xs.min()))), 'past_right_px': max(0, (px + int(xs.max()) + 1) - x1)})
        if wd < 300 and VAR not in ('free75', 'v76'):  # the head line in the narrow cells only, as E-0211 (not the wide attack cell); free75 has none
            for xx in range(x0 + 8, x1 - 8, 24): d.line((xx, hy, xx + 12, hy), fill=YEL, width=LW)
        k += 1
for r in range(2): d.rectangle((0, ROWS[r][1], W - 1, ROWS[r][1] + LW - 1), fill=CYAN)  # the row separators, edge to edge
for c in range(4):  # the cell lines: top edge to bottom edge, but the 4th one stops at the bottom row's top separator
    xv = XS[c] + CW[c]; d.rectangle((xv, 0, xv + LW - 1, (ROWS[2][0] - 1) if c == 3 else H - 1), fill=CYAN)
if VAR == 'v76':
    # D-1103 point 862 round (v76): the attack stand-in gets a short plain burst at its striking hand, in the stand-in's own colours, so the
    # model sees where the attack stops. Its size is Claude's: an 8-point star of radius 24 px (full size) centred on the stand-in's
    # rightmost point, so it ends at least 30 px inside the cell's right edge.
    m13 = meas[13]; x0c, y0c, x1c, y1c = m13['cell_box']; A_ = np.asarray(im)
    sub = A_[y0c:y1c, x0c:x1c, 3] > 40; ys_, xs_ = np.where(sub); xr = int(xs_.max()); yr = int(np.median(ys_[xs_ >= xr - 3]))
    cx, cy_ = x0c + xr, y0c + yr; R_ = min(24, x1c - 30 - cx)
    pts = [(cx + (R_ if i % 2 == 0 else R_ * 0.45) * np.cos(np.pi * i / 8), cy_ + (R_ if i % 2 == 0 else R_ * 0.45) * np.sin(np.pi * i / 8)) for i in range(16)]
    px_ = A_[y0c:y1c, x0c:x1c][sub][:, :3]; col = tuple(int(v) for v in np.median(px_, axis=0)) + (255,)
    d.polygon(pts, fill=col)
    meas[13]['burst'] = {'centre': [cx, cy_], 'radius': R_, 'right_end': cx + R_, 'clear_to_cell_right_px': x1c - 1 - (cx + R_), 'colour': list(col)}
im = im.resize((W // 2, H // 2), Image.NEAREST); out = os.path.join(HERE, 'templates', f't-{cm}-{VAR}.png'); im.save(out)
# measure on the saved template
A = np.asarray(im).astype(int); cy = (A[..., 2] > 150) & (A[..., 1] > 100) & (A[..., 2] - A[..., 0] > 50) & (A[..., 3] > 0)
def lines(mask, axis):
    res = []; prof = mask.sum(axis)
    for i in np.where(prof > 0.25 * mask.shape[axis])[0]:
        v = mask[:, i] if axis == 0 else mask[i]; idx = np.where(v)[0]
        res.append({'at': int(i), 'from': int(idx.min()), 'to': int(idx.max()), 'drawn_px': int(v.sum())})
    return res
info = {'template': os.path.relpath(out, HERE), 'size': list(im.size), 'vertical': lines(cy, 0), 'horizontal': lines(cy, 1),
        'outer_border_px': int(cy[0].sum() + cy[-1].sum() + cy[:, 0].sum() + cy[:, -1].sum()), 'samples_fullsize': meas}
json.dump(info, open(os.path.join(HERE, 'templates', f't-{cm}-{VAR}.json'), 'w'), indent=1)
json.dump(info, open(os.path.join(HERE, 'templates', f't-{cm}-{VAR}.json'), 'w'), indent=1)
print(json.dumps({k: v for k, v in info.items() if k not in ('samples_fullsize', 'cells_half_size')}))
print('fill (height, width):', [(m['cell'], m['height_fill'], m['width_fill']) for m in meas])
