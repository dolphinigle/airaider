# E-0213 automatic sheet check: python3 check-sheets.py <run>  ->  raw/<run>/check.json and a printed list of problems
# Per sheet: the 14 boxes are found (v5/scripts/cut-unit-v3.py boxes()); each box is keyed; flags an empty box, a figure cut by the box's
# top, left or right line (an edge run longer than EDGE px), and, for the standing poses (idle A/B, serious, walk A/B), a head top more
# than TOL of the height off the merc's height line (the template's yellow line at height_cm of a 220 cm box). Splash: the panel's
# figure must exist and fill a fair share of it. The eye check comes after; this only sorts what to look at first.
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.join(here, '..', '..', 'v5')
spec = importlib.util.spec_from_file_location('cut', os.path.join(V5, 'scripts', 'cut-unit-v3.py')); cut = importlib.util.module_from_spec(spec); spec.loader.exec_module(cut)
NAMES = cut.NAMES; STAND = {'idle', 'idle-b', 'serious', 'walk', 'walk-b'}; EDGE, TOL = 40, 0.07
run = sys.argv[1]; raw = os.path.join(here, 'raw', run)
specs = {}
for f in glob.glob(os.path.join(here, 'specs', '*.json')):
    t = os.path.basename(f)[:-5]
    for k, v in json.load(open(f)).items():
        if not k.startswith('_'): specs[f'{t}__{k}'] = v
out = {}
for p in sorted(glob.glob(os.path.join(raw, '*-sheet.png'))):
    fid = os.path.basename(p)[:-len('-sheet.png')]; sp = specs.get(fid)
    if not sp: continue
    probs = []; rgb = np.asarray(Image.open(p).convert('RGB')); bx = cut.boxes(rgb)
    if len(bx) != 14: out[fid] = [f'{len(bx)} boxes']; continue
    for (x0, y0, x1, y1), n in zip(bx, NAMES):
        c = cut.old.key(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]); c[cut.cyan(rgb[y0 + 3:y1 - 3, x0 + 3:x1 - 3]), 3] = 0
        c = cut.specks(cut.unline(c)); a = c[..., 3] > 128
        if a.sum() < 0.02 * a.size: probs.append(f'{n}: nearly empty'); continue
        e = {'top': int(a[:3].any(0).sum()), 'left': int(a[:, :3].any(1).sum()), 'right': int(a[:, -3:].any(1).sum())}
        if n == 'attack': e.pop('right')
        for side, v in e.items():
            if v > EDGE: probs.append(f'{n}: cut at the {side} ({v} px)')
        if n in STAND:
            rh = y1 - y0; ground = (y1 - 3) - (y0 + 3) - 8 * rh / 341; ppc = rh * 331 / 341 / 220
            line = ground - sp['height_cm'] * ppc; top = np.where(a.sum(1) >= 3)[0].min()
            off = (line - top) / (sp['height_cm'] * ppc)  # >0: taller than asked
            if abs(off) > TOL: probs.append(f'{n}: head {off:+.0%} off the line')
    s = os.path.join(raw, fid + '-splash.png')
    if os.path.exists(s):
        img = np.asarray(Image.open(s).convert('RGB')); k = cut.old.key(img[6:1018, 6:762]); fill = (k[..., 3] > 128).mean()
        if fill < 0.12: probs.append(f'splash: figure fills only {fill:.0%} of the panel')
    out[fid] = probs
json.dump(out, open(os.path.join(raw, 'check.json'), 'w'), indent=1)
bad = {k: v for k, v in out.items() if v}
for k, v in bad.items(): print(k, '|', '; '.join(v))
print(f'{len(out)} sheets, {len(bad)} with problems')
