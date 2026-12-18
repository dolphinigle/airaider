"""E-0568 (E-0476's cutter): cut Pillory Hall's and the Watchtower's sheets into the game's files with the Armory's own cutters (reused, not copied):
   building-<slug>.png -> v5/public/img/buildings/<slug>.jpg + <slug>-t1..t4.jpg (512), E-0379 cut.py cut_sheet (gutters found)
   room-*.png / chibi-*.png -> img/hold/rooms|chibi (/home/irvan/airaider-assets/hold), E-0430 cut.py room() and chibi()
   Writes JPG copies of every cut to raw/cut/ for the Haiku checks.   python3 cut.py"""
import os, sys, glob, importlib.util, json
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(H); RAW = os.path.join(H, 'raw'); CUT = os.path.join(RAW, 'cut')
os.makedirs(CUT, exist_ok=True)
find = lambda p: glob.glob(os.path.join(EXP, p + '*'))[0]
spec = importlib.util.spec_from_file_location('e0379cut', os.path.join(find('E-0379-'), 'cut.py')); E79 = importlib.util.module_from_spec(spec); spec.loader.exec_module(E79)
# E-0430 cut.py runs its own loop at import: take its functions only (everything before the DO table), then point them at this folder
src = open(os.path.join(find('E-0430-'), 'cut.py')).read(); E30 = {'__file__': os.path.join(find('E-0430-'), 'cut.py')}
exec(compile(src[:src.index('DO = {')], 'e0430cut', 'exec'), E30); E30['RAW'], E30['CUT'] = RAW, CUT
IMG = os.path.join(EXP, '..', 'v5', 'public', 'img', 'buildings')
report = {}
for png in sorted(glob.glob(os.path.join(RAW, '*.png'))):
    n = os.path.basename(png)[:-4]
    if n.startswith('building-'):
        s = n[len('building-'):]
        Image.open(png).convert('RGB').save(os.path.join(IMG, s + '.jpg'), quality=90, optimize=True)
        report[n] = E79.cut_sheet(png, [os.path.join(IMG, f'{s}-t{t}.jpg') for t in range(1, 5)], 512, os.path.join(CUT, n + '-cuts.jpg'))
        for t in range(1, 5): Image.open(os.path.join(IMG, f'{s}-t{t}.jpg')).save(os.path.join(CUT, f'{n}-t{t}.jpg'), quality=88)
    elif n.startswith('room-'): continue  # the small sheets are only the tiers' reference
    elif n.startswith('tier-'):  # one room a picture: the middle 16:9, at the hold's 1520 x 855
        _, slug, place, t = n.split('-'); im = Image.open(png).convert('RGB'); w, h = im.size; s = min(w / 16, h / 9); cw, ch = round(16 * s), round(9 * s)
        x, y = (w - cw) // 2, h - ch  # the floor runs to the bottom edge: crop the top
        im = im.crop((x, y, x + cw, y + ch)).resize((1520, 855), Image.LANCZOS); E30['save'](im, f'rooms/{slug}-{place}-t{t}'); im.save(os.path.join(CUT, n + '.jpg'), quality=88); report[n] = [w, h]
    elif n.startswith('chibi-'): E30['chibi'](n); report[n] = 'cut 6'
    else: continue
    print(n, report[n])
json.dump(report, open(os.path.join(H, 'measure.json'), 'w'), indent=1, default=str)
