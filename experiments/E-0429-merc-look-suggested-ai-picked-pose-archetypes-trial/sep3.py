"""E-0429, the sep3 round (D-1210; the designer accepted the sep3 template, D-1103 point 854): cut, check and copy for display.
  python3 sep3.py splash <merc ...>   the round-2 splash+faces image raw/sep/<merc>-sep2.png (one vertical separator, three between the faces)
  python3 sep3.py sheet <merc ...>    the sheet raw/art/<merc>-sep3-sheet.png drawn on templates/t-<cm>-sep3.png
  python3 sep3.py files <merc ...>    verify the display copies themselves (out/, out/raw/)
Tags are "<merc>-sep3". Results go to looks/<merc>-sep3.json "sep3". Lines are found in the image (cyan runs), the sheet's compared with
the template json's; the figure is alpha > 40 minus the cyan of the separators and the yellow of the head lines. A crop "touches" a side
when more than 3 px of figure lie on its outer 2 px (the bottom is allowed: feet on the ground, the faces' chests).
Display copies are RGBA lossless webp, nothing flattened: out/<tag>-splash.webp (the splash cut by its alpha box), out/<tag>-faces.webp
(the four faces, each cut by its alpha box and centred on a 256 px square, in a row with 8 px gaps), out/<tag>-strip.webp (the 14 frames in
sheet order, each cropped to its figure's width, feet on one line, at the read's scale), out/raw/<tag>-raw.webp (the splash+faces image as
drawn), out/raw/<tag>-sheet.webp (the sheet as drawn)."""
import json, os, sys
import numpy as np
from PIL import Image
from common import *
CUT = os.path.join(HERE, 'raw', 'cut'); OUT = os.path.join(HERE, 'out'); os.makedirs(os.path.join(OUT, 'raw'), exist_ok=True)
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
GROUND, PPC_CANVAS = 501, 2.2773  # the cut canvas: 220 cm on 501 px, feet on row 501 (cut-unit-v3.py, E-0422), so the read's line formula holds


def masks(im):
    r, g, b, a = [im[..., i].astype(int) for i in range(4)]
    return (b > 150) & (g > 100) & (b - r > 50) & (a > 40), (r > 190) & (g > 150) & (b < 110) & (r - b > 110) & (a > 40), a > 40


def bands(idx):
    out = []
    for x in idx:
        if out and x - out[-1][-1] == 1: out[-1].append(int(x))
        else: out.append([int(x)])
    return [(q[0], q[-1]) for q in out]


def edges(m):
    return {'top': int(m[:2].sum()), 'bottom': int(m[-2:].sum()), 'left': int(m[:, :2].sum()), 'right': int(m[:, -2:].sum())}


def ok(e): return e['top'] <= 3 and e['left'] <= 3 and e['right'] <= 3


def look(merc):
    p = os.path.join(HERE, 'looks', f'{merc}-sep3.json')
    return p, (json.load(open(p)) if os.path.exists(p) else json.load(open(os.path.join(HERE, 'looks', merc + '.json'))))


def save(arr, path): Image.fromarray(arr.astype(np.uint8), 'RGBA').save(path, 'WEBP', lossless=True, exact=True); return os.path.relpath(path, HERE)


def square(img, m, side_px=256):
    ys, xs = np.where(m); side = max(ys.max() - ys.min(), xs.max() - xs.min()) + 13; cy, cx = (ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2
    src = img.copy(); src[..., 3] = np.where(m, src[..., 3], 0); sq = np.zeros((side, side, 4), np.uint8); sy, sx = cy - side // 2, cx - side // 2
    H, W = m.shape; y0, x0, y1, x1 = max(0, sy), max(0, sx), min(H, sy + side), min(W, sx + side)
    sq[y0 - sy:y1 - sy, x0 - sx:x1 - sx] = src[y0:y1, x0:x1]
    return np.asarray(Image.fromarray(sq, 'RGBA').resize((side_px, side_px), Image.LANCZOS))


def splash(merc, src_v='sep2', tag_v='sep3'):
    tag = f'{merc}-{tag_v}'; src = os.path.join(HERE, 'raw', 'sep', f'{merc}-{src_v}.png')
    im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]; cy, yel, a = masks(im)
    vb = [b for b in bands(np.where(cy.mean(0) > 0.5)[0]) if 0.55 * W < b[0] < 0.9 * W]
    res = {'source': os.path.relpath(src, HERE), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1)}
    if len(vb) != 1: res['error'] = f'{len(vb)} vertical separators'; return res
    v0, v1 = vb[0]; right = cy[:, v1 + 1:]
    hb = bands(np.where(right.mean(1) > 0.5)[0])
    col = lambda x: np.where(cy[:, x])[0]; row = lambda y: np.where(cy[y, v1 + 1:])[0] + v1 + 1
    res['lines'] = {'vertical': {'px': [v0, v1], 'width': v1 - v0 + 1, 'from_y': int(col(v0).min()), 'to_y': int(col(v0).max()), 'last_y': H - 1},
                    'horizontal': [{'px': [y0, y1], 'width': y1 - y0 + 1, 'from_x': int(row(y0).min()), 'to_x': int(row(y0).max()), 'last_x': W - 1} for y0, y1 in hb]}
    near = np.zeros_like(cy); near[:, max(0, v0 - 6):v1 + 7] = True
    for y0, y1 in hb: near[max(0, y0 - 6):y1 + 7, v0:] = True
    fig = a & ~(cy & near)
    # the splash: left of the separator
    L = fig[:, :v0]; e = edges(L); ys, xs = np.where(L)
    res['splash'] = {'crop': [0, 0, v0, H], 'edges_px': e, 'pass': ok(e) and e['bottom'] <= 3,
                     'margins_px': {'top': int(ys.min()), 'bottom': int(H - 1 - ys.max()), 'left': int(xs.min()), 'right_to_separator': int(v0 - 1 - xs.max())}}
    p = 8; crop = im[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(v0, xs.max() + p + 1)].copy()
    cm_ = fig[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(v0, xs.max() + p + 1)]; crop[..., 3] = np.where(cm_, crop[..., 3], 0)
    res['splash']['file'] = save(crop, os.path.join(OUT, f'{tag}-splash.webp')); save(crop, os.path.join(CUT, f'{tag}-splash.webp'))
    # the faces: between the horizontal separators, right of the vertical one
    ys_ = [0] + [y for b in hb for y in (b[0], b[1])] + [H - 1]
    cells = [(0, hb[0][0])] + [(hb[i][1] + 1, hb[i + 1][0] if i + 1 < len(hb) else H) for i in range(len(hb))] if hb else []
    res['faces'] = {}; sq = []
    for k, (y0, y1) in enumerate(cells[:4]):
        m = fig[y0:y1, v1 + 1:]; e = edges(m); yy, xx = np.where(m)
        res['faces'][FACES[k]] = {'crop': [v1 + 1, y0, W, y1], 'part_w_h': [W - v1 - 1, y1 - y0], 'squareness_w_over_h': round((W - v1 - 1) / (y1 - y0), 3),
                                  'edges_px': e, 'pass': ok(e), 'space_above_px': int(yy.min()) if len(yy) else None}
        if len(yy): s = square(im[y0:y1, v1 + 1:], m); sq.append(s); save(s, os.path.join(CUT, f'{tag}-{FACES[k]}.webp'))
    res['faces_found'] = len(cells)
    row_ = np.zeros((256, 256 * 4 + 24, 4), np.uint8)
    for i, s in enumerate(sq): row_[:, i * 264:i * 264 + 256] = s
    res['faces_file'] = save(row_, os.path.join(OUT, f'{tag}-faces.webp'))
    res['raw_file'] = save(im, os.path.join(OUT, 'raw', f'{tag}-raw.webp'))
    res['pass'] = res['splash']['pass'] and len(cells) == 4 and all(f['pass'] for f in res['faces'].values())
    return res


def splash_gaps(merc, v='v76'):
    """D-1213: one vertical separator, the faces stacked with gaps (no lines). Splash left of the line (alpha box); faces right of it split by
    empty-row gaps (or, when they touch, at the three largest gaps between their shapes); each face's own box is measured for squareness."""
    from scipy import ndimage
    tag = f'{merc}-{v}'; src = os.path.join(HERE, 'raw', 'sep', f'{tag}.png'); im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]; cy, yel, a = masks(im)
    vb = [b for b in bands(np.where(cy.mean(0) > 0.5)[0]) if 0.55 * W < b[0] < 0.9 * W]
    res = {'source': os.path.relpath(src, HERE), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1)}
    if len(vb) != 1: res['error'] = f'{len(vb)} vertical separators'; return res
    v0, v1 = vb[0]; col = np.where(cy[:, v0])[0]
    right_cy = cy[:, v1 + 1:]; stray = bands(np.where(right_cy.mean(1) > 0.3)[0])
    res['lines'] = {'vertical': {'px': [v0, v1], 'width': v1 - v0 + 1, 'from_y': int(col.min()), 'to_y': int(col.max()), 'last_y': H - 1, 'asked_x': W - 256},
                    'horizontal_in_faces_column': [list(b) for b in stray], 'border_cyan_pct': {k: round(100 * float(x.mean()), 1) for k, x in {'top': cy[:2], 'bottom': cy[-2:], 'left': cy[:, :2], 'right': cy[:, -2:]}.items()}}
    near = np.zeros_like(cy); near[:, max(0, v0 - 6):v1 + 7] = True; fig = a & ~(cy & near)
    L = fig[:, :v0]; e = edges(L); ys, xs = np.where(L)
    res['splash'] = {'edges_px': e, 'pass': ok(e) and e['bottom'] <= 3, 'margins_px': {'top': int(ys.min()), 'bottom': int(H - 1 - ys.max()), 'left': int(xs.min()), 'right_to_separator': int(v0 - 1 - xs.max())}}
    p = 8; crop = im[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(v0, xs.max() + p + 1)].copy()
    cm_ = fig[max(0, ys.min() - p):ys.max() + p + 1, max(0, xs.min() - p):min(v0, xs.max() + p + 1)]; crop[..., 3] = np.where(cm_, crop[..., 3], 0)
    res['splash']['file'] = save(crop, os.path.join(OUT, f'{tag}-splash.webp')); save(crop, os.path.join(CUT, f'{tag}-splash.webp'))
    R = fig[:, v1 + 1:]; RW = R.shape[1]
    bands_ = [b for b in bands(np.where(R.any(1))[0]) if b[1] - b[0] > 40]; how = 'empty-row gaps'
    if len(bands_) != 4:
        lab, n = ndimage.label(R); objs = ndimage.find_objects(lab); sz = ndimage.sum(R, lab, range(1, n + 1))
        big = sorted([o for o, s_ in zip(objs, sz) if s_ > 300], key=lambda o: o[0].start)
        prof = R.sum(1); cand = []
        for k in range(1, 4):  # the thinnest row near each quarter
            lo, hi = int(H * (k / 4 - 0.08)), int(H * (k / 4 + 0.08)); y = lo + int(np.argmin(prof[lo:hi])); cand.append(y)
        cuts = [0] + cand + [H]; bands_ = [(cuts[i], cuts[i + 1] - 1) for i in range(4)]; how = 'thinnest rows near the quarters (faces touching)'
    res['faces_split'] = {'how': how, 'bands': [list(map(int, b)) for b in bands_], 'gaps_px': [int(bands_[i + 1][0] - bands_[i][1] - 1) for i in range(len(bands_) - 1)]}
    res['faces'] = {}; sq = []
    for k, (y0, y1) in enumerate(bands_[:4]):
        m = np.zeros_like(R); m[y0:y1 + 1] = R[y0:y1 + 1]; yy, xx = np.where(m)
        e = {'top': int(m[:2].sum()), 'right': int(m[:, -2:].sum()), 'separator': int(m[:, :2].sum()), 'bottom': int(m[-2:].sum())}
        w, h = int(xx.max() - xx.min() + 1), int(yy.max() - yy.min() + 1)
        res['faces'][FACES[k]] = {'box_w_h': [w, h], 'squareness_w_over_h': round(w / h, 3), 'edges_px': e, 'pass': e['top'] <= 3 and e['right'] <= 3 and e['separator'] <= 3 and (k == 3 or e['bottom'] <= 3),
                                  'rows': [int(y0), int(y1)]}
        s_ = square(im[:, v1 + 1:], m); sq.append(s_); save(s_, os.path.join(CUT, f'{tag}-{FACES[k]}.webp'))
    row_ = np.zeros((256, 256 * 4 + 24, 4), np.uint8)
    for i, s_ in enumerate(sq): row_[:, i * 264:i * 264 + 256] = s_
    res['faces_file'] = save(row_, os.path.join(OUT, f'{tag}-faces.webp')); res['raw_file'] = save(im, os.path.join(OUT, 'raw', f'{tag}-raw.webp'))
    res['faces_clear'] = sum(f['pass'] for f in res['faces'].values()); res['pass'] = res['splash']['pass'] and res['faces_clear'] == 4
    return res


def sheet(merc):
    """Cells from the template json's separators (the half-size template x 2), matched to the lines drawn in the sheet; each frame checked,
    cut onto the 512-tall canvas (220 cm on 501 px, feet on 501), the head-line drift measured, then the E-0422 read (cut_read.py)."""
    import cut_read
    pth, L = look(merc); tag = merc + '-sep3'; sp = L.get('spec_drawn') or L['spec']; cm = sp['height_cm']
    T = json.load(open(os.path.join(HERE, 'templates', f't-{cm}-sep3.json'))); TW, TH = T['size']
    src = os.path.join(HERE, 'raw', 'art', f'{tag}-sheet.png'); im = np.asarray(Image.open(src).convert('RGBA')); H, W = im.shape[:2]
    fx, fy = W / TW, H / TH; cy, yel, a = masks(im)
    t_h = bands(sorted({h['at'] for h in T['horizontal']})); t_v = bands(sorted({v['at'] for v in T['vertical']}))
    t_vto = {b: max(v['to'] for v in T['vertical'] if b[0] <= v['at'] <= b[1]) for b in t_v}
    d_h = bands(np.where(cy.mean(1) > 0.5)[0]); res = {'source': os.path.relpath(src, HERE), 'size': [W, H], 'transparent_pct': round(100 * float((im[..., 3] < 10).mean()), 1)}
    def match(tb, drawn, scale):  # the drawn band nearest the template's (scaled) band
        c = (tb[0] + tb[1] + 1) / 2 * scale
        best = min(drawn, key=lambda b: abs((b[0] + b[1]) / 2 - c)) if drawn else None
        return best if best and abs((best[0] + best[1]) / 2 - c) < 40 else None  # a drawn line within 40 px of the template's
    lines = {'horizontal': [], 'vertical': []}; rows_y = []
    for tb in t_h:
        b = match(tb, d_h, fy)
        lines['horizontal'].append({'template_px': [round(tb[0] * fy), round((tb[1] + 1) * fy) - 1], 'drawn_px': list(b) if b else None,
                                    'from_x': int(np.where(cy[b[0]])[0].min()) if b else None, 'to_x': int(np.where(cy[b[0]])[0].max()) if b else None})
        rows_y.append(b if b else (round(tb[0] * fy), round((tb[1] + 1) * fy) - 1))
    rows = [(0, rows_y[0][0]), (rows_y[0][1] + 1, rows_y[1][0]), (rows_y[1][1] + 1, H)]
    res['row_heights'] = [y1 - y0 for y0, y1 in rows]
    cells = []
    for ri, (y0, y1) in enumerate(rows):
        band = cy[y0 + 10:y1 - 10]; d_v = bands(np.where(band.mean(0) > 0.5)[0])
        xs = []
        for tb in t_v:
            if ri == 2 and t_vto[tb] < TH - 10: continue  # the attack cell's line stops at the bottom row (the template's own extent)
            b = match(tb, d_v, fx); xs.append(b if b else (round(tb[0] * fx), round((tb[1] + 1) * fx) - 1))
            if ri == 0: lines['vertical'].append({'template_px': [round(tb[0] * fx), round((tb[1] + 1) * fx) - 1], 'drawn_px': list(b) if b else None,
                                                   'from_y': int(np.where(cy[:, b[0]])[0].min()) if b else None, 'to_y': int(np.where(cy[:, b[0]])[0].max()) if b else None})
        edges_x = [0] + [x for b in xs for x in (b[0], b[1] + 1)] + [W]
        for c in range(0, len(edges_x), 2): cells.append((edges_x[c], y0, edges_x[c + 1], y1))
    res['lines'] = lines; res['cells_found'] = len(cells)
    res['border_cyan_pct'] = {k: round(100 * float(v.mean()), 1) for k, v in {'top': cy[:2], 'bottom': cy[-2:], 'left': cy[:, :2], 'right': cy[:, -2:]}.items()}
    ppc = (rows[0][1] - rows[0][0]) / 220  # px per cm in the sheet: a cell is a 220 cm box (D-1210, E-0211)
    frames = {}; cut_report = []
    for (x0, y0, x1, y1), n in zip(cells, NAMES):
        c = im[y0:y1, x0:x1].copy(); ccy, cyel, ca = masks(c)
        near = np.zeros_like(ccy); near[:6] = near[-6:] = True; near[:, :6] = near[:, -6:] = True
        f = ca & ~(ccy & near) & ~cyel
        e = edges(f); ys, xs_ = np.where(f); hh = y1 - y0
        yy = np.where(cyel.sum(1) > 10)[0]
        tl = hh - 1 - cm * ppc  # the template's head line in this cell, at the unit's height above the cell bottom
        frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'pass': ok(e), 'feet_gap_px': int(hh - 1 - ys.max()) if len(ys) else None,
                     'drawn_head_line_y': round(float(yy.mean()), 1) if len(yy) else None, 'template_head_line_y': round(tl, 1),
                     'head_line_drift_cm': round((tl - float(yy.mean())) / ppc, 1) if len(yy) else None,
                     'figure_top_over_template_line_cm': round((tl - ys.min()) / ppc, 1) if len(ys) else None}
        # onto the cut canvas: one scale, 220 cm on 501 px, feet (the lowest figure row) on row 501, the torso on the canvas centre
        rgba = c.copy(); rgba[..., 3] = np.where(f, rgba[..., 3], 0); s = GROUND / (220 * ppc)
        g = int(ys.max()) if len(ys) else hh - 1; top = int(ys.min()) if len(ys) else 0; fh = g - top
        bandm = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n == 'attack': bandm = bandm[:, :bandm.shape[1] // 2]
        bx = np.where(bandm)[1]; ax = float(np.median(bx)) if len(bx) else c.shape[1] / 2
        img = Image.fromarray(rgba, 'RGBA'); img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
        CW = 640; cv = Image.new('RGBA', (2 * CW if n == 'attack' else CW, 512)); cv.paste(img, (round(CW / 2 - ax * s), round(GROUND - g * s)), img)
        cv.save(os.path.join(CUT, f'{tag}-{n}.webp'), 'WEBP', lossless=True, exact=True)
        ce = edges(np.asarray(cv)[..., 3] > 128)
        if any(v > 3 for v in ce.values()): cut_report.append(f'{n} touches the canvas edge {ce}')
    res['frames'] = frames; res['frames_pass'] = sum(v['pass'] for v in frames.values()); res['canvas_report'] = cut_report
    dr = [v['head_line_drift_cm'] for v in frames.values() if v['head_line_drift_cm'] is not None]
    res['head_line_drift_cm'] = {'mean': round(float(np.mean(dr)), 1) if dr else None, 'max_abs': round(float(np.max(np.abs(dr))), 1) if dr else None, 'cells_with_line': len(dr)}
    res['idle_top_over_line_cm'] = frames['idle']['figure_top_over_template_line_cm']
    # the E-0422 read (Luna medium, the idle head on a ruler), checked as D-1208; the canvas line formula holds (220 cm on 501 px)
    L['sep3'] = L.get('sep3', {}) | {'sheet': res}; json.dump(L, open(pth, 'w'), indent=1)
    M = {m['id']: m for m in json.load(open(os.path.join(HERE, 'mercs.json')))}
    read(tag, M[merc], cut_read)
    return res


def read(tag, m, cut_read):
    import re, time
    import cost
    R = cut_read.R; G0 = cut_read.G0; pth, L = look(tag.split('-')[0]); sp = L.get('spec_drawn') or L['spec']
    group = [(r, os.path.join(CUT, f'{tag}-{r}.webp')) for r in G0]
    mont = os.path.join(HERE, 'raw', 'reads', f'{tag}-g0.jpg'); rul = os.path.join(HERE, 'raw', 'reads', f'{tag}-ruler.jpg')
    R.fx.montage(group, mont); R.ruler_image(group[0][1], rul)
    text = R.prompt_for(G0, cut_read.hint(m)).replace('Answer with only JSON:', R.RULER + '\n\nAnswer with only JSON:', 1)
    rp = os.path.join(HERE, 'raw', 'reads', tag + '.json')
    if os.path.exists(rp): d = json.load(open(rp))
    else:
        cost.guard(0.005, 'read ' + tag); os.environ['EFFORT'] = 'medium'; t0 = time.time()
        raw, tin, tout, u = R.ask_openai_n('luna', [mont, rul], text); usd = (tin * 0.10 + tout * 0.50) / 1e6
        cost.add(run='read', tag=tag, model='gpt-6-luna', effort='medium', usage=u, seconds=round(time.time() - t0, 1), cost=round(usd, 6))
        d = {'answer': json.loads(re.search(r'\{[\s\S]*\}', raw).group(0)), 'usd': round(usd, 6), 'seconds': round(time.time() - t0, 1)}; json.dump(d, open(rp, 'w'), indent=1)
    a = d['answer']; cm = sp['height_cm']; line = GROUND - cm * PPC_CANVAS
    skull = a.get('skull_top'); stand = next((c.get('stand') for c in a.get('cells', []) if c.get('cell') == 'idle'), None)
    stand_px = stand[1] * 512 if isinstance(stand, list) and len(stand) == 2 else None
    al = np.asarray(Image.open(group[0][1]).convert('RGBA'))[..., 3] > 40; ground = int(np.where(al.any(1))[0].max())
    num = isinstance(skull, (int, float)); ok_line = num and abs(skull - line) / PPC_CANVAS <= 30; ok_c = num and stand_px is not None and abs(skull - stand_px) / PPC_CANVAS <= 12
    used = skull if ok_line and ok_c else line
    L['sep3']['scale'] = {'height_cm': cm, 'template_line_px': round(line, 1), 'skull_top_read_px': skull, 'idle_stand_px': None if stand_px is None else round(stand_px, 1),
                          'kept': bool(ok_line and ok_c), 'read_vs_line_cm': round((line - skull) / PPC_CANVAS, 1) if num else None,
                          'why': 'agrees with its coarse read and the line' if ok_line and ok_c else ('no read' if not num else 'over 30 cm off the line' if not ok_line else 'over 12 cm off its own coarse read'),
                          'ground_px': ground, 'scale': round(cm * PPC_CANVAS / (ground - used), 4), 'usd': d['usd']}
    json.dump(L, open(pth, 'w'), indent=1)


def display(merc):
    pth, L = look(merc); tag = merc + '-sep3'; k = L['sep3'].get('scale', {}).get('scale', 1.0)
    frames, s = [], 0.75 * k
    for n in NAMES:
        im = Image.open(os.path.join(CUT, f'{tag}-{n}.webp')).convert('RGBA'); a = np.asarray(im)[..., 3] > 20
        xs = np.where(a.any(0))[0]; x0, x1 = max(0, xs.min() - 12), min(im.width, xs.max() + 13)
        im = im.crop((x0, 0, x1, im.height)); frames.append(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS))
    Hh = max(f.height for f in frames); Ww = sum(f.width for f in frames) + 16 * (len(frames) - 1); strip = Image.new('RGBA', (Ww, Hh)); x = 0
    for f in frames: strip.paste(f, (x, Hh - f.height)); x += f.width + 16
    strip.save(os.path.join(OUT, f'{tag}-strip.webp'), 'WEBP', lossless=True, exact=True)
    Image.open(os.path.join(HERE, 'raw', 'art', f'{tag}-sheet.png')).convert('RGBA').save(os.path.join(OUT, 'raw', f'{tag}-sheet.webp'), 'WEBP', lossless=True, exact=True)


def files(merc):
    """The display copies themselves: mode, size, alpha share, edge touches (the splash and strip frames: none but the bottom)."""
    tag = merc + '-sep3'; out = {}
    for name in [f'{tag}-splash.webp', f'{tag}-faces.webp', f'{tag}-strip.webp', f'raw/{tag}-raw.webp', f'raw/{tag}-sheet.webp']:
        p = os.path.join(OUT, name); im = Image.open(p); A = np.asarray(im.convert('RGBA')); a = A[..., 3] > 40
        out[name] = {'mode': im.mode, 'size': list(im.size), 'lossless': im.info.get('lossless'), 'transparent_pct': round(100 * float((A[..., 3] < 10).mean()), 1),
                     'edges_px': edges(a)}
    pth, L = look(merc); L['sep3']['display_files'] = out; json.dump(L, open(pth, 'w'), indent=1)
    return out


if __name__ == '__main__':
    mode, mercs = sys.argv[1], sys.argv[2:]
    for merc in mercs:
        if mode == 'splash-v76':
            r = splash_gaps(merc); json.dump({'v76_splash': r}, open(os.path.join(HERE, 'looks', f'{merc}-v76-splash.json'), 'w'), indent=1)
            print(json.dumps({'merc': merc, 'pass': r.get('pass'), 'lines': r.get('lines'), 'splash': {k: v for k, v in r['splash'].items() if k != 'file'},
                              'faces_split': r['faces_split'], 'faces': {k: (v['box_w_h'], v['squareness_w_over_h'], v['pass'], v['edges_px']) for k, v in r['faces'].items()}}))
        elif mode == 'splash-sq':  # the square-faces variant (raw/sep/<merc>-sq.png), its results in looks/<merc>-sq.json
            r = splash(merc, 'sq', 'sq'); json.dump({'sq': r}, open(os.path.join(HERE, 'looks', f'{merc}-sq.json'), 'w'), indent=1)
            print(json.dumps({'merc': merc, 'pass': r.get('pass'), 'lines': r.get('lines'), 'splash': {k: v for k, v in r['splash'].items() if k != 'file'},
                              'faces': {k: (v['part_w_h'], v['squareness_w_over_h'], v['pass'], v['edges_px'], v['space_above_px']) for k, v in r['faces'].items()}}))
        elif mode == 'splash':
            r = splash(merc); pth, L = look(merc); L['sep3'] = L.get('sep3', {}) | {'splash': r}; json.dump(L, open(pth, 'w'), indent=1)
            print(json.dumps({'merc': merc, 'pass': r.get('pass'), 'lines': r.get('lines'), 'splash': {k: v for k, v in r['splash'].items() if k != 'file'},
                              'faces': {k: (v['pass'], v['edges_px'], v['space_above_px']) for k, v in r['faces'].items()}}))
        elif mode == 'sheet':
            r = sheet(merc); display(merc); pth, L = look(merc)
            print(json.dumps({'merc': merc, 'rows': r['row_heights'], 'cells': r['cells_found'], 'lines': r['lines'], 'border_cyan_pct': r['border_cyan_pct'],
                              'frames_pass': r['frames_pass'], 'fails': {k: v['edges_px'] for k, v in r['frames'].items() if not v['pass']},
                              'feet_gaps': {k: v['feet_gap_px'] for k, v in r['frames'].items()}, 'head_line_drift_cm': r['head_line_drift_cm'],
                              'per_cell_drift_cm': {k: v['head_line_drift_cm'] for k, v in r['frames'].items()}, 'idle_top_over_line_cm': r['idle_top_over_line_cm'],
                              'canvas_report': r['canvas_report'], 'scale': L['sep3'].get('scale')}))
        else:
            print(merc, json.dumps(files(merc)))
