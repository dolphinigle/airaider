"""D-1215, D-1214, D-1213 (docs/design/unit-redraw.md section 4 steps 6-9): one regenerate's cut, code checks and read, run by
server/unitart.ts as a subprocess (the prototype only: the real game ports this off Python). A port of E-0429's free.py (cells_of, the
figure, the ruler and the Haiku idle read, the canvas) and sep3.py (masks, bands, edges, ok, square, splash_gaps without its dead scipy code).

  python3 cut.py <rundir> <heightCm> [--no-ai] [--no-fx] [--hint <text>] [--part all|splash|sheet]

Reads <rundir>/splash.png (the splash and four faces; 1024x1024, the faces on flat magenta since point 1997, on their own alpha before) and <rundir>/sheet.png (the 14 frames, 1280x1008, drawn on t-v76.png).
Writes into <rundir>: u-splash.webp, u-face{,-happy,-serious,-shocked}.webp (256x256), u-<frame>.webp (640x512, the attack 1280x512;
2.2773 px a cm, the lowest figure row on y 501; a part with nothing drawn gets a blank file and a flag), idle-ruler.jpg, u.fx.json
and u-overlay.jpg (tools/fx-read.py's checks and writer), report.json.
D-1103 point 1568: ONE vision call reads the height (the idle on its ruler) and the effects (tools/fx-read.py's montages of the
frames); a failed, refused or unreadable call is no failure (point 1567): the height from the idle's outline, no u.fx.json (no effects).
  --no-ai   no vision call: the height falls back to the idle's alpha box (or UNITART_READ), no effects
  --no-fx   no effects read: the one call reads the height only
  --part faces   only the four faces cut again from splash.png (D-1103 point 940: older runs' faces, no other file touched).
  --part splash  the splash and faces only (D-1103 point 915's "Redraw look and splash"): cut and code checks, no AI call;
                 needs only splash.png. --part sheet: the sprite frames only ("Redraw poses and sprites"): needs only sheet.png, the
                 splash and faces webps are the caller's. Default all.
  UNITART_READ=<json file>  a canned height read ({"answer_raw": "..."} or {"skull_top", "feet_bottom"}) in place of the height part
The call's prompt, model, tokens and time go into the report (read.call) for the AI log.
Prints "STEP <n> <label>" (n 1-4) as it goes. Exits 0 with a report; non-zero only when an image is missing or no cells are found."""
import base64, io, json, os, re, shutil, subprocess, sys, tempfile, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.normpath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(REPO, 'tools'))
from art_vision import MODEL as LUNA_MODEL, read_luna_bytes, use_luna
# This file is also imported by the offline cutter via its installed path.
sys.path.insert(0, HERE)
from splash_panel import (OPAQUE_PANEL, SOLID_ALPHA, layout as panel_layout, painted_crop, portrait_foreground,
                          proof as panel_proof, raster as panel_raster, run_mode as splash_mode)
sys.path.pop(0)
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
STAND = ['idle-b', 'leisure', 'serious', 'celebrate', 'work', 'work-b', 'walk', 'walk-b']  # E-0211's standing cells, the idle's peers
GROUND, PPC_CANVAS, CW, CH = 501, 2.2773, 640, 512  # the cut canvas: 220 cm on 501 px, feet on row 501 (cut-unit-v3.py, E-0422)
# t-v76.png's separators at half size (640x504; t-v76.json): row lines, column lines and how far down each column line runs
T_SIZE = (640, 504)
T_ROWS = [(166, 168), (335, 337)]
T_COLS = [((125, 127), 503), ((254, 256), 503), ((382, 384), 503), ((511, 513), 337)]  # the last stops at the bottom row (the wide attack cell)
# v6's sheet (E-0646 layout 2; D-1103 point 2455), under the game's file names: angry is `serious`, surprised `hurt`; sad and talk are new. Idle and
# rest have one picture: their second frame is a breath, made from it
V6_NAMES = ['idle', 'sad', 'leisure', 'rest', 'hurt', 'serious', 'talk', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
V6_STAND, V6_BREATH = ['talk', 'walk', 'walk-b'], {'idle': 'idle-b', 'rest': 'rest-b'}
V6_FX = [['idle', 'sad', 'windup', 'attack', 'hurt', 'celebrate'], ['walk', 'walk-b', 'work', 'work-b', 'rest', 'leisure', 'talk']]
V6_COLS = [[((x / 2, (x + 5) / 2), 503) for x in xs] for xs in ((216, 434, 670, 986), (216, 434, 684, 982), (240, 486, 792))]
MATCH_PX = 40          # a drawn line is the template's when within 40 px (D-1214; the model moves them by up to 26)
TOUCH_PX = 3           # a side is touched when more than 3 px of figure lie on its outer 2 px (D-1214)
BORDER_PCT = 10        # a border line: an outer 2 px side more than 10% cyan (the separators that end at an edge give 1-3%)
STAND_BAND = (90, 110) # a standing frame's height against the idle's, in %
READ_OFF_PX = 20       # the height read is kept when the feet are within 20 px of the idle's alpha bottom, the head within 20 px above
HEAD_BELOW = 0.15      # its alpha top and at most 15% of its alpha height below it (horns, ears, a crest lie above the skull; Hedran: 22 px),
HEAD_WIDE = 0.10       # or within 20 px of the first row a head wide (10% of the alpha height): a polearm held up stands above the head

ASK = """The image shows one game character sprite (a standing idle pose) on a grey background, with a ruler on both sides: a tick every 5 px and a number every 25 px, the numbers counting px from the top of the sprite's frame.
Give two ruler readings, each to 5 px:
- "skull_top": the ruler number at the top of the character's head: the skull with the hair lying on it counted; not ears, horns, a hat's or helmet's crest, a plume, spikes, hair sticking straight up, or anything held up.
- "feet_bottom": the ruler number at the bottom of the feet (the soles), where the character stands.
Answer with only JSON: {"skull_top": 0, "feet_bottom": 0}"""
ASK_SYSTEM = 'You locate points on game character sprites and answer with JSON only.'
CHECK_SYSTEM = 'You check game art against layout rules and answer plainly.'
ANSWER = '\nAnswer with only JSON: {"answers": [{"q": 1, "yes": true, "why": "<one short sentence saying what you see>"}, ...]}, one entry per question.'
# E-0429 raw/haiku-v76-splash.json's five questions, for one image
SPLASH_Q = ("The image is a character's splash art on the left and four face portraits in a column on the right, on a plain mid-grey background (the grey is where the image is transparent). The layout rules: one vertical cyan line from top to bottom with the faces column on its right about a quarter of the image wide; the four faces stacked with clear empty gaps between them and no lines; each face a square portrait; no border around the image and no box around any part; every face's whole head and hair inside, touching no line or edge except a chest at the bottom; the splash figure touching no line and no edge. Answer each with yes or no and one short sentence:",
            [('Is there exactly one cyan line (vertical), with no other cyan lines, no border and no boxes?', 'one cyan line only'),
             ('Are the four faces separated by clear empty gaps (not touching each other)?', 'faces apart'),
             ('Is each face portrait about square (as wide as it is tall)?', 'faces square'),
             ("Is every face's whole head and hair inside, clear of the cyan line and the image edges?", 'faces whole'),
             ('Does the splash figure stay clear of the cyan line and the image edges?', 'splash clear of edges')])
# E-0429 haiku-free-read.py's six questions, rewritten for one character (its sixth compared two characters' heights)
SHEET_Q = ("Image 1 is a character's sprite sheet; image 2 is the same character's frames cut out and laid side by side in a strip at one scale. Everything is on a plain mid-grey background, which is where the images are transparent. Answer each with yes or no and one short sentence saying what you see.",
           [('Image 1: are the cyan lines only separators between cells (no border around the image, no box around any cell), each running all the way to the image edge or to another cyan line?', 'separators only'),
            ('Image 1: does every figure, weapon and effect stay inside its cell, touching no cyan line and no image edge (feet on the bottom edge allowed)? Name the cells that break this.', 'everything inside its cell'),
            ("Image 1: does every figure stand with its feet on its cell's bottom edge, not floating above it?", 'feet on the ground'),
            ('Image 1: is the character drawn at one consistent size in every frame (the standing frames equally tall)?', 'one size throughout'),
            ('Image 2: in the strip, are the standing frames the same height?', 'standing frames equal'),
            ('Image 2: is every frame whole, with no part of the figure cut off?', 'nothing cut off')])


def step(n, label): print(f'STEP {n} {label}', flush=True)


def grow(m, r):
    """m widened by r px up, down, left and right."""
    out = m.copy()
    for d in range(1, r + 1):
        out[d:] |= m[:-d]; out[:-d] |= m[d:]; out[:, d:] |= m[:, :-d]; out[:, :-d] |= m[:, d:]
    return out


def masks(im):
    """cyan (the separators, as sep3 finds them), line (cyan with the line's darker anti-aliased teal edge within 3 px of it: removed from
    a figure next to a line, as the fringe column beside a separator otherwise reads as figure, m702's live splash; a teal figure away
    from any line stays figure), alpha."""
    r, g, b, a = [im[..., i].astype(int) for i in range(4)]
    cy = (b > 150) & (g > 100) & (b - r > 50) & (a > 40)
    # the line's anti-aliased edge into the magenta key (D-1245 sheets): a blend of cyan and magenta, blue-violet (99, 99, 202 to a darker 70, 70, 190), which
    # neither the cyan test nor the magenta key takes; left in, it was a blue sliver down a cell's side (D-1103 point 1147, the tiger's idle)
    blend = (b > 150) & (abs(r - g) < 40) & (b - np.maximum(r, g) > 70) & (a > 40)  # red near green, blue well over both
    return cy, cy | (((g - r > 50) & (b - r > 50) | blend) & (a > 40) & grow(cy, 3)), a > 40


def bands(idx):
    out = []
    for x in idx:
        if out and x - out[-1][-1] == 1: out[-1].append(int(x))
        else: out.append([int(x)])
    return [(q[0], q[-1]) for q in out]


def edges(m): return {'top': int(m[:2].sum()), 'bottom': int(m[-2:].sum()), 'left': int(m[:, :2].sum()), 'right': int(m[:, -2:].sum())}
def ok(e): return e['top'] <= TOUCH_PX and e['left'] <= TOUCH_PX and e['right'] <= TOUCH_PX
def border(cy): return {k: round(100 * float(v.mean()), 1) for k, v in {'top': cy[:2], 'bottom': cy[-2:], 'left': cy[:, :2], 'right': cy[:, -2:]}.items()}
def save(arr, path): Image.fromarray(arr.astype(np.uint8), 'RGBA').save(path, 'WEBP', lossless=True, exact=True)


FACE_TOP = 6  # px of headroom kept above the hair in a face square


def square(img, m, side_px=256, top=FACE_TOP):
    """D-1103 point 940: a chest-up portrait into its square: as tall as the portrait plus `top` px of headroom, its bottom on the
    portrait's lowest row (the chest is drawn cut straight across, so it runs to the square's bottom edge, as the set's faces), centred
    across (a portrait wider than tall loses its outer shoulders, not a band under the chest). Was: a square of the longer side plus
    13 px, centred, which left an empty band under the chest of a wide portrait (E-0429's sep3.py)."""
    ys, xs = np.where(m); fill = m.sum(1); bot = int(np.where(fill >= fill.max() / 2)[0].max())  # the chest's last full row (not its anti-aliased fringe)
    side = bot - int(ys.min()) + 1 + top; cx = (xs.min() + xs.max()) // 2
    src = img.copy(); src[..., 3] = np.where(m, src[..., 3], 0); sq = np.zeros((side, side, 4), np.uint8); sy, sx = bot + 1 - side, cx - side // 2
    H, W = m.shape; y0, x0, y1, x1 = max(0, sy), max(0, sx), min(H, sy + side), min(W, sx + side)
    sq[y0 - sy:y1 - sy, x0 - sx:x1 - sx] = src[y0:y1, x0:x1]
    return np.asarray(Image.fromarray(sq, 'RGBA').resize((side_px, side_px), Image.LANCZOS))


def splash_gaps(im, rundir, mode=None):
    """D-1213: one vertical separator; the splash left of it (its alpha box), the faces right of it split by empty-row gaps, or at the
    thinnest row near each quarter when they touch. Not exactly one separator: the band nearest x = W - 256, else a split at x = 768."""
    H, W = im.shape[:2]; cy, line, a = masks(im)
    vb = [b for b in bands(np.where(cy.mean(0) > 0.5)[0]) if 0.55 * W < b[0] < 0.9 * W]
    res = {'size': [W, H], 'border_cyan_pct': border(cy), 'separators_found': len(vb)}
    if mode == OPAQUE_PANEL:
        geometry = panel_layout(im)
        v0, v1 = geometry['separator_px']
        res.update(delivery=mode, separator='registered', separators_found=1)
    elif vb: v0, v1 = min(vb, key=lambda b: abs((b[0] + b[1]) / 2 - (W - 256))); res['separator'] = 'drawn' if len(vb) == 1 else 'nearest of several'
    else: v0, v1 = 768, 767; res['separator'] = 'none drawn: split at x 768'
    res['separator_px'] = [int(v0), int(v1)]
    near = np.zeros_like(cy); near[:, max(0, v0 - 6):v1 + 7] = True; fig = a & ~(line & near)
    L = fig[:, :v0]; e = edges(L); ys, xs = np.where(L)
    if mode == OPAQUE_PANEL:
        res['splash'] = {'pass': True, 'crop': geometry['crop']}
        save(painted_crop(im, geometry), os.path.join(rundir, 'u-splash.webp'))
    elif not len(ys): res['splash'] = {'pass': False, 'missing': True}
    else:
        res['splash'] = {'edges_px': e, 'pass': ok(e) and e['bottom'] <= TOUCH_PX,
                         'margins_px': {'top': int(ys.min()), 'bottom': int(H - 1 - ys.max()), 'left': int(xs.min()), 'right_to_separator': int(v0 - 1 - xs.max())}}
        p = 8; y0, y1, x0, x1 = max(0, ys.min() - p), ys.max() + p + 1, max(0, xs.min() - p), min(v0, xs.max() + p + 1)
        crop = im[y0:y1, x0:x1].copy(); crop[..., 3] = np.where(fig[y0:y1, x0:x1], crop[..., 3], 0); save(crop, os.path.join(rundir, 'u-splash.webp'))
    portraits = im[:, v1 + 1:]
    if mode == OPAQUE_PANEL:
        foreground = portrait_foreground(portraits, 'portrait_divider_fringe' in geometry)
        faces_of(portraits, foreground, res, rundir, geometry['faces_bands'])
    else:
        faces_of(portraits, fig[:, v1 + 1:], res, rundir)
    return res


def face_key(rgb):
    """The sprite sheet's magenta key on the face column, then what a close-up needs beyond it (E-0619 facekey.py): dark violet hair and cloth
    the key thinned deep inside the figure get their drawn colour back, and pale breath over the magenta becomes white, as clear as it was."""
    sys.path.insert(0, HERE); from magenta_key import key_sheet; from scipy import ndimage
    f, info = key_sheet(rgb); c = rgb.astype(int); al = f[..., 3]
    own = (al > 10) & (al < 250) & (ndimage.distance_transform_edt(al > 10) > 5) & (np.abs(c - np.array(info['K']).astype(int)).sum(2) > 150)
    f[own, :3] = rgb[own]; f[own, 3] = 255
    pale = (f[..., 3] > 0) & (c[..., 0] > 225) & (c[..., 2] > 225) & (c[..., 1] > 25) & (c[..., 1] < 215)
    lab, n = ndimage.label(ndimage.binary_dilation(pale, iterations=2)); clear = ndimage.binary_dilation(f[..., 3] == 0, iterations=3); puffs = 0
    for i in range(1, n + 1):
        m = (lab == i) & pale
        if m.sum() >= 40 and (m & clear).any(): f[m, :3] = 255; f[m, 3] = c[m][:, 1].clip(0, 255); puffs += 1
    return f, {**info, 'own_px': int(own.sum()), 'puffs': puffs}


def splash_full(im, rundir):
    """Points 1599, 1997: save the complete painted panel as RGB. The faces are drawn on flat magenta and keyed; a picture drawn with its own
    alpha (points 1787 to 1997) keeps it."""
    H, W = im.shape[:2]; cy = masks(im)[0]; want = 0.75 * W
    # a thin band: a blue sky is cyan too, over many columns; nor does a sky at the image's rim mean a drawn border, so none is looked for
    vb = [b for b in bands(np.where(cy.mean(0) > 0.8)[0]) if 0.6 * W < b[0] < 0.9 * W and b[1] - b[0] < 0.015 * W]
    res = {'size': [W, H], 'border_cyan_pct': {}, 'separators_found': len(vb)}
    if vb: v0, v1 = min(vb, key=lambda b: abs((b[0] + b[1]) / 2 - want)); res['separator'] = 'drawn' if len(vb) == 1 else 'nearest of several'
    else: v0, v1 = round(want), round(want) - 1; res['separator'] = 'none drawn: split at three quarters'
    res['separator_px'] = [int(v0), int(v1)]
    art = im[2:H - 2, 2:max(3, v0 - 2), :3]
    res['splash'] = {'full': True, 'pass': True, 'box_w_h': [int(art.shape[1]), int(art.shape[0])]}
    Image.fromarray(art, 'RGB').save(os.path.join(rundir, 'u-splash.webp'), 'WEBP', quality=95, method=6)
    col = im[:, min(W - 1, v1 + 3):]
    if col[..., 3].min() == 255: col, res['key'] = face_key(col[..., :3])
    # D-1103 points 1767, 1781: the faces fill their squares, a thin cyan line between one and the next: cut at those lines (a picture drawn before has none: gaps).
    # Only the lines go, never a face's own light blue (eyes, hair); a line the model left out is the thinnest row near its quarter
    cyan = cy[:, min(W - 1, v1 + 3):]; a = col[..., 3] > 40; h = H / 4
    hb = [b for b in bands(np.where(cyan.mean(1) > 0.8)[0]) if b[1] - b[0] < 0.015 * H]
    lines = [min((b for b in hb if abs(sum(b) / 2 - k * h) < 0.08 * H), key=lambda b: abs(sum(b) / 2 - k * h), default=None) for k in (1, 2, 3)]
    res['face_lines_found'] = sum(b is not None for b in lines)
    if not any(lines): faces_of(col, a & ~masks(col)[0], res, rundir); return res
    prof = a.sum(1); cuts = []
    for k, b in zip((1, 2, 3), lines):
        lo = int(H * (k / 4 - 0.08)); y = lo + int(np.argmin(prof[lo:int(H * (k / 4 + 0.08))])); cuts.append((b[0] - 3, b[1] + 4) if b else (y, y))
    faces_of(col, a, res, rundir, list(zip([0] + [c[1] for c in cuts], [c[0] for c in cuts] + [H - 1])), lined=True)
    return res


def splash_cut(im, rundir):
    """Only the painted panel distinguishes a full scene from an older transparent vignette.
    The portrait column has its own alpha. Native full scenes can fall slightly below 255 (E-0566)."""
    left = im[:, :im.shape[1] // 2, 3]
    return splash_full(im, rundir) if (left >= 240).mean() >= .95 else splash_gaps(im, rundir)


def faces_of(src, R, res, rundir, known=None, lined=False):
    """The four stacked faces of the column `src` (RGBA) with figure mask `R`, each into its square; `known`: their rows, already registered;
    `lined`: each fills its square between drawn lines, so it may touch every side and takes no headroom."""
    H = src.shape[0]
    fb = known or [b for b in bands(np.where(R.any(1))[0]) if b[1] - b[0] > 40]; how = 'drawn lines' if lined else 'empty-row gaps'
    if len(fb) != 4:
        prof = R.sum(1); cand = []
        for k in range(1, 4):  # the thinnest row near each quarter
            lo, hi = int(H * (k / 4 - 0.08)), int(H * (k / 4 + 0.08)); cand.append(lo + int(np.argmin(prof[lo:hi])))
        cuts = [0] + cand + [H]; fb = [(cuts[i], cuts[i + 1] - 1) for i in range(4)]; how = 'thinnest rows near the quarters (faces touching)'
    res['faces_split'] = {'how': how, 'bands': [list(map(int, b)) for b in fb]}
    res['faces'] = {}
    for k, (y0, y1) in enumerate(fb[:4]):
        m = np.zeros_like(R); m[y0:y1 + 1] = R[y0:y1 + 1]; yy, xx = np.where(m)
        if not len(yy): res['faces'][FACES[k]] = {'pass': False, 'missing': True}; continue
        e = {'top': int(m[:2].sum()), 'right': int(m[:, -2:].sum()), 'separator': int(m[:, :2].sum()), 'bottom': int(m[-2:].sum())}
        w, h = int(xx.max() - xx.min() + 1), int(yy.max() - yy.min() + 1)
        res['faces'][FACES[k]] = {'box_w_h': [w, h], 'edges_px': e, 'rows': [int(y0), int(y1)],
                                  'pass': lined or e['top'] <= TOUCH_PX and e['right'] <= TOUCH_PX and e['separator'] <= TOUCH_PX and (k == 3 or e['bottom'] <= TOUCH_PX)}
        portrait = square(src, m, top=0 if lined else FACE_TOP)
        if res.get('delivery') == OPAQUE_PANEL and portrait[..., 3].max() < 255:
            portrait = portrait.copy()
            opacity = portrait[..., 3]
            opacity[opacity >= SOLID_ALPHA] = 255
        save(portrait, os.path.join(rundir, f'u-{FACES[k]}.webp'))


def cells_of(im, cols=None):
    """free.py cells_of on t-v76's geometry: the drawn cyan lines nearest the template's, within 40 px; else the template's own."""
    H, W = im.shape[:2]; fx, fy = W / T_SIZE[0], H / T_SIZE[1]; cy, _, a = masks(im)
    def match(tb, drawn, sc):
        c = (tb[0] + tb[1] + 1) / 2 * sc; best = min(drawn, key=lambda b: abs((b[0] + b[1]) / 2 - c)) if drawn else None
        return best if best and abs((best[0] + best[1]) / 2 - c) < MATCH_PX else None
    d_h = bands(np.where(cy.mean(1) > 0.5)[0]); ry = []; lines = {'horizontal': [], 'vertical': []}
    for tb in T_ROWS:
        b = match(tb, d_h, fy); ry.append(b or (round(tb[0] * fy), round((tb[1] + 1) * fy) - 1))
        lines['horizontal'].append({'template_px': [round(tb[0] * fy), round((tb[1] + 1) * fy) - 1], 'drawn_px': list(b) if b else None})
    rows = [(0, ry[0][0]), (ry[0][1] + 1, ry[1][0]), (ry[1][1] + 1, H)]; cells = []
    for ri, (y0, y1) in enumerate(rows):
        d_v = bands(np.where(cy[y0 + 10:y1 - 10].mean(0) > 0.5)[0]); xs = []
        for tb, to in (cols[ri] if cols else T_COLS):
            if ri == 2 and to < T_SIZE[1] - 10: continue  # the line over the attack cell stops above the bottom row
            b = match(tb, d_v, fx); xs.append(b or (round(tb[0] * fx), round((tb[1] + 1) * fx) - 1))
            if ri == 0: lines['vertical'].append({'template_px': [round(tb[0] * fx), round((tb[1] + 1) * fx) - 1], 'drawn_px': list(b) if b else None})
        ex = [0] + [x for b in xs for x in (b[0], b[1] + 1)] + [W]
        for c in range(0, len(ex), 2): cells.append((ex[c], y0, ex[c + 1], y1))
    return cells, rows, lines, d_h, border(cy)


def figure(cl, ca):
    """A cell's figure: its alpha minus the line (masks() on the whole sheet, cropped: the line itself lies outside the cell) within 6 px of its border."""
    near = np.zeros_like(cl); near[:6] = near[-6:] = True; near[:, :6] = near[:, -6:] = True
    return ca & ~(cl & near)


def ruler(cell, path):
    """The idle cell (on mid-grey) with a cell-px ruler on both sides, scaled to 700 px tall: E-0422's ruler_image, the whole cell."""
    H = cell.shape[0]; bg = Image.new('RGBA', (cell.shape[1], H), (110, 110, 110, 255)); bg.alpha_composite(Image.fromarray(cell, 'RGBA'))
    sc = 700 / H; M = 70; big = bg.resize((round(cell.shape[1] * sc), 700), Image.LANCZOS).convert('RGB')
    can = Image.new('RGB', (big.width + 2 * M, 700), (30, 30, 30)); can.paste(big, (M, 0)); d = ImageDraw.Draw(can)
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
    for y in range(0, H, 5):
        yy = round(y * sc); n = y % 25 == 0
        for xa, xb in ((M - (22 if n else 10), M), (M + big.width, M + big.width + (22 if n else 10))): d.line([(xa, yy), (xb, yy)], fill=(0, 255, 255), width=2 if n else 1)
        if n:
            d.text((2, yy - 8), str(y), fill=(255, 255, 0), font=F); d.text((M + big.width + 24, yy - 8), str(y), fill=(255, 255, 0), font=F)
            d.line([(M, yy), (M + big.width, yy)], fill=(0, 200, 200), width=1)
    can.save(path, quality=92)


def claude_bin():
    return os.environ.get('CLAUDE_BIN') or (os.path.expanduser('~/.local/bin/claude') if os.path.exists(os.path.expanduser('~/.local/bin/claude')) else shutil.which('claude'))


def haiku(images, text, system, meta=None):
    """One Haiku call through the claude CLI (stream-json, base64 images, no tools, settings or MCP), on the subscription login.
    images: [(bytes, media_type)]. Returns (result text, the CLI's list cost). `meta` (a dict) gets the call's prompt, model, tokens and
    ms for the AI log, filled before the call so a failed one is logged too."""
    t0 = time.time()
    if meta is not None: meta.update({'system': system, 'user': text, 'model': 'haiku', 'images': len(images), 'tokens_in': 0, 'tokens_out': 0, 'ms': 0})
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [
        *[x for im in images for x in ([{'type': 'text', 'text': im[2]}] if len(im) > 2 and im[2] else []) + [{'type': 'image', 'source': {'type': 'base64', 'media_type': im[1], 'data': base64.b64encode(im[0]).decode()}}]],
        {'type': 'text', 'text': text}]}}  # point 1568: an image may carry a label, sent just before it
    env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY')}
    out = subprocess.run([claude_bin() or 'claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
                          '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', system],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='unitart-'), env=env, timeout=300).stdout
    if meta is not None: meta['ms'] = int((time.time() - t0) * 1000)
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip().startswith('{')) if o.get('type') == 'result'][-1]
    if meta is not None:
        u = res.get('usage') or {}; mu = res.get('modelUsage') or {}
        meta['tokens_in'] = int((u.get('input_tokens') or 0) + (u.get('cache_read_input_tokens') or 0) + (u.get('cache_creation_input_tokens') or 0))
        meta['tokens_out'] = int(u.get('output_tokens') or 0)
        if mu: meta['model'] = next(iter(mu))
    if res.get('is_error'): raise RuntimeError(str(res.get('result'))[:200])
    return str(res.get('result', '')), res.get('total_cost_usd') or 0


def vision(images, text, system, meta):
    if use_luna():
        return read_luna_bytes([im[:2] for im in images], text, system, meta), 0
    return haiku(images, text, system, meta)


def on_grey(img):
    bg = Image.new('RGBA', img.size, (128, 128, 128, 255)); bg.alpha_composite(img.convert('RGBA')); b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG'); return b.getvalue()


def first_json(text):
    m = re.search(r'\{[\s\S]*\}', text or '')
    if not m: return None
    try: return json.loads(m.group(0))
    except ValueError:
        m = re.search(r'\{[\s\S]*?\}', text)
        try: return json.loads(m.group(0)) if m else None
        except ValueError: return None


def wide_top(mask, w):
    """The first row whose longest run of figure is at least w px (the top of the head when a narrow haft or horn stands above it)."""
    for y, row in enumerate(mask):
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0]))); starts, ends = np.where(d == 1)[0], np.where(d == -1)[0]
        if len(starts) and (ends - starts).max() >= w: return int(y)
    return int(mask.shape[0])


def height_read(idle_rgba, fi, cm, rundir, no_ai):
    """free.py's idle read, checked against the idle's own alpha box; failing that, the alpha box itself (unit-redraw.md section 7)."""
    rp = os.path.join(rundir, 'idle-ruler.jpg'); ruler(idle_rgba, rp)
    r = {'alpha_top_px': fi['alpha_top'], 'alpha_bottom_px': fi['alpha_bottom'], 'wide_top_px': wide_top(idle_rgba[..., 3] > 0, HEAD_WIDE * fi['alpha_height_px']),
         'height_cm': cm, 'cli_cost_usd': 0}
    raw = None; canned = os.environ.get('UNITART_READ')
    if canned:
        d = json.load(open(canned)); raw = d['answer_raw'] if 'answer_raw' in d else json.dumps(d); r['from'] = 'fixture'
    elif not no_ai:
        r['call'] = {}
        try: raw, r['cli_cost_usd'] = vision([(open(rp, 'rb').read(), 'image/jpeg')], ASK, ASK_SYSTEM, r['call'])
        except Exception as e: r['error'] = str(e)[:200]
    return evaluate_height_read(r, raw, source='luna' if use_luna() and not canned else 'haiku')


def evaluate_height_read(r, raw, source):
    for key in ('why_alpha', 'skull_top_read_px', 'feet_bottom_read_px'):
        r.pop(key, None)
    r['answer'] = raw
    cm = r['height_cm']
    alpha_top, alpha_bottom = r['alpha_top_px'], r['alpha_bottom_px']
    a = first_json(raw) if raw else None
    head = a.get('skull_top') if isinstance(a, dict) else None; feet = a.get('feet_bottom') if isinstance(a, dict) else None
    num = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
    if num(head) and num(feet):
        r['skull_top_read_px'], r['feet_bottom_read_px'] = float(head), float(feet)
        below = max(alpha_top + max(READ_OFF_PX, HEAD_BELOW * (alpha_bottom - alpha_top + 1)), r['wide_top_px'] + READ_OFF_PX)
        good = (alpha_top - READ_OFF_PX <= head <= below) and abs(feet - alpha_bottom) <= READ_OFF_PX and feet > head
        if not good: r['why_alpha'] = 'the read is too far from the figure'
    else:
        good = False; r['why_alpha'] = 'no read' if not raw else 'no usable numbers in the read'
    if good: r['source'], r['skull_top_px'], r['feet_bottom_px'] = source, float(head), float(feet)
    else: r['source'], r['skull_top_px'], r['feet_bottom_px'] = 'alpha', float(alpha_top), float(alpha_bottom)
    r['px_per_cm'] = round((r['feet_bottom_px'] - r['skull_top_px']) / cm, 4)
    return r


def ask_checks(images, q, no_ai):
    intro, qs = q
    if no_ai: return {'skipped': True}
    text = intro + '\n' + '\n'.join(f'{i + 1}. {t}' for i, (t, _) in enumerate(qs)) + ANSWER
    call = {}
    try: raw, usd = vision(images, text, CHECK_SYSTEM, call)
    except Exception as e: return {'error': str(e)[:200], 'call': call}
    a = first_json(raw); ans = a.get('answers') if isinstance(a, dict) else None
    out = {'answer': raw, 'cli_cost_usd': usd, 'no': [], 'call': call}
    if isinstance(ans, list):
        for x in ans:
            if not isinstance(x, dict) or x.get('yes') is not False: continue
            i = x.get('q')
            if isinstance(i, int) and 1 <= i <= len(qs): out['no'].append({'q': i, 'label': qs[i - 1][1], 'why': str(x.get('why', ''))[:200]})
    else: out['unparsed'] = True
    return out


def splash_flags(splash):
    """The splash and faces' code-check flags (each about the splash or the faces only)."""
    flags = []
    empty = [k for k, v in {'splash': splash['splash'], **splash['faces']}.items() if v.get('missing')]
    if empty: flags.append('Nothing drawn for the splash or faces: ' + ', '.join(empty))
    if not splash['splash'].get('pass') and not splash['splash'].get('missing'): flags.append('The splash touches its edge or the line')
    badf = [k.replace('face-', '') if k != 'face' else 'neutral' for k, v in splash['faces'].items() if not v.get('pass') and not v.get('missing')]
    if badf: flags.append('Some faces touch an edge: ' + ', '.join(badf))
    if splash.get('key', {}).get('bgShare', 1) < .05: flags.append('Some faces keep a painted background (it was not drawn in the key colour)')
    sb = {k: v for k, v in splash['border_cyan_pct'].items() if v > BORDER_PCT
          and splash.get('delivery') != OPAQUE_PANEL}
    if sb: flags.append('A cyan line runs along an outer edge of the splash: ' + ', '.join(f'{k} {v}%' for k, v in sb.items()))
    return flags


def write_lossless_pose(image, filename):
    image.save(filename, 'WEBP', lossless=True, exact=True)


def fx_module():
    """tools/fx-read.py as a module (its file name has a dash): its montage, prompt, code checks, derive and write_read (point 1568)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location('fx_read', os.path.join(REPO, 'tools', 'fx-read.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def scale_for(figs, requested, fit_canvas):
    """The frames' one scale on the game canvas (the requested one, or less so no frame clips, point 1377) and each frame's placement."""
    s, placement = requested, {}
    for n, (c, f) in figs.items():
        ys, xs = np.where(f)
        g = int(ys.max())
        fh = g - int(ys.min())
        bandm = f[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n == 'attack': bandm = bandm[:, :bandm.shape[1] // 2]
        bx = np.where(bandm)[1]
        ax = float(np.median(bx)) if len(bx) else c.shape[1] / 2
        placement[n] = (g, ax)
        if fit_canvas:  # D-1103 point 1377 (FT-096): the idle origin and ground kept, the largest common scale that clips no frame
            width = 2 * CW if n == 'attack' else CW
            s = min(s, (CW / 2 - 5) / max(1, ax - xs.min()),
                    (width - CW / 2 - 5) / max(1, xs.max() - ax + 1),
                    (GROUND - 5) / max(1, g - ys.min()))
    return s, requested, placement


def render(figs, placement, s):
    """Each frame on its game canvas at scale s: the anchor (x CW/2, the feet on GROUND) fixed."""
    canv = {}
    for n, (c, f) in figs.items():
        g, ax = placement[n]
        c = c.copy(); c[..., 3] = np.where(f, c[..., 3], 0)
        img = Image.fromarray(c, 'RGBA'); img = img.resize((max(1, round(img.width * s)), max(1, round(img.height * s))), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CW if n == 'attack' else CW, CH)); cv.paste(img, (round(CW / 2 - ax * s), round(GROUND - g * s))); canv[n] = cv
    return canv


def breath(im, k=1.015):
    """The same frame at the top of a breath: a little taller from the feet up (the next frame of a two-frame loop)."""
    a = np.asarray(im)[..., 3] > 0; top = int(np.where(a.any(1))[0][0]) if a.any() else 0; k = min(k, (GROUND - 3) / max(1, GROUND - top)); h = max(GROUND, round(GROUND * k))
    out = im.copy(); out.paste(im.crop((0, 0, im.width, GROUND)).resize((im.width, h), Image.LANCZOS).crop((0, h - GROUND, im.width, h)), (0, 0)); return out


def scale_cell(cell, size, k):
    """One cell of the effects read, its fractions moved from the canvas drawn at scale s0 to the one at s0 * k: every point about the
    anchor (x CW/2, y GROUND), a glow's radius and a source's size times k (point 1568)."""
    if abs(k - 1) < 1e-6: return cell
    W, H = size
    X = lambda x: (CW / 2 + (float(x) * W - CW / 2) * k) / W
    Y = lambda y: (GROUND + (float(y) * H - GROUND) * k) / H
    num = lambda v: isinstance(v, (int, float)) and not isinstance(v, bool)
    pt = lambda v: [X(v[0]), Y(v[1])] if isinstance(v, list) and len(v) == 2 and all(num(x) for x in v) else v
    out = {**cell, 'points': {n: pt(v) for n, v in (cell.get('points') or {}).items()}}
    items = []
    for it in cell.get('items') or []:
        if not isinstance(it, dict): continue
        q = {n: pt(v) for n, v in it.items()}
        if isinstance(it.get('glow'), list):
            q['glow'] = [[X(c[0]), Y(c[1]), float(c[2]) * k] if isinstance(c, list) and len(c) == 3 and all(num(x) for x in c) else c for c in it['glow']]
        items.append(q)
    out['items'] = items
    srcs = []
    for sr in cell.get('sources') or []:
        if not isinstance(sr, dict): continue
        try: srcs.append({**sr, 'x': X(sr['x']), 'y': Y(sr['y']), 'w': float(sr.get('w', 0)) * k, 'h': float(sr.get('h', 0)) * k})
        except (KeyError, TypeError, ValueError): pass
    out['sources'] = srcs
    return out


def read_both(idle_rgba, fi, cm, rundir, no_ai, fx, figs, place0, s0, hint):
    """Point 1568: ONE vision call, the height (image 1: the idle on its ruler, ASK) and, with `fx`, the effects (the next images:
    tools/fx-read.py's montages of the frames on the game canvas at the outline's scale s0, its PROMPT), answered as one JSON object.
    Returns (the height read as height_read gives it, the effects' cells by role or None, why there are none). A failed, refused or
    unreadable call is no failure (point 1567): the height falls back to the idle's outline and there are no effects."""
    rp = os.path.join(rundir, 'idle-ruler.jpg'); ruler(idle_rgba, rp)
    r = {'alpha_top_px': fi['alpha_top'], 'alpha_bottom_px': fi['alpha_bottom'], 'wide_top_px': wide_top(idle_rgba[..., 3] > 0, HEAD_WIDE * fi['alpha_height_px']),
         'height_cm': cm, 'cli_cost_usd': 0}
    canned = os.environ.get('UNITART_READ'); height_raw = None
    if canned:
        d = json.load(open(canned)); height_raw = d['answer_raw'] if 'answer_raw' in d else json.dumps(d); r['from'] = 'fixture'
    ask_h = not canned and not no_ai
    if not ask_h and fx is None: return evaluate_height_read(r, height_raw, source='haiku'), None, None
    images, roles, groups = [], [], []
    if ask_h: images.append((open(rp, 'rb').read(), 'image/jpeg', 'Image 1, for task 1 (the height): the idle frame on its ruler.'))
    if fx is not None:
        canv = render(figs, place0, s0)
        with tempfile.TemporaryDirectory(prefix='unitart-fx-') as work:
            for g in fx.LAYOUTS['merc']:
                grp = []
                for role in g:
                    if role in canv: canv[role].save(os.path.join(work, f'{role}.png')); grp.append((role, os.path.join(work, f'{role}.png')))
                if not grp: continue
                mp = os.path.join(work, f'm{len(groups)}.jpg'); fx.montage(grp, mp)
                images.append((open(mp, 'rb').read(), 'image/jpeg', f'Image {len(images) + 1}, for the effects read: the cells {", ".join(x for x, _ in grp)}.'))
                roles += [x for x, _ in grp]; groups.append(grp)
    first_fx = 2 if ask_h else 1
    n_img = len(images)
    which = lambda a, b: f'image {a}' if a == b else (f'images {a} and {b}' if b == a + 1 else f'images {a} to {b}')
    parts, example = [], {}
    if ask_h:
        parts.append('Task 1, the height (image 1). ' + ASK.split('\nAnswer with only JSON')[0].replace('The image shows', 'Image 1 shows', 1))
        example['height'] = {'skull_top': 0, 'feet_bottom': 0}
    if fx is not None and groups:
        P = fx.PROMPT.format(n=len(roles), names=', '.join(roles), types=', '.join(f'{k} ({v})' for k, v in fx.TYPES.items()), hint=f'What this character is: {hint}\n\n' if hint else '')
        body, ans = P.split('Answer with only JSON: ', 1)
        body = body.replace('This image shows', f'{which(first_fx, n_img).capitalize()} show' + ('s' if first_fx == n_img else ''), 1)
        parts.append(f'Task {len(parts) + 1}, the effects read ({which(first_fx, n_img)}). ' + body.strip())
        example['cells'] = json.loads(ans)['cells']
    text = (f'You get {n_img} image{"s" if n_img > 1 else ""} of ONE character sprite from a 2D side-view fantasy game. ' if n_img > 1 else '') + '\n\n'.join(parts) \
        + '\n\nAnswer with only JSON, one object: ' + json.dumps(example)
    r['call'] = {}; raw = None; err = None
    try: raw, r['cli_cost_usd'] = vision(images, text, ASK_SYSTEM, r['call'])
    except Exception as e: err = str(e)[:200]; r['error'] = err
    a = first_json(raw) if raw else None
    if ask_h:
        h = a.get('height') if isinstance(a, dict) and isinstance(a.get('height'), dict) else (a if isinstance(a, dict) and 'skull_top' in a else None)
        height_raw = json.dumps(h) if h else raw
    out = evaluate_height_read(r, height_raw, source='luna' if use_luna() and not canned else 'haiku')
    out['answer'] = raw  # the whole answer, for the AI log
    cells = None
    if fx is not None:
        cl = a.get('cells') if isinstance(a, dict) else None
        if isinstance(cl, list) and cl: cells = {c.get('cell'): c for c in cl if isinstance(c, dict)}
        elif not err: err = 'no effects in the answer'
    return out, cells, err



def main(sheet_rgba=None, splash_rgba=None, frame_fits=None, fit_canvas=True, advisory_raw=False,
         pose_writer=write_lossless_pose, standing_roles=STAND):
    args = sys.argv[1:]
    if len(args) < 2: print(__doc__); sys.exit(2)
    rundir, cm = args[0], float(args[1]); no_ai, no_fx = '--no-ai' in args, '--no-fx' in args
    hint = args[args.index('--hint') + 1] if '--hint' in args and args.index('--hint') + 1 < len(args) else ''
    part = args[args.index('--part') + 1] if '--part' in args and args.index('--part') + 1 < len(args) else 'all'
    if part not in ('all', 'splash', 'sheet', 'faces'): print(f'unknown part {part}', file=sys.stderr); sys.exit(2)
    sp_path, sh_path = os.path.join(rundir, 'splash.png'), os.path.join(rundir, 'sheet.png')
    for p in ([sp_path] if part != 'sheet' else []) + ([sh_path] if part not in ('splash', 'faces') else []):
        if not os.path.exists(p): print(f'missing {os.path.basename(p)}', file=sys.stderr); sys.exit(3)
    v6 = '--v6' in args; names = V6_NAMES if v6 else NAMES; standing_roles = V6_STAND if v6 else standing_roles
    flags = []; report = {'height_cm': cm, 'part': part}
    mode = splash_mode(rundir) if part != 'sheet' else None

    def cut_splash(destination, data=None):
        if data is None:
            data = panel_raster(sp_path) if mode == OPAQUE_PANEL else np.asarray(Image.open(sp_path).convert('RGBA'))
        result = splash_gaps(data, destination, mode) if mode == OPAQUE_PANEL else splash_cut(data, destination)
        if mode == OPAQUE_PANEL:
            report['splash_delivery'] = panel_proof(sp_path, os.path.join(destination, 'u-splash.webp'))
        return result

    if part == 'faces':  # D-1103 point 940: the four faces cut again from a run's kept splash.png, nothing else written
        with tempfile.TemporaryDirectory() as tmp:
            cut_splash(tmp)
            for n in FACES:
                if os.path.exists(os.path.join(tmp, f'u-{n}.webp')): shutil.copy(os.path.join(tmp, f'u-{n}.webp'), os.path.join(rundir, f'u-{n}.webp'))
        return

    if part == 'splash':  # the splash and faces only: cut, code checks, the image check
        step(1, 'Cutting')
        splash = cut_splash(rundir)
        if v6 and splash.get('separator_px'):  # the painted panel alone: the sheet's reference, as v6's were
            pic = Image.open(sp_path).convert('RGB'); pic.crop((0, 0, max(3, splash['separator_px'][0] - 2), pic.height)).save(os.path.join(rundir, 'panel.png'))
        for n in ['splash'] + FACES:
            if not os.path.exists(os.path.join(rundir, f'u-{n}.webp')): Image.new('RGBA', (256, 256)).save(os.path.join(rundir, f'u-{n}.webp'), 'WEBP', lossless=True, exact=True)
        step(2, 'Checking')
        flags += splash_flags(splash)
        # D-1103 point 1567 (the designer: "art check: remove"): no Haiku image check; the code checks above stand
        report['haiku'] = {}; report['checks'] = {'splash': splash, 'ok': not flags, 'flags': flags}
        report['cost'] = {'haiku_list_usd': 0}
        json.dump(report, open(os.path.join(rundir, 'report.json'), 'w'), indent=1, default=float)
        return

    step(1, 'Cutting')
    splash = None
    if part == 'all':
        splash = cut_splash(rundir, splash_rgba)
    im = np.asarray(Image.open(sh_path).convert('RGBA')) if sheet_rgba is None else sheet_rgba
    sheet_seen = sh_path
    if sheet_rgba is None and int(im[..., 3].min()) == 255:  # D-1245: an opaque sheet drawn on magenta is keyed first (art drawn before has alpha)
        sys.path.insert(0, HERE); from magenta_key import key_sheet
        im, report['key'] = key_sheet(im[..., :3])
        sheet_seen = os.path.join(rundir, 'sheet-keyed.png'); Image.fromarray(im, 'RGBA').save(sheet_seen)
    H, W = im.shape[:2]
    cells, rows, lines, d_h, bcy = cells_of(im, V6_COLS if v6 else None)
    if len(cells) != len(names): print(f'{len(cells)} cells found, {len(names)} expected', file=sys.stderr); sys.exit(4)
    frames, figs = {}, {}; _, LN, AL = masks(im)
    for (x0, y0, x1, y1), n in zip(cells, names):
        c = im[y0:y1, x0:x1]; f = figure(LN[y0:y1, x0:x1], AL[y0:y1, x0:x1]); ys, xs = np.where(f)
        if not len(ys): frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'empty': True, 'pass': False}; continue
        e = edges(f); figs[n] = (c, f)
        frames[n] = {'cell': [int(x0), int(y0), int(x1), int(y1)], 'edges_px': e, 'pass': ok(e) if frame_fits is None else frame_fits(f, c, (x0, y0, x1, y1)), 'feet_gap_px': int(c.shape[0] - 1 - ys.max()),
                     'alpha_top': int(ys.min()), 'alpha_bottom': int(ys.max()), 'alpha_height_px': int(ys.max() - ys.min() + 1)}
    if 'idle' not in figs: print('the idle cell is empty', file=sys.stderr); sys.exit(4)

    step(2, 'Checking')
    fi = frames['idle']
    stand = {n: round(100 * frames[n]['alpha_height_px'] / fi['alpha_height_px'], 1) for n in standing_roles if n in figs}
    checks = {**({'splash': splash} if splash else {}), 'size': [W, H], 'row_heights': [y1 - y0 for y0, y1 in rows], 'lines': lines, 'cells_found': len(cells),
              'stray': {'row_lines_drawn': [list(map(int, b)) for b in d_h]}, 'border_cyan_pct': bcy, 'frames': frames,
              'frames_pass': sum(1 for v in frames.values() if v['pass']), 'standing_vs_idle_pct': stand}
    empty = [n for n in names if frames[n].get('empty')]
    if empty: flags.append('Nothing drawn for: ' + ', '.join(empty))
    bad = [n for n in names if not frames[n]['pass'] and not frames[n].get('empty')]
    if bad: flags.append('Some frames touch their edge: ' + ', '.join(bad))
    if splash: flags += splash_flags(splash)
    if len(d_h) != 2: flags.append(f'The sheet has {len(d_h)} row lines, 2 expected (a stray line or a missing one)')
    sb = {k: v for k, v in bcy.items() if v > BORDER_PCT}
    if sb: flags.append('A cyan line runs along an outer edge of the sheet: ' + ', '.join(f'{k} {v}%' for k, v in sb.items()))
    off = {n: v for n, v in stand.items() if not STAND_BAND[0] <= v <= STAND_BAND[1]}
    if off: flags.append('Standing frames differ in size from the idle: ' + ', '.join(f'{n} {v}%' for n, v in off.items()))

    # D-1103 point 1568 (the designer: "for sprite, height checking and fx checking only ... you use TWO CALLS for that???? it
    # should be in one call"): ONE vision call reads the height (the idle on its ruler) and the effects (the frames in tools/fx-read.py's
    # montages, drawn on the game canvas at the outline's scale); the effects' points move to the final scale after (scale_cell)
    step(3, 'Reading height and effects')
    idle = figs['idle'][0].copy(); idle[..., 3] = np.where(figs['idle'][1], idle[..., 3], 0)
    fx = None if (no_fx or no_ai) else fx_module()
    if fx and v6: fx.LAYOUTS = {**fx.LAYOUTS, 'merc': V6_FX}
    s0, _, place0 = scale_for(figs, PPC_CANVAS * cm / max(1, fi['alpha_bottom'] - fi['alpha_top']), fit_canvas)
    read, cells, fx_err = read_both(idle, fi, cm, rundir, no_ai, fx, figs, place0, s0, hint)
    report['read'] = read
    ppc = read['px_per_cm']
    if ppc <= 0: print('the height read gave no scale', file=sys.stderr); sys.exit(5)

    step(4, 'Scaling the frames')
    s, requested_scale, placement = scale_for(figs, PPC_CANVAS / ppc, fit_canvas)
    if fit_canvas:
        report['canvas_fit'] = {'requested_scale': requested_scale, 'scale': s,
                                'drawn_cm': cm * (s / requested_scale), 'fitted': bool(s < requested_scale)}
    clip, canv = [], render(figs, placement, s)
    for n, cv in canv.items():
        pose_writer(cv, os.path.join(rundir, f'u-{n}.webp'))
        ce = edges(np.asarray(cv)[..., 3] > 40); frames[n]['canvas_edges_px'] = ce
        if any(v > TOUCH_PX for v in ce.values()): clip.append(n)
    for n, b in (V6_BREATH.items() if v6 else ()):
        if n in canv: pose_writer(breath(canv[n]), os.path.join(rundir, f'u-{b}.webp'))
    for n, (w, h) in [(n, (2 * CW if n == 'attack' else CW, CH)) for n in names if n not in canv] + [(k, (256, 256)) for k in FACES] + [('splash', (256, 256))]:
        if not os.path.exists(os.path.join(rundir, f'u-{n}.webp')): Image.new('RGBA', (w, h)).save(os.path.join(rundir, f'u-{n}.webp'), 'WEBP', lossless=True, exact=True)
    checks['canvas_clip'] = clip; checks['scale'] = round(s, 4)
    if clip: flags.append('Cut off at the frame edge in the game: ' + ', '.join(clip))
    report['haiku'] = {}  # point 1567: no image checks

    # the effects (point 1567: a failed read means no effects, never a failed redraw): the read's points, moved from the outline's scale to
    # the final one, through fx-read's own code checks, derive and write_read; no answer leaves no u.fx.json
    fxp = os.path.join(rundir, 'u.fx.json')
    if fx is None: report['fx'] = {'skipped': True}
    elif cells is None:
        if os.path.exists(fxp): os.remove(fxp)
        report['fx'] = {'error': fx_err or 'no effects in the answer'}
    else:
        try:
            k, fr, fl = s / s0, {}, []
            for g in fx.LAYOUTS['merc']:
                for r in g:
                    path = os.path.join(rundir, f'u-{r}.webp')
                    if r not in canv: continue
                    if r not in cells: fl.append(f'{r}: not answered'); continue
                    f, f2 = fx.check(r, path, scale_cell(cells[r], canv[r].size, k)); f['_path'] = path; fr[r] = f; fl += f2
            for n, b in (V6_BREATH.items() if v6 else ()):
                if n in fr: fr[b] = {**fr[n], '_path': os.path.join(rundir, f'u-{b}.webp')}
            fx.write_read('u', 'merc', rundir, fr, fl, 0)
            report['fx'] = {'ok': not fl, 'flags': fl, 'merged': True, **({'model': LUNA_MODEL} if use_luna() else {})}
        except Exception as e:
            if os.path.exists(fxp): os.remove(fxp)
            report['fx'] = {'error': f'the effects could not be placed: {e}'[:300]}

    checks['ok'] = not flags; checks['flags'] = flags; report['checks'] = checks
    report['cost'] = {'haiku_list_usd': round(read.get('cli_cost_usd', 0), 5)}
    json.dump(report, open(os.path.join(rundir, 'report.json'), 'w'), indent=1, default=float)


if __name__ == '__main__':
    main()
