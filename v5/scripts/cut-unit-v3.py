# Cuts the E-0213 full set (D-0586, D-0587, D-0588: a splash-and-four-faces image, then a 14-box sprite sheet drawn on the E-0211 stand-in
# height template) into the files the GUI loads, under the v2 names (cut-unit-v2.py), and records each key in src/web/unit-art.json "v3".
# The sheets are drawn to scale: every box is 220 cm tall (E-0206 prompt-final.mjs BOX_CM) with the merc at their height_cm on its ground
# line. So the frames are NOT normalised per merc: every box maps to one canvas (CW x 512 narrow, 2*CW x 512 the attack) with its 220 cm
# on 501 px, feet on GROUND, the torso on the narrow canvas's centre. The GUI shows v3 frames at one scale (look.ts V3_K) and the
# merc's height comes from the picture itself. The template's yellow head line, when the model copied it, is keyed out.
#   python3 scripts/cut-unit-v3.py <run> [<race>-<gender>/<key> ...]    (from v5/; run = E-0213 raw/<run>; no keys: every pair there)
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.dirname(HERE); EXP = os.path.join(os.path.dirname(V5), 'experiments')
E13 = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith('E-0213-')))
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
    """The 14 boxes in reading order, (x0, y0, x1, y1) inside their cyan lines, from the line runs (E-0211 make-pose-template2.py)."""
    cy = cyan(rgb); H, W = cy.shape
    hl = runs(cy.mean(1) > 0.5)
    if not hl or hl[0][0] > 6: hl = [(-1, -1)] + hl
    if hl[-1][1] < H - 6: hl.append((H, H))
    out = []
    for k in range(len(hl) - 1):
        y0, y1 = hl[k][1] + 1, hl[k + 1][0]
        if y1 - y0 < 100: continue
        vl = runs(cy[y0 + 20:y1 - 20].mean(0) > 0.5)
        if not vl or vl[0][0] > 6: vl = [(-1, -1)] + vl
        if vl[-1][1] < W - 6: vl.append((W, W))
        out += [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
    return out

def unline(rgba):
    """Keys out the template's dashed yellow head line where the model copied it: small yellow blobs inside one thin band (a blonde
    head or a gold trim reaches past the band and stays)."""
    f = rgba[..., :3].astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
    yel = (r > 190) & (g > 150) & (b < 110) & (r - b > 110) & (rgba[..., 3] > 0)
    if not yel.any(): return rgba
    rows = yel.sum(1); y = int(rows.argmax())
    if rows[y] < rgba.shape[1] * 0.12: return rgba
    lab, n = ndimage.label(yel); out = rgba.copy()
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        if sl[0].start >= y - 7 and sl[0].stop <= y + 8: out[lab == i, 3] = 0
    return out

def specks(rgba):
    a = rgba[..., 3] > 64
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=2))
    if n < 2: return rgba
    sz = ndimage.sum(a, lab, range(1, n + 1)); out = rgba.copy()
    out[np.isin(lab, [i + 1 for i, s in enumerate(sz) if s < sz.max() * 0.003]), 3] = 0
    return out

def cut(key, splash, sheet):
    dest = os.path.join(OUT, key)
    img = np.asarray(Image.open(splash).convert('RGB'))
    sp = old.clean(old.key(img[6:1018, 6:762]))
    x0, y0, x1, y1 = old.bbox(sp[..., 3]); p = 6
    old.save(sp[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p], dest + '-splash.webp', 1, quality=90)
    for i, n in enumerate(FACES):
        f = old.key(img[i * 256 + 5:(i + 1) * 256 - 5, 773:1019])
        Image.fromarray(f, 'RGBA').resize((256, 256), Image.LANCZOS).save(dest + f'-{n}.webp', 'WEBP', quality=90, method=4)
    rgb = np.asarray(Image.open(sheet).convert('RGB')); bx = boxes(rgb)
    if len(bx) != 14: raise SystemExit(f'{key}: {len(bx)} boxes in {sheet}')
    report = []
    for i, ((x0, y0, x1, y1), n) in enumerate(zip(bx, NAMES)):
        rh = y1 - y0; s = GROUND / (rh * 331 / 341)  # the template's 220 cm run from 2 px under the box top to 8 px over its bottom (of a 341 px row)
        c = old.key(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]); c[cyan(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]), 3] = 0
        c = specks(unline(c)); a = c[..., 3] > 128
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
    run = sys.argv[1]; raw = os.path.join(E13, 'raw', run)
    keys = sys.argv[2:] or sorted(os.path.basename(p)[:-len('-sheet.png')].replace('__', '/') for p in glob.glob(os.path.join(raw, '*-sheet.png')))
    specs = {}
    for f in glob.glob(os.path.join(E13, 'specs', '*.json')):
        t = os.path.basename(f)[:-5]
        for k, v in json.load(open(f)).items():
            if not k.startswith('_'): specs[f'{t}/{k}'] = v
    meta = json.load(open(META)); v3 = meta.get('v3', {})
    for key in keys:
        f = key.replace('/', '__'); sp = specs[key]
        rep = cut(key, os.path.join(raw, f + '-splash.png'), os.path.join(raw, f + '-sheet.png'))
        v3[key] = {'cm': sp['height_cm'], **({'posture': sp['posture']} if sp.get('posture') else {})}
        print(key, 'ok', '; '.join(rep))
    meta['v3'] = dict(sorted(v3.items()))
    json.dump(meta, open(META, 'w'), indent=1); open(META, 'a').write('\n')
