# Cuts the E-0388 foe sheets (D-1103 points 168-169: one sheet per enemy type, two rows of three narrow boxes and one wide box, drawn
# on the foe height template) into the files the GUI loads (public/img/units/foes/type/<slug>-<frame>.webp), and records each type in src/web/foe-art.json.
#   row 1: idle (base-1), idle-b (base-2), windup, attack (wide); row 2: hurt (damaged), corpse, cast-windup, cast (wide).
# The sheets are drawn to scale: every box stands for 330 cm (E-0388 make-template.py: from 3 px under the row's top to 12 px over its
# bottom, of a 512 px row), the figure at its height_cm on the box's ground line. Each box maps to one canvas at the v3 mercs' scale
# (cut-unit-v3.py: 220 cm on 501 px), so foes and mercs share one scale in the GUI: 768 px tall (330 cm on 751 px, feet on GROUND),
# 640 wide (1280 for the wide boxes), the body on the narrow canvas's centre. The face is a square cut from the head of idle.
#   python3 scripts/cut-foe-sheets.py <run> [<run> ...] [-- <slug> ...]   (from v5/; runs = E-0388 raw/<run>, later ones win)
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.dirname(HERE); EXP = os.path.join(os.path.dirname(V5), 'experiments')
E88 = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith('E-0388-')))
# a folder of its own: the type slugs Eldritch and Unknown are also the old family sheets' file names
OUT = os.environ.get('OUT_DIR') or os.path.join(V5, 'public', 'img', 'units', 'foes', 'type'); META = os.path.join(V5, 'src', 'web', 'foe-art.json')
def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py')); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m
old, v3 = load('cut-unit-sheets'), load('cut-unit-v3')
NAMES = ['idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'cast-windup', 'cast']
WIDE = {'attack', 'cast'}
BOX_CM, CW, CH = 330, 640, 768
GROUND = CH - 11                    # feet; the 330 cm box top lands 6 px under the canvas top
PPC = 501 / 220                     # the v3 mercs' px a cm

def boxes(rgb):
    """The 8 boxes in reading order, (x0, y0, x1, y1) inside their cyan lines: two rows, each three narrow boxes and one wide one.
    As cut-unit-v3.boxes: per row, thresholds from strict to loose until the row gives its four boxes, the last one wide."""
    cy = v3.cyan(rgb); H, W = cy.shape
    for th in (0.85, 0.7, 0.6, 0.5):
        hl = v3.runs(cy.mean(1) > th)
        if not hl or hl[0][0] > 6: hl = [(-1, -1)] + hl
        if hl[-1][1] < H - 6: hl.append((H, H))
        bands = [(hl[k][1] + 1, hl[k + 1][0]) for k in range(len(hl) - 1) if hl[k + 1][0] - hl[k][1] - 1 >= 150]
        if len(bands) == 2: break
    out = []
    for (y0, y1) in bands:
        for th in (0.85, 0.7, 0.6, 0.5, 0.4):
            vl = v3.runs(cy[y0 + 20:y1 - 20].mean(0) > th)
            if not vl or vl[0][0] > 6: vl = [(-1, -1)] + vl
            if vl[-1][1] < W - 6: vl.append((W, W))
            row = [(vl[c][1] + 1, y0, vl[c + 1][0], y1) for c in range(len(vl) - 1) if vl[c + 1][0] - vl[c][1] > 60]
            if len(row) == 4 and row[-1][2] - row[-1][0] > 1.5 * (row[0][2] - row[0][0]): break
        out += row
    return out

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

def cut(slug, sheet, cm):
    rgb = np.asarray(Image.open(sheet).convert('RGB')); bx = boxes(rgb)
    if len(bx) != 8: raise SystemExit(f'{slug}: {len(bx)} boxes in {sheet}')
    report, idle = [], None
    for (x0, y0, x1, y1), n in zip(bx, NAMES):
        rh = y1 - y0; s = BOX_CM * PPC / (rh * 496 / 512)
        c = old.key(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3])
        band = np.zeros(c.shape[:2], bool); band[:6] = band[-6:] = True; band[:, :6] = band[:, -6:] = True
        c[v3.cyan(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]) & band, 3] = 0
        c = clean(v3.unline(c), right_edge=n not in WIDE); a = c[..., 3] > 128
        if not a.any(): raise SystemExit(f'{slug}: box {n} is empty')
        ys, xs = np.where(a); feet = ys.max(); box_ground = (y1 - 3) - (y0 + 3) - 12 * rh / 512
        g = feet if abs(feet - box_ground) < 20 * rh / 512 else box_ground   # feet on the line snap to it; a floating figure stays up
        top = ys.min(); fh = max(1, g - top)
        # a drawn drop shadow under the feet comes out dark magenta, which the key leaves: magenta-hued pixels in the bottom band go
        f = c[..., :3].astype(int); r_, g_, b_ = f[..., 0], f[..., 1], f[..., 2]
        sh = (r_ - g_ > 30) & (b_ - g_ > 30) & (b_ > 0.6 * r_); sh[:int(g - 0.06 * fh)] = False
        c[sh, 3] = 0; a = c[..., 3] > 128
        bnd = a[max(0, int(g - 0.85 * fh)):max(1, int(g - 0.25 * fh))]
        if n in WIDE: bnd = bnd[:, :bnd.shape[1] // 2]   # the body is in the left half; the reach runs right
        bxs = np.where(bnd)[1]
        ax = float(np.median(bxs)) if len(bxs) else c.shape[1] / 4
        im = Image.fromarray(c, 'RGBA'); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        cv = Image.new('RGBA', (2 * CW if n in WIDE else CW, CH))
        cv.paste(im, (round(CW / 2 - ax * s), round(GROUND - g * s)), im)
        clip = np.asarray(cv)[..., 3]; edge = int((clip[:, :2] > 128).sum() + (clip[:, -2:] > 128).sum() + (clip[:2] > 128).sum())
        if edge: report.append(f'{n} touches the canvas edge ({edge} px)')
        if n == 'idle': idle = np.asarray(cv)
        cv.save(os.path.join(OUT, f'{slug}-{n}.webp'), 'WEBP', quality=90, method=4)
    face(idle, cm).save(os.path.join(OUT, f'{slug}-face.webp'), 'WEBP', quality=90, method=4)
    return report

if __name__ == '__main__':
    args = sys.argv[1:]; run_names = args[:args.index('--')] if '--' in args else args; only = args[args.index('--') + 1:] if '--' in args else []
    specs = {k: v for k, v in json.load(open(os.path.join(E88, 'specs.json'))).items() if not k.startswith('_')}
    src = {}
    for run in run_names:
        for p in glob.glob(os.path.join(E88, 'raw', run, '*-sheet.png')): src[os.path.basename(p)[:-len('-sheet.png')]] = p
    meta = json.load(open(META)) if os.path.exists(META) else {}
    os.makedirs(OUT, exist_ok=True)
    for slug in sorted(only or src):
        sp = specs[slug]
        try: rep = cut(slug, src[slug], sp['height_cm'])
        except SystemExit as e: print(slug, 'FAILED', e); continue
        meta[slug] = {'type': sp['type'], 'cm': sp['height_cm']}
        print(slug, 'ok', '; '.join(rep))
    json.dump(dict(sorted(meta.items())), open(META, 'w'), indent=1); open(META, 'a').write('\n')
