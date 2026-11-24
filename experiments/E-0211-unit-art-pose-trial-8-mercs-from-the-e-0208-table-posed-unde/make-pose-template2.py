# E-0211 posed stand-in template from the pose library: python3 make-pose-template2.py <spec id> <out.png> [--scale 0.5]
# Designer: "i want 14 different images for the standin too". The stand-in was drawn through the merc pipeline (raw/lib: sheet-A = one pose
# and expression per box, sheet-B = other postures). Box i takes sheet A's box i, or a sheet B posture when the box's pose text calls for it.
# Every figure is normalised by its own box height (rows come out uneven), then scaled once so sheet A's idle A stands at height_cm of a
# 220 cm box; it stands on the box's ground line under the yellow head line.
import sys, json, os, numpy as np
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
# the unarmed stand-in library (designer: "lets use the non sword version of the guy"; "the one in lib-v1 is great, just fix that")
LIB = 'lib-v1'
id, out = sys.argv[1], sys.argv[2]
SC = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 1.0
sp = json.load(open(os.path.join(here, 'trial-specs.json')))[id]; p = sp['poses']
cm = int(sys.argv[sys.argv.index('--cm') + 1]) if '--cm' in sys.argv else sp['height_cm']
def runs(m):
    xs = np.where(m)[0]; g = []
    for x in xs:
        if g and x - g[-1][-1] <= 3: g[-1].append(x)
        else: g.append([x])
    return [(q[0], q[-1]) for q in g]
def boxes(img):
    a = np.asarray(img.convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    cy = (b > 150) & (g > 100) & (b - r > 50); hl = runs(cy.mean(1) > 0.5); out = []
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cy[y0 + 20:y1 - 20].mean(0) > 0.5)
        out += [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
    return out
def figs(name):
    img = Image.open(os.path.join(here, 'raw', LIB, f'sheet-{name}.png')).convert('RGBA'); res = []
    for (x0, y0, x1, y1) in boxes(img):
        c = img.crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3)); a = np.asarray(c).astype(int)
        bg = ((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)) | ((a[..., 2] > 150) & (a[..., 1] > 100) & (a[..., 2] - a[..., 0] > 50))
        m = np.asarray(c).copy(); m[..., 3] = np.where(bg, 0, 255); ys, xs = np.where(~bg)
        res.append((Image.fromarray(m).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)), y1 - y0))
    assert len(res) == 14, f'{name}: {len(res)} boxes'
    return res
A, B = figs('A'), figs('B')
CAL = json.load(open(os.path.join(here, 'calib.json')))  # per-figure size corrections, set by eye (calib-strip.py)
# walk frames from the dedicated walk pair (raw/lib/walk-2.png, picked by eye: a natural stride, the passing foot at mid-shin), scaled so
# the passing frame stands at the full height (its pseudo box height makes unit / bh = cm * ppc / passing height)
wimg = Image.open(os.path.join(here, 'raw', LIB, 'walk-2.png')).convert('RGBA'); wa = np.asarray(wimg).astype(int)
wkey = (wa[..., 0] > 170) & (wa[..., 2] > 170) & (wa[..., 1] < 110); wcols = runs((~wkey).sum(0) > 2)
wcols = [c for c in wcols if c[1] - c[0] > 30]; assert len(wcols) == 2, wcols
wm = np.asarray(wimg).copy(); wm[..., 3] = np.where(wkey, 0, 255); wcut = Image.fromarray(wm); WALK = []
for c0, c1 in wcols:
    ys = np.where((~wkey[:, c0:c1 + 1]).any(1))[0]; WALK.append(wcut.crop((c0, ys.min(), c1 + 1, ys.max() + 1)))
wbh = WALK[1].height * B[7][1] / B[7][0].height
has = lambda t, *w: any(x in (t or '').lower() for x in w)
r, w = p['rest'], p['work']; wd_, at = p.get('windup', ''), p['attack']
ref, ref_bh = B[7]  # E-0211 calibration: full height is a straight standing pose; idle A stands with bent knees (12% shorter)
# single redrawn figures (raw/lib/<name>.png, one figure on magenta) replacing library boxes, e.g. {"A7": "victoryh-1"}: scaled so the
# figure's hair top to feet equals the straight-standing B7 (a calib factor adjusts bent stances)
def single(name):
    im = Image.open(os.path.join(here, 'raw', LIB, name + '.png')).convert('RGBA'); a = np.asarray(im).astype(int)
    key = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110); ys, xs = np.where(~key)
    m = np.asarray(im).copy(); m[..., 3] = np.where(key, 0, 255); f = Image.fromarray(m).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hair = (r > 70) & (r < 175) & (g > 40) & (g < 125) & (b < 95) & (r - b > 45) & (r > g); hy = np.where(hair.sum(1) >= 6)[0][0]
    body = ys.max() - hy
    return f, body * ref_bh / ref.height
for box, name in CAL.get('use', {}).items():
    sheet, i = box[0], int(box[1:]); fig = single(name)
    (A if sheet == 'A' else B)[i] = fig
    if box in ('A0',): A[1] = fig  # idle B shows the same stand-in as idle A
# shorter mercs get a stockier stand-in, taller a leaner one (designer: "not like a child at 1.5m ... make him stockier when short"):
# height exact, width scaled by (185 / cm) ** 0.5 on top
STOCK = 1.0  # aspect ratio kept (designer: "making the character 'stockier' when shrinking is a bad idea. ok keep aspect ratio. it made the girl also kinda fat")
A = [(f, bh / CAL.get('A%d' % (0 if i == 1 and 'A0' in CAL.get('use', {}) else i), 1)) for i, (f, bh) in enumerate(A)]  # per-figure head-size corrections (calib.json)
B = [(f, bh / CAL.get('B%d' % i, 1)) for i, (f, bh) in enumerate(B)]
pick = list(A)  # box i -> sheet A box i (designer: "sheet A in general is better": no sheet B posture swaps)
# Height rule (designer: "the line should be the HEIGHT of the character. 2m = 2m tall character"): every standing pose is scaled so its
# hair top touches the line exactly; the other poses take the straight-standing serious figure's scale (with the head-size factors).
def hair_top(f):
    a = np.asarray(f).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    hair = (al > 0) & (r > 70) & (r < 175) & (g > 40) & (g < 125) & (b < 95) & (r - b > 45) & (r > g)
    return np.where(hair.sum(1) >= 3)[0][0]
STAND = {0, 1, 2, 5, 7, 8, 9, 10, 11}  # sheet A's standing figures: idle, leisure, serious, victory, work, walk
sf, sbh = A[5]  # the straight-standing serious figure sets the scale of the non-standing poses
W, H, BOX_CM = 1280, 1024, 220; NARROW = W / 5; LW = max(1, round(1 / SC))
CYAN, MAG, YEL = (0, 255, 255), (255, 0, 255), (255, 255, 0)
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im); rh = H / 3; k = 0  # D-1103 point 283: transparent, no magenta
for row in range(3):
    y0, y1 = round(row * rh), round((row + 1) * rh) - 1; ground = y1 - 8; top = y0 + 2; ppc = (ground - top) / BOX_CM
    unit = cm * ppc / (ref.height / ref_bh)  # target px per "box height" unit of the library sheets
    widths = [NARROW] * 5 if row < 2 else [NARROW] * 3 + [NARROW * 2]; x = 0
    for wd in widths:
        x0, x1 = round(x), round(x + wd) - 1
        d.rectangle((x0, y0, x1, y1), outline=CYAN, width=(2 if SC == 1 else LW))
        f, bh = pick[k]
        if k in STAND: s = cm * ppc / (f.height - hair_top(f))  # head top on the line
        else: s = (cm * ppc / (sf.height - hair_top(sf))) * sbh / bh  # the serious figure's scale, head-size factors kept
        f = f.resize((max(1, round(f.width * s * STOCK)), max(1, round(f.height * s))), Image.LANCZOS)
        cx = round(x0 + wd / 2) if f.width < wd * 0.75 or wd == NARROW else round(x0 + 6 + f.width / 2)
        im.paste(f, (min(max(cx - f.width // 2, x0 + 4), x1 - 4 - f.width), ground - f.height), f)
        if wd == NARROW:
            hy = round(ground - cm * ppc)
            for xx in range(x0 + 8, x1 - 8, 12 * LW): d.line((xx, hy, xx + 6 * LW, hy), fill=YEL, width=2 * LW)
        x += wd; k += 1
if SC != 1: im = im.resize((round(W * SC), round(H * SC)), Image.NEAREST)
im.save(out); print('ok', out, im.size)
