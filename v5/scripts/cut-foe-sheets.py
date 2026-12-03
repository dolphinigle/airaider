# Cuts the foe sheets (one sheet per enemy type, drawn on the foe height template) into the files the GUI loads
# (public/img/units/foes/type/<slug>-<frame>.webp), and records each type in src/web/foe-art.json. Three layouts, told apart by their
# rows (two or three) and, for three rows, by the first row's boxes (four narrow ones: E-0393; two narrow and a wide one: E-0391):
#   E-0388 (D-1103 point 169), two rows of 512 px, each three narrow boxes and one wide box:
#     row 1: idle (base-1), idle-b (base-2), windup, attack (wide); row 2: hurt (damaged), corpse, cast-windup, cast (wide).
#     Every box stands for 330 cm (E-0388 make-template.py: from 3 px under the row's top to 12 px over its bottom), the figure drawn at
#     its height_cm.
#   E-0391 (D-1103 point 172), three rows of 341 px, each two narrow boxes and one wide box:
#     row 1: idle, windup, attack (wide); row 2: idle-b, cast-windup, cast (wide); row 3: hurt, victory, corpse (wide, lying full length).
#     Every box stands for 220 cm, as the mercs' (E-0211 make-template.py: 2 px under the row's top to 8 px over its bottom), the head
#     line at min(height_cm, 200): a taller figure is drawn to 2 m and cut at that size; foe-art.json gets its "scale" (height_cm / 200)
#     and the game enlarges the whole sprite by it, as it already enlarges a boss (E-0391: scaling it up in the cut pushed the drake's
#     tail and fire breath off the fixed canvas).
#   E-0393 (D-1103 point 174), three rows of 341 px of four 320 px units, the box and the line as E-0391:
#     row 1: idle, idle-b, hurt, cry (the battle cry), four narrow boxes; row 2: kneel (the injured base, alternating with idle for a
#     debuffed unit), windup, attack (wide); row 3: corpse (a narrow pile in the foe's slot), cast-windup, cast (wide).
# Each box maps to one canvas at the v3 mercs' scale (cut-unit-v3.py: 220 cm on 501 px), so foes and mercs share one scale in the GUI:
# 768 px tall (330 cm on 751 px, feet on GROUND), 640 wide (1280 for the wide boxes), the body on the narrow canvas's centre (a wide
# attack or cast keeps the body there, the reach running right; the wide corpse has its box's centre on the wide canvas's centre).
# The face is a square cut from the head of idle.
#   v76 (D-1222, E-0431, E-0433; docs/design/enemy-art.md section 5), chosen with --layout v76: 1280 x 1008, three rows of 332 px with
#     6 px cyan separators and no border; the E-0393 frames (row 1 idle, idle-b, hurt, cry; row 2 kneel, windup, attack (wide); row 3
#     corpse (narrow, curled), cast-windup, cast (wide)). No head line: the cells are the drawn cyan lines nearest the template's within
#     60 px (the third column line in row 1 only), the figure is server/unitart/cut.py's (alpha minus the line within 6 px of a side), and
#     the scale is the sheet's own: Haiku reads the idle cell's skull top and feet bottom on a px ruler (height_read, checked against the
#     idle's alpha box), px a cm = (feet - head) / height_cm. Every frame is cut at PPC px a cm (no cap; the tallest normal row is 235 cm)
#     and foe-arch.json gets "drawnCm" so the game scales by the read, not the alpha box. Reads are cached in --reads <dir>. Canvases
#     960 wide (1,600 for attack and cast), the body on x 480 (V76_CW).
#   python3 scripts/cut-foe-sheets.py <run> [<run> ...] [-- <slug> ...]   (from v5/; runs = E-0388 raw/<run>, later ones win)
#   options: --layout v76 (the v76 sheets; see above), --reads <dir> (v76: the Haiku height reads' cache), --poses <file.json> (v76: {slug:
#            {frame: pose line}}, so a standing frame whose pose kneels is not held to the idle's height)
#            --exp E-0391 (the experiment folder holding raw/<run> and specs.json; default E-0388)
#            --out <dir> (write the frames and foe-art.json there instead of the game's folders; also OUT_DIR)
#            --report <file.json> (the per-sheet measurements: boxes, head top against the head line, edges, background, each frame's
#            figure size and feet x, and the kneel frame against idle)
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.dirname(HERE); EXP = os.path.join(os.path.dirname(V5), 'experiments')
def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
old, v3 = load('cut-unit-sheets'), load('cut-unit-v3')
def load_ua():   # the merc v76 cutter (server/unitart/cut.py): masks, bands, edges, figure, ruler, the Haiku height read
    spec = importlib.util.spec_from_file_location('unitart_cut', os.path.join(V5, 'server', 'unitart', 'cut.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
# per layout: each row's (box count, last box wide), the frame names in reading order, the wide frames, what a box stands for, the
# template's row (px) and its top and ground margins, and the head line's cap (a taller figure is drawn to it; the game scales it up).
# Layouts with the same row count are tried in this order, the first whose rows all parse winning.
LAYOUTS = {
    'E-0388': dict(rows=[(4, True), (4, True)], names=['idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'cast-windup', 'cast'],
                   wide={'attack', 'cast'}, box_cm=330, row=512, top=3, bot=12, cap=None),
    'E-0393': dict(rows=[(4, False), (3, True), (3, True)],
                   names=['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast'],
                   wide={'attack', 'cast'}, box_cm=220, row=341, top=2, bot=8, cap=200),
    'E-0391': dict(rows=[(3, True), (3, True), (3, True)], names=['idle', 'windup', 'attack', 'idle-b', 'cast-windup', 'cast', 'hurt', 'victory', 'corpse'],
                   wide={'attack', 'cast', 'corpse'}, box_cm=220, row=341, top=2, bot=8, cap=200),
}
STANDING = ['idle', 'idle-b', 'windup', 'cast-windup', 'victory', 'cry']   # the frames whose head top should touch the line
CW, CH = 640, 768
GROUND = CH - 11                    # feet; a 330 cm box top lands 6 px under the canvas top
PPC = 501 / 220                     # the v3 mercs' px a cm

def row_boxes(cy, y0, y1, want, last_wide):
    """One row's boxes inside their cyan lines, or None: thresholds from strict to loose until the row gives `want` boxes, the last one
    wide (last_wide) or all about one width."""
    W = cy.shape[1]
    for th in (0.85, 0.7, 0.6, 0.5, 0.4):
        vl = v3.runs(cy[y0 + 20:y1 - 20].mean(0) > th)
        if not vl or vl[0][0] > 6: vl = [(-1, -1)] + vl
        if vl[-1][1] < W - 6: vl.append((W, W))
        row = [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
        if len(row) != want: continue
        ws = [b[2] - b[0] for b in row]
        if (ws[-1] > 1.5 * ws[0]) if last_wide else (max(ws) < 1.3 * min(ws)): return row
    return None

def boxes(rgb):
    """The boxes in reading order, (x0, y0, x1, y1) inside their cyan lines, and the layout's key. As cut-unit-v3.boxes: the row lines
    from strict thresholds to loose until two or three rows show; then the first layout with that many rows whose rows all parse."""
    cy = v3.cyan(rgb); H, W = cy.shape
    counts = {len(L['rows']) for L in LAYOUTS.values()}
    bands = []
    for th in (0.85, 0.7, 0.6, 0.5):
        hl = v3.runs(cy.mean(1) > th)
        if not hl or hl[0][0] > 6: hl = [(-1, -1)] + hl
        if hl[-1][1] < H - 6: hl.append((H, H))
        bands = [(hl[k][1] + 1, hl[k + 1][0]) for k in range(len(hl) - 1) if hl[k + 1][0] - hl[k][1] - 1 >= 150]
        if len(bands) in counts: break
    for key, L in LAYOUTS.items():
        if len(L['rows']) != len(bands): continue
        rows = [row_boxes(cy, y0, y1, want, lw) for (y0, y1), (want, lw) in zip(bands, L['rows'])]
        if all(r is not None for r in rows): return [b for r in rows for b in r], key
    return [], f'{len(bands)} rows, no layout fits'

def clean(arr, right_edge=True):
    """cut-unit-sheets.clean, but a wide box keeps blobs on its right edge: that is the picture's edge, where a spell or a thrown bomb
    lands, and nothing bleeds in from there."""
    a = arr[..., 3]
    lab, n = ndimage.label(ndimage.binary_dilation(a > 64, iterations=2), structure=np.ones((3, 3)))
    if n < 2: return arr
    sizes = ndimage.sum(a > 64, lab, range(1, n + 1)); big = sizes.max()
    edges = [lab[0], lab[-1], lab[:, 0]] + ([lab[:, -1]] if right_edge else [])
    edge = set(np.unique(np.concatenate(edges))) - {0}
    drop = [i + 1 for i, sz in enumerate(sizes) if sz < big * 0.004 or (i + 1 in edge and sz < big * 0.15)]
    out = arr.copy(); out[np.isin(lab, drop), 3] = 0
    return out

def yellow_line(rgb):
    """The y of the drawn yellow head line inside a box (the row with the most dash pixels), or None when the model left none."""
    f = rgb.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    yel = (r > 190) & (g > 150) & (b < 110) & (r - b > 110)
    rows = yel.sum(1); y = int(rows.argmax())
    return y if rows[y] >= rgb.shape[1] * 0.12 else None

def face(idle, cm):
    """A 256 px square from the head of the idle canvas: as wide as about 40% of the figure's height (the whole figure when it is
    short, under 150 cm), centred on the top fifth's mass."""
    a = idle[..., 3] > 128; ys, xs = np.where(a)
    top, bot = ys.min(), ys.max(); h = bot - top
    side = int(h * 1.05) if cm < 150 else int(h * 0.4)
    band = a[top:top + max(4, h // 5)]; bx = np.where(band)[1]
    cx = int(np.median(bx)) if len(bx) else idle.shape[1] // 2
    y0 = max(0, top - side // 12); x0 = max(0, min(idle.shape[1] - side, cx - side // 2))
    crop = Image.fromarray(idle[y0:y0 + side, x0:x0 + side], 'RGBA')
    sq = Image.new('RGBA', (side, side)); sq.paste(crop, (0, 0))
    return sq.resize((256, 256), Image.LANCZOS)

def cut(slug, sheet, cm, out_dir):
    rgb, alpha = old.load_sheet(sheet); bx, layout = boxes(rgb)
    if layout not in LAYOUTS: raise SystemExit(f'{slug}: {layout} in {sheet}')
    L = LAYOUTS[layout]; names, wide = L['names'], L['wide']
    if len(bx) != len(names): raise SystemExit(f'{slug}: {len(bx)} of {len(names)} boxes in {sheet}')
    line_cm = min(cm, L['cap']) if L['cap'] else cm
    up = cm / line_cm                                       # > 1 only for a figure drawn to the capped line
    report, meas, idle = [], {}, None
    R = L['row']; frac = (R - L['top'] - L['bot'] - 1) / R
    for (x0, y0, x1, y1), n in zip(bx, names):
        rh = y1 - y0; px_cm = rh * frac / L['box_cm']    # sheet px a cm
        s = PPC / px_cm                                  # the 2 m figure stays 2 m here; `up` goes to foe-art.json
        inner = rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]
        c = old.to_rgba(inner, None if alpha is None else alpha[y0 + 3:y1 - 3, x0 + 3:x1 - 3])
        band = np.zeros(c.shape[:2], bool); band[:6] = band[-6:] = True; band[:, :6] = band[:, -6:] = True
        c[v3.cyan(inner) & band, 3] = 0
        # the background check: the box's inner rim (6 to 16 px in) keys out mostly (80-100% on good sheets; E-0388's teal Spirits 2-3%)
        rim = np.zeros(c.shape[:2], bool); rim[6:16] = rim[-16:-6] = True; rim[:, 6:16] = rim[:, -16:-6] = True
        rim_clear = float((c[..., 3][rim] < 64).mean())
        yl = yellow_line(inner) if n not in wide else None
        c = clean(v3.unline(c), right_edge=n not in wide); a = c[..., 3] > 128
        if not a.any(): raise SystemExit(f'{slug}: box {n} is empty')
        ys, xs = np.where(a); feet = ys.max(); box_ground = (y1 - 3) - (y0 + 3) - L['bot'] * rh / R
        g = feet if abs(feet - box_ground) < 20 * rh / R else box_ground   # feet on the line snap to it; a floating figure stays up
        top = ys.min(); fh = max(1, g - top)
        # a drawn drop shadow under the feet comes out dark magenta, which the key leaves: magenta-hued pixels in the bottom band go
        f = c[..., :3].astype(int); r_, g_, b_ = f[..., 0], f[..., 1], f[..., 2]
        sh = (r_ - g_ > 30) & (b_ - g_ > 30) & (b_ > 0.6 * r_); sh[:int(g - 0.06 * fh)] = False
        c[sh, 3] = 0; a = c[..., 3] > 128
        if n == 'corpse' and n in wide:
            ax, cx0 = c.shape[1] / 2, CW                   # the lying body: its box's centre on the wide canvas's centre
        else:
            bnd = a[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.25 * fh))]
            if n in wide: bnd = bnd[:, :bnd.shape[1] // 2]   # the body is in the left half; the reach runs right
            bxs = np.where(bnd)[1]
            ax, cx0 = (float(np.median(bxs)) if len(bxs) else c.shape[1] / 4), CW / 2
        im = Image.fromarray(c, 'RGBA'); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CW if n in wide else CW, CH))
        cv.paste(im, (round(cx0 - ax * s), round(GROUND - g * s)), im)
        clip = np.asarray(cv)[..., 3]; edge = int((clip[:, :2] > 128).sum() + (clip[:, -2:] > 128).sum() + (clip[:2] > 128).sum())
        if edge: report.append(f'{n} touches the canvas edge ({edge} px)')
        if rim_clear < 0.5: report.append(f'{n}: background not clear ({rim_clear:.0%} of the rim clear)')
        # the head line the template asked for, in this box's px from its inner top: the ground less line_cm
        want = box_ground - line_cm * px_cm
        meas[n] = {'box': [int(x0), int(y0), int(x1), int(y1)], 'top': int(top), 'feet': int(feet), 'line_template': round(float(want), 1),
                   'line_drawn': None if yl is None else int(yl), 'rim_keyed': round(rim_clear, 3), 'canvas_edge_px': edge}
        if n in STANDING: meas[n]['head_vs_line'] = round(float(top - (yl if yl is not None else want)), 1)   # < 0: above the line
        ys, xs = np.where(a); fb = ys >= ys.max() - max(3, int(0.05 * (ys.max() - ys.min())))   # the figure's bottom 5%: its feet or base
        meas[n].update(size=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], feet_x=round(float(np.median(xs[fb])), 1),
                       mid_x=round(float(np.median(xs)), 1))
        if n == 'idle': idle = np.asarray(cv)
        cv.save(os.path.join(out_dir, f'{slug}-{n}.webp'), 'WEBP', quality=90, method=4)
    face(idle, cm).save(os.path.join(out_dir, f'{slug}-face.webp'), 'WEBP', quality=90, method=4)
    if 'kneel' in meas:   # the injured base alternates with idle: how far its top, feet and body move against idle's, in sheet px
        k, i = meas['kneel'], meas['idle']
        k['vs_idle'] = {'top': k['top'] - i['top'], 'feet_x': round(k['feet_x'] - i['feet_x'], 1), 'mid_x': round(k['mid_x'] - i['mid_x'], 1),
                        'height_share': round(k['size'][1] / i['size'][1], 2)}
    return report, {'layout': layout, 'rows': len(L['rows']), 'boxes': len(bx), 'line_cm': line_cm, 'scale': round(up, 3), 'frames': meas}

# v76: the template's separators, full size (E-0431 make-foe-template.py v76c, templates/t-foe-v76c.json)
V76_NAMES = ['idle', 'idle-b', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'cast-windup', 'cast']
V76_ROWS = [(332, 337), (670, 675)]; V76_COLS = [(315, 320), (636, 641), (958, 963)]; V76_MATCH = 60
V76_STAND = ['idle-b', 'cry', 'windup', 'cast-windup']   # standing frames, checked against the idle's height (a pose naming a knee aside)
# E-0433: the v76 canvases are wider than the E-0403 ones (640, 1280 with the body on x 320): 82 of the first 1,600 frames ran past the
# left edge (a back swing, a tail, a companion; median 86 px). The body stands on x 480 of 960, a wide frame 1,600 wide (1,120 px of reach);
# the actor aligns every frame by the idle's ground point in its own canvas (gx0), so a sheet's canvas size is its own.
V76_CW, V76_REACH = 960, 640

def cells_v76(ua, im):
    H, W = im.shape[:2]; cy, LN, AL = ua.masks(im)
    def match(tb, drawn, coverage):
        centre = lambda b: (b[0] + b[1]) / 2
        c = centre(tb)
        candidates = [b for b in drawn if abs(centre(b) - c) < V76_MATCH]
        if not candidates: return None
        near = min(candidates, key=lambda b: abs(centre(b) - c))
        # A faint parallel rim can be closer to the template than the solid separator.
        neighbours = [b for b in candidates if abs(centre(b) - centre(near)) <= 12]
        return max(neighbours, key=lambda b: (coverage[b[0]:b[1] + 1].max(), -abs(centre(b) - c)))
    horizontal = cy.mean(1)
    d_h = ua.bands(np.where(horizontal > 0.5)[0]); ry = []; lines = []
    for tb in V76_ROWS:
        b = match(tb, d_h, horizontal); ry.append(b or tb); lines.append({'row_line': list(tb), 'drawn': list(map(int, b)) if b else None})
    rows = [(0, ry[0][0]), (ry[0][1] + 1, ry[1][0]), (ry[1][1] + 1, H)]; cells = []
    for ri, (y0, y1) in enumerate(rows):
        vertical = cy[y0 + 10:y1 - 10].mean(0)
        d_v = ua.bands(np.where(vertical > 0.5)[0]); xs = []
        for tb in (V76_COLS if ri == 0 else V76_COLS[:2]):
            b = match(tb, d_v, vertical); xs.append(b or tb); lines.append({'row': ri, 'col_line': list(tb), 'drawn': list(map(int, b)) if b else None})
        ex = [0] + [x for b in xs for x in (b[0], b[1] + 1)] + [W]
        cells += [(ex[c], y0, ex[c + 1], y1) for c in range(0, len(ex), 2)]
    return cells, rows, lines, d_h, ua.border(cy), LN, AL

def figure_v76(ua, line, alpha, divider_edges, pixels=None):
    figure = ua.figure(line, alpha)
    # Some sheets paint a second cyan rule a few pixels inside each cell.
    # Extend the color mask only along an almost full-length straight rule.
    for side, rule in ((figure, line), (figure[::-1], line[::-1]),
                       (figure.T, line.T), (figure.T[::-1], line.T[::-1])):
        fringe = rule[6:12]
        for offset in np.flatnonzero(fringe.mean(1) >= .8):
            side[offset + 6] &= ~fringe[offset]
    # Some separators leave a grey strip. Clear it only where an empty row or
    # column separates it from the art within the narrow separator fringe.
    for side in (figure, figure.T, figure.T[::-1]):
        empty = np.flatnonzero(~side[:8].any(1))
        if len(empty): side[:empty[-1]] = False
    # A neutral antialiased remnant can survive the cyan mask along a divider.
    # Remove only detached straight components confined to its first two pixels.
    top, bottom, left, right = divider_edges
    if pixels is not None:
        # Weak teal residue can join the figure through antialiasing. Where no
        # opaque artwork enters the divider fringe, trim only a long teal trace.
        bands = ((top, figure, pixels), (bottom, figure[::-1], pixels[::-1]),
                 (left, figure.T, pixels.transpose(1, 0, 2)),
                 (right, figure.T[::-1], pixels.transpose(1, 0, 2)[::-1]))
        for divider, side, colors in bands:
            if not divider: continue
            r, g, b, a = colors[:21].astype(int).transpose(2, 0, 1)
            teal = (g - r >= 24) & (b - r >= 12)
            visible = side[:8]
            trace = visible & teal[:8]
            mostly_teal = np.count_nonzero(trace) >= .9 * np.count_nonzero(visible)
            weak_only = not np.any(visible & (a[:8] > 75))
            if ((weak_only or mostly_teal) and not np.any(visible & (a[:8] > 140))
                    and np.count_nonzero(trace.any(0)) >= 24):
                visible[trace] = False
            # A thicker trace is removable only with a visible gap to the art.
            fringe = side[:14]
            trace = fringe & teal[:14]
            separated = not np.any(side[14:21] & (a[14:21] > 50))
            if (separated and not np.any(fringe & (a[:14] > 180))
                    and np.count_nonzero(trace) >= .9 * np.count_nonzero(fringe)
                    and np.count_nonzero(trace.any(0)) >= 24):
                fringe[trace] = False
    height, width = figure.shape
    fringe = np.zeros_like(figure)
    if top: fringe[:2] = True
    if bottom: fringe[-2:] = True
    if left: fringe[:, :2] = True
    if right: fringe[:, -2:] = True
    perimeter = np.ones_like(figure)
    perimeter[3:-3, 3:-3] = False
    labels, _ = ndimage.label(figure, structure=np.ones((3, 3)))
    for label, bounds in enumerate(ndimage.find_objects(labels), 1):
        ys, xs = bounds
        tall = ys.stop - ys.start >= 24
        wide = xs.stop - xs.start >= 24
        vertical = tall and ((left and xs.stop <= 2) or (right and xs.start >= width - 2))
        horizontal = wide and ((top and ys.stop <= 2) or (bottom and ys.start >= height - 2))
        component = labels[bounds] == label
        frame = (ys.stop - ys.start >= .8 * height and xs.stop - xs.start >= .8 * width
                 and np.all(perimeter[bounds][component]))
        pale_divider = False
        soft_divider = False
        edge_trace = ((tall and ((left and xs.stop <= 6) or (right and xs.start >= width - 6)))
                      or (wide and ((top and ys.stop <= 6) or (bottom and ys.start >= height - 6))))
        pale_fringe = np.all(fringe[bounds][component])
        if pixels is not None and (pale_fringe or edge_trace):
            # Some rules fade to near-white cyan and turn a corner inside a cell.
            r, g, b, a = pixels[bounds][component].astype(int).T
            pale_divider = pale_fringe and np.mean((g >= 210) & (b >= 210) & (g - r >= 8) & (b - r >= 5)) >= .6
            soft_divider = edge_trace and np.mean((a <= 110) & (g - r >= 24) & (b - r >= 20)) >= .8
        if vertical or horizontal or frame or pale_divider or soft_divider:
            figure[bounds] &= ~component
    return figure

def cut_v76(slug, sheet, cm, out_dir, reads, pose_lines=None, no_ai=False):
    ua = load_ua(); im = np.asarray(Image.open(sheet).convert('RGBA')); H, W = im.shape[:2]
    cells, rows, lines, d_h, bcy, LN, AL = cells_v76(ua, im); report, meas, figs = [], {}, {}
    for (x0, y0, x1, y1), n in zip(cells, V76_NAMES):
        c = im[y0:y1, x0:x1]
        f = figure_v76(ua, LN[y0:y1, x0:x1], AL[y0:y1, x0:x1], (y0 > 0, y1 < H, x0 > 0, x1 < W), c)
        ys, xs = np.where(f)
        if not len(ys): raise SystemExit(f'{slug}: cell {n} is empty')
        e = ua.edges(f); figs[n] = (c, f)
        meas[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'clear': ua.ok(e), 'feet_gap_px': int(c.shape[0] - 1 - ys.max()),
                   'alpha_top': int(ys.min()), 'alpha_bottom': int(ys.max()), 'alpha_height_px': int(ys.max() - ys.min() + 1)}
        if not meas[n]['clear']: report.append(f'{n} touches its cell ({e})')
    fi = meas['idle']
    stand = {n: round(100 * meas[n]['alpha_height_px'] / fi['alpha_height_px'], 1) for n in V76_STAND
             if not (pose_lines and any(w in (pose_lines.get(n) or '').lower() for w in ('knee', 'kneel', 'crouch')))}
    idle = figs['idle'][0].copy(); idle[..., 3] = np.where(figs['idle'][1], idle[..., 3], 0)
    os.makedirs(reads, exist_ok=True); rp = os.path.join(reads, f'{slug}-read.json')
    if no_ai:
        rd = os.path.join(reads, slug); os.makedirs(rd, exist_ok=True)
        read = ua.height_read(idle, fi, cm, rd, True)
    elif os.path.exists(rp): read = json.load(open(rp))
    else:
        rd = os.path.join(reads, slug); os.makedirs(rd, exist_ok=True)
        tries = []   # Haiku's ruler read varies (E-0433's demo: 2 of 4 first reads out of the idle's alpha box): up to three asks, the first good
        for _ in range(3):
            read = ua.height_read(idle, fi, cm, rd, False); tries.append(read.get('answer'))
            if read['source'] != 'alpha': break
        read['asks'] = tries; json.dump(read, open(rp, 'w'), indent=1, default=float)
    if read['source'] == 'alpha': report.append(f"scale from the idle's alpha box ({read.get('why_alpha')})")
    s = PPC / read['px_per_cm'] * cm / read.get('height_cm', cm); clip = []; fit = float('inf')
    for n in V76_NAMES:
        c, f = figs[n]; c = c.copy(); c[..., 3] = np.where(f, c[..., 3], 0); ys, xs = np.where(f); g = int(ys.max()); fh = max(1, g - int(ys.min()))
        bnd = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n in ('attack', 'cast'): bnd = bnd[:, :bnd.shape[1] // 2]   # the body is in the left half; the reach runs right
        bxs = np.where(bnd)[1]; ax = float(np.median(bxs)) if len(bxs) else c.shape[1] / 2
        width = V76_CW + V76_REACH if n in ('attack', 'cast') else V76_CW
        # Scale down the whole set if a pose needs more room on the fixed canvas.
        # A few spare pixels cover resize rounding and the antialiased fringe.
        distances = (ax - int(xs.min()), int(xs.max()) - ax, g - int(ys.min()))
        margins = (V76_CW / 2 - 5, width - V76_CW / 2 - 5, GROUND - 5)
        fit = min([fit, *(m / d for m, d in zip(margins, distances) if d > 0)])
        img = Image.fromarray(c, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
        cv = Image.new('RGBA', (width, CH)); cv.paste(img, (round(V76_CW / 2 - ax * s), round(GROUND - g * s)), img)
        ce = ua.edges(np.asarray(cv)[..., 3] > 40); meas[n]['canvas_edges_px'] = ce
        if any(v > 3 for v in ce.values()): clip.append(n)
        if n == 'idle': idle_cv = np.asarray(cv)
        cv.save(os.path.join(out_dir, f'{slug}-{n}.webp'), 'WEBP', quality=90, method=4)
    if clip: report.append('cut off at the canvas edge: ' + ', '.join(clip))
    face(idle_cv, cm).save(os.path.join(out_dir, f'{slug}-face.webp'), 'WEBP', quality=90, method=4)
    off = {n: v for n, v in stand.items() if not 90 <= v <= 110}
    if off: report.append('standing frames off the idle height: ' + ', '.join(f'{n} {v}%' for n, v in off.items()))
    if len(d_h) != 2: report.append(f'{len(d_h)} row lines drawn, 2 expected')
    sb = {k: v for k, v in bcy.items() if v > 10}
    if sb: report.append('a cyan border: ' + ', '.join(f'{k} {v}%' for k, v in sb.items()))
    m = {'layout': 'v76', 'rows': 3, 'boxes': len(cells), 'scale': 1, 'drawn_cm': cm, 'row_heights': [y1 - y0 for y0, y1 in rows], 'lines': lines,
         'lines_matched': sum(l['drawn'] is not None for l in lines), 'border_cyan_pct': bcy, 'read': {k: read.get(k) for k in ('source', 'skull_top_px', 'feet_bottom_px', 'alpha_top_px', 'alpha_bottom_px', 'px_per_cm', 'why_alpha')},
         'cut_scale': round(s, 4), 'fit_scale': min(fit, s), 'standing_vs_idle_pct': stand, 'canvas_clip': clip, 'frames': meas, 'frames_clear': sum(v['clear'] for v in meas.values())}
    return report, m

def opt(args, name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default

if __name__ == '__main__':
    args = sys.argv[1:]
    exp_id = opt(args, '--exp', 'E-0388'); out_arg = opt(args, '--out'); rep_file = opt(args, '--report')
    layout = opt(args, '--layout'); reads = opt(args, '--reads'); poses_file = opt(args, '--poses')   # v76: reads cache; poses {slug: {frame: pose line}}
    run_names = args[:args.index('--')] if '--' in args else args; only = args[args.index('--') + 1:] if '--' in args else []
    EXPDIR = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith(exp_id + '-')))
    # a folder of its own: the type slugs Eldritch and Unknown are also the old family sheets' file names
    OUT = out_arg or os.environ.get('OUT_DIR') or os.path.join(V5, 'public', 'img', 'units', 'foes', 'type')
    META = os.path.join(OUT, 'foe-art.json') if out_arg else os.path.join(V5, 'src', 'web', 'foe-art.json')
    specs = {k: v for k, v in json.load(open(os.path.join(EXPDIR, 'specs.json'))).items() if not k.startswith('_')}
    src = {}
    for run in run_names:
        for p in glob.glob(os.path.join(EXPDIR, 'raw', run, '*-sheet.png')): src[os.path.basename(p)[:-len('-sheet.png')]] = p
    meta = json.load(open(META)) if os.path.exists(META) else {}
    poses = json.load(open(poses_file)) if poses_file else None
    os.makedirs(OUT, exist_ok=True); full = {}
    for slug in sorted(only or src):
        sp = specs[slug]
        try:
            if layout == 'v76': rep, m = cut_v76(slug, src[slug], sp['height_cm'], OUT, reads or os.path.join(EXPDIR, 'raw', 'reads'), (poses or {}).get(slug))
            else: rep, m = cut(slug, src[slug], sp['height_cm'], OUT)
        except SystemExit as e: print(slug, 'FAILED', e); full[slug] = {'failed': str(e)}; continue
        meta[slug] = {'type': sp['type'], 'cm': sp['height_cm'], **({'scale': m['scale']} if m['scale'] != 1 else {}), **({'drawnCm': m['drawn_cm']} if m.get('drawn_cm') else {})}
        full[slug] = {'type': sp['type'], 'cm': sp['height_cm'], **m, 'notes': rep}
        print(slug, 'ok', f"{m['layout']} layout, {m['rows']} rows, {m['boxes']} boxes, scale x{m['scale']}", '; '.join(rep))
    json.dump(dict(sorted(meta.items())), open(META, 'w'), indent=1); open(META, 'a').write('\n')
    if rep_file: json.dump(full, open(rep_file, 'w'), indent=1); open(rep_file, 'a').write('\n')
