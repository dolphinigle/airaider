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
#   python3 scripts/cut-foe-sheets.py <run> [<run> ...] [-- <slug> ...]   (from v5/; runs = E-0388 raw/<run>, later ones win)
#   options: --exp E-0391 (the experiment folder holding raw/<run> and specs.json; default E-0388)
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

def opt(args, name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default

if __name__ == '__main__':
    args = sys.argv[1:]
    exp_id = opt(args, '--exp', 'E-0388'); out_arg = opt(args, '--out'); rep_file = opt(args, '--report')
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
    os.makedirs(OUT, exist_ok=True); full = {}
    for slug in sorted(only or src):
        sp = specs[slug]
        try: rep, m = cut(slug, src[slug], sp['height_cm'], OUT)
        except SystemExit as e: print(slug, 'FAILED', e); full[slug] = {'failed': str(e)}; continue
        meta[slug] = {'type': sp['type'], 'cm': sp['height_cm'], **({'scale': m['scale']} if m['scale'] != 1 else {})}
        full[slug] = {'type': sp['type'], 'cm': sp['height_cm'], **m, 'notes': rep}
        print(slug, 'ok', f"{m['layout']} layout, {m['rows']} rows, {m['boxes']} boxes, scale x{m['scale']}", '; '.join(rep))
    json.dump(dict(sorted(meta.items())), open(META, 'w'), indent=1); open(META, 'a').write('\n')
    if rep_file: json.dump(full, open(rep_file, 'w'), indent=1); open(rep_file, 'a').write('\n')
