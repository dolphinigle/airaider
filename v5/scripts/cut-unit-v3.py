# Cuts the E-0213 full set (D-0586, D-0587, D-0588: a splash-and-four-faces image, then a 14-box sprite sheet drawn on the E-0211 stand-in
# height template) into the files the GUI loads, under the v2 names (cut-unit-v2.py), and records each key in src/web/unit-art.json "v3".
# The sheets are drawn to scale: every box is 220 cm tall (E-0206 prompt-final.mjs BOX_CM) with the merc at their height_cm on its ground
# line. So the frames are NOT normalised per merc: every box maps to one canvas (CW x 512 narrow, 2*CW x 512 the attack) with its 220 cm
# on 501 px, feet on GROUND, the torso on the narrow canvas's centre. The GUI shows v3 frames at one scale (look.ts V3_K) and the
# merc's height comes from the picture itself. The template's yellow head line, when the model copied it, is keyed out.
#   python3 scripts/cut-unit-v3.py <run> [<run> ...] [-- <race>-<gender>/<key> ...]   (from v5/; runs = E-0213 raw/<run>, later ones win)
#   EXP=E-0354 ... cuts another experiment's set (the four human races); EXP=E-0359 PREFIX=thrall- cuts the thrall set (D-0861) under
#   "<race>-<gender>/thrall-<key>" (keys melee, ranged, magic, spirit and the work skills).
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.dirname(HERE); EXP = os.path.join(os.path.dirname(V5), 'experiments')
E13 = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith(os.environ.get('EXP', 'E-0213') + '-')))
PREFIX = os.environ.get('PREFIX', '')
OUT = os.environ.get('OUT_DIR') or os.path.join(V5, 'public', 'img', 'units'); META = os.environ.get('META') or os.path.join(V5, 'src', 'web', 'unit-art.json')
spec = importlib.util.spec_from_file_location('old', os.path.join(HERE, 'cut-unit-sheets.py')); old = importlib.util.module_from_spec(spec); spec.loader.exec_module(old)
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']
BOX_CM, GROUND, CW = 220, 501, 640  # 220 cm = 501 px; the torso on x 320 of a 640-wide canvas leaves room for a companion or a held tool on either side (a box is about 387 px wide at this scale)

def runs(mask):
    xs = np.where(mask)[0]; g = []
    for x in xs:
        if g and x - g[-1][-1] <= 3: g[-1].append(x)
        else: g.append([x])
    return [(q[0], q[-1]) for q in g]

def cyan(rgb):
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    return (b > 150) & (g > 100) & (b - r > 50)

def boxes(rgb):
    """The 14 boxes in reading order, (x0, y0, x1, y1) inside their cyan lines. A line runs most of its row, but a weapon drawn over it
    breaks it and teal art can look like one, so each row tries thresholds from strict to loose and keeps the first that gives the
    row its expected boxes (5, 5, then 3 narrow and the wide attack)."""
    cy = cyan(rgb); H, W = cy.shape
    for th in (0.85, 0.7, 0.6, 0.5):
        hl = runs(cy.mean(1) > th)
        if not hl or hl[0][0] > 6: hl = [(-1, -1)] + hl
        if hl[-1][1] < H - 6: hl.append((H, H))
        bands = [(hl[k][1] + 1, hl[k + 1][0]) for k in range(len(hl) - 1) if hl[k + 1][0] - hl[k][1] - 1 >= 100]
        if len(bands) == 3: break
    out = []
    for (y0, y1), want in zip(bands, (5, 5, 4)):
        for th in (0.85, 0.7, 0.6, 0.5, 0.4):
            vl = runs(cy[y0 + 20:y1 - 20].mean(0) > th)
            if not vl or vl[0][0] > 6: vl = [(-1, -1)] + vl
            if vl[-1][1] < W - 6: vl.append((W, W))
            row = [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
            if len(row) == want and (want == 5 or row[-1][2] - row[-1][0] > 1.5 * (row[0][2] - row[0][0])): break
        out += row
    return out

def unline(rgba):
    """Keys out the template's dashed yellow head line where the model copied it: small yellow blobs inside one thin band (a blonde
    head or a gold trim reaches past the band and stays)."""
    f = rgba[..., :3].astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    yel = (r > 190) & (g > 150) & (b < 110) & (r - b > 110) & (rgba[..., 3] > 0)
    if not yel.any(): return rgba
    rows = yel.sum(1); y = int(rows.argmax())
    if rows[y] < rgba.shape[1] * 0.12: return rgba
    # the dashes and their fringe blended with the magenta (pinkish, e.g. 254,142,156): yellow-to-pink pixels near the line row
    near = (r > 200) & (b < 190) & (g > 80) & (rgba[..., 3] > 0)
    band = np.zeros_like(near); band[max(0, y - 6):y + 7] = True
    lab, n = ndimage.label((yel | near) & band); out = rgba.copy()
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl[0].start >= y - 6 and sl[0].stop <= y + 7 and sl[0].stop - sl[0].start <= 9: out[lab == i, 3] = 0
    # what is left of the dashes: their dark outline, as loose bits (1 to 40 px) wholly inside the band; anything bigger or reaching
    # out of the band (an ear, a hair tip, a juggled apple) is the figure and stays
    lab, n = ndimage.label(out[..., 3] > 40)
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl[0].start >= y - 9 and sl[0].stop <= y + 10 and (lab[sl] == i).sum() < 120: out[lab == i, 3] = 0
    return out

def splash_layout(rgb):
    """The splash panel and the four face boxes, inside their cyan lines, read from the picture: the model moves the divider (x 764
    at medium quality, x 750 at high), so fixed crops kept a strip of the line. Falls back to the medium layout."""
    cy = cyan(rgb); H, W = cy.shape
    col = runs(cy.mean(0) > 0.6); row = runs(cy.mean(1) > 0.6)
    lx = col[0][1] + 1 if col and col[0][0] <= 6 else 0
    rx = col[-1][0] if col and col[-1][1] >= W - 7 else W
    ty = row[0][1] + 1 if row and row[0][0] <= 6 else 0
    by = row[-1][0] if row and row[-1][1] >= H - 7 else H
    mid = [c for c in col if W * 0.55 < c[0] < W * 0.85]
    if mid:
        dx0, dx1 = mid[0]
        sep = [r for r in runs(cy[:, dx1 + 1:rx].mean(1) > 0.6) if ty + 20 < r[0] < by - 20]
        if len(sep) == 3:
            edges = [ty - 1] + [e for r in sep for e in r] + [by]
            faces = []
            for i in range(4):  # a centred square, so the 256 x 256 face is never squashed
                y0, y1, x0, x1 = edges[2 * i] + 4, edges[2 * i + 1] - 3, dx1 + 4, rx - 3; d = (y1 - y0) - (x1 - x0)
                if d > 0: y0 += d // 2; y1 = y0 + (x1 - x0)
                elif d < 0: x0 += -d // 2; x1 = x0 + (y1 - y0)
                faces.append((y0, y1, x0, x1))
            return (ty + 2, by - 2, lx + 2, dx0 - 2), faces
    return (6, 1018, 6, 762), [(i * 256 + 5, (i + 1) * 256 - 5, 773, 1019) for i in range(4)]

def specks(rgba):
    a = rgba[..., 3] > 64
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=2))
    if n < 2: return rgba
    sz = ndimage.sum(a, lab, range(1, n + 1)); out = rgba.copy()
    out[np.isin(lab, [i + 1 for i, s in enumerate(sz) if s < sz.max() * 0.003]), 3] = 0
    return out

def cut(key, splash, sheet):
    dest = os.path.join(OUT, key)
    img, img_a = old.load_sheet(splash)
    (sy0, sy1, sx0, sx1), faces = splash_layout(img)
    sp = old.clean(old.to_rgba(img[sy0:sy1, sx0:sx1], None if img_a is None else img_a[sy0:sy1, sx0:sx1]))
    x0, y0, x1, y1 = old.bbox(sp[..., 3]); p = 6
    old.save(sp[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p], dest + '-splash.webp', 1, quality=90)
    for i, n in enumerate(FACES):
        fy0, fy1, fx0, fx1 = faces[i]
        f = old.to_rgba(img[fy0:fy1, fx0:fx1], None if img_a is None else img_a[fy0:fy1, fx0:fx1])
        cf = cyan(img[fy0:fy1, fx0:fx1]); line = np.zeros_like(cf)  # a slanted or thick box line's last pixels at the crop edge:
        for k in list(range(6)) + list(range(-6, 0)):                 # an edge row or column that is mostly line (blue art stays)
            if cf[k].mean() > 0.25: line[k] = cf[k]
            if cf[:, k].mean() > 0.25: line[:, k] = cf[:, k]
        f[line, 3] = 0
        Image.fromarray(f, 'RGBA').resize((256, 256), Image.LANCZOS).save(dest + f'-{n}.webp', 'WEBP', quality=90, method=4)
    rgb, alpha = old.load_sheet(sheet); bx = boxes(rgb)
    if len(bx) != 14: raise SystemExit(f'{key}: {len(bx)} boxes in {sheet}')
    report = []
    for i, ((x0, y0, x1, y1), n) in enumerate(zip(bx, NAMES)):
        rh = y1 - y0; s = GROUND / (rh * 331 / 341)  # the template's 220 cm run from 2 px under the box top to 8 px over its bottom (of a 341 px row)
        c = old.to_rgba(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3], None if alpha is None else alpha[y0 + 3:y1 - 3, x0 + 3:x1 - 3])
        band = np.zeros(c.shape[:2], bool); band[:6] = band[-6:] = True; band[:, :6] = band[:, -6:] = True
        c[cyan(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]) & band, 3] = 0  # only the line's fringe at the box edge: blue and teal art inside stays
        c = old.clean(unline(c)); a = c[..., 3] > 128  # specks, and a neighbour box's weapon tip that reached in at the side (a blob on the edge under 15% of the figure)
        if not a.any(): raise SystemExit(f'{key}: box {n} is empty')
        ys, xs = np.where(a); feet = ys.max(); box_ground = (y1 - 3) - (y0 + 3) - 8 * rh / 341
        g = feet if abs(feet - box_ground) < 14 * rh / 341 else box_ground  # feet on the line snap to it; a leap stays in the air
        top = ys.min(); fh = g - top
        band = a[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.55 * fh))]
        if n == 'attack': band = band[:, :band.shape[1] // 2]  # the body is in the left half; the reach runs right
        bxs = np.where(band)[1]
        ax = float(np.median(bxs)) if len(bxs) else c.shape[1] / 2
        im = Image.fromarray(c, 'RGBA'); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CW if n == 'attack' else CW, 512))
        px = round(CW / 2 - ax * s)  # the torso on the narrow canvas's centre; the attack's reach runs right from there
        cv.paste(im, (px, round(GROUND - g * s)), im)
        clip = np.asarray(cv)[..., 3]; edge = int((clip[:, :2] > 128).sum() + (clip[:, -2:] > 128).sum() + (clip[:2] > 128).sum())
        if edge: report.append(f'{n} touches the canvas edge ({edge} px)')
        cv.save(dest + f'-{n}.webp', 'WEBP', quality=90, method=4)
    return report

if __name__ == '__main__':
    # runs in order, later ones win: python3 scripts/cut-unit-v3.py full redo1 redo2 [-- key ...]; a merc is cut from the latest run that
    # holds both its splash and its sheet
    args = sys.argv[1:]; run_names = args[:args.index('--')] if '--' in args else args; only = args[args.index('--') + 1:] if '--' in args else []
    src = {}
    for run in run_names:
        raw = os.path.join(E13, 'raw', run)
        for p in glob.glob(os.path.join(raw, '*-sheet.png')):
            f = os.path.basename(p)[:-len('-sheet.png')]
            if os.path.exists(os.path.join(raw, f + '-splash.png')): src[f.replace('__', '/' + PREFIX)] = (raw, f)
    specs = {}
    for f in glob.glob(os.path.join(E13, 'specs', '*.json')):
        t = os.path.basename(f)[:-5]
        for k, v in json.load(open(f)).items():
            if not k.startswith('_'): specs[f'{t}/{PREFIX}{k}'] = v
    meta = json.load(open(META)); v3 = meta.get('v3', {})
    for key in sorted(only or src):
        raw, f = src[key]; sp = specs[key]
        try: rep = cut(key, os.path.join(raw, f + '-splash.png'), os.path.join(raw, f + '-sheet.png'))
        except SystemExit as e: print(key, 'FAILED', e); continue
        v3[key] = {'cm': sp['height_cm'], **({'posture': sp['posture']} if sp.get('posture') else {})}
        print(key, os.path.basename(raw), 'ok', '; '.join(rep))
    meta['v3'] = dict(sorted(v3.items()))
    json.dump(meta, open(META, 'w'), indent=1); open(META, 'a').write('\n')
