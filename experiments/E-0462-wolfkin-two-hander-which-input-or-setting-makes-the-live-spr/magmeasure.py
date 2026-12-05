"""E-0462 follow-up (magenta): key every raw/magenta/<V>-<n>/sheet.png with key_magenta2.py (-> sheet-keyed.png, fringe, outline,
interior), then measure.py's head sharpness and hard edge on the keyed sheet (real alpha; its cyan lines put back in
sheet-keyed-lines.png so measure.py finds the cells), cut figures in raw/magenta/cut/<id>/.
References for the southerner woman m17-mx6cg20h (no calls; copied to raw/magenta/ref/ so E-0461's folder stays untouched):
E-0461 A1, A2 (today's live prompt, transparent output) and D1 (opaque on magenta, no outline line) keyed by key_magenta2 too.
  python3 magmeasure.py   -> raw/magenta/measures.json"""
import glob, json, os, shutil
import numpy as np
from measure import run_sheet
import key_magenta2 as K
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
E461 = '../E-0461-live-sprite-sheets-soft-and-not-chibi-prompt-fixes-on-transp/raw/m17-mx6cg20h'
for v in ('A1', 'A2', 'D1'):
    d = f'raw/magenta/ref/m17-{v}'; os.makedirs(d, exist_ok=True)
    if not os.path.exists(f'{d}/sheet.png'): shutil.copy(f'{E461}/{v}/sheet.png', f'{d}/sheet.png')
M = {}
dirs = sorted(glob.glob('raw/magenta/[A-Z]*-[0-9]')) + sorted(glob.glob('raw/magenta/ref/*'))
for d in dirs:
    id_ = os.path.basename(d)
    transparent = id_ in ('m17-A1', 'm17-A2')
    k = None if transparent else K.run(f'{d}/sheet.png')
    src = f'{d}/sheet.png'
    if not transparent:
        # measure.py finds the cells from the sheet's cyan lines, which the key clears: a copy with them put back (cut_cell clears them)
        from PIL import Image
        raw = np.asarray(Image.open(f'{d}/sheet.png').convert('RGB')); kk = np.asarray(Image.open(f'{d}/sheet-keyed.png')).copy()
        cy = K.cyan_of(raw); kk[cy, :3] = raw[cy]; kk[cy, 3] = 255
        src = f'{d}/sheet-keyed-lines.png'; Image.fromarray(kk, 'RGBA').save(src)
    m = run_sheet(src, f'raw/magenta/cut/{id_}')
    m['mean'] = {'headSharp': round(float(np.mean([m[f]['headSharp'] for f in ('idle', 'hurt', 'attack')]))),
                 'hardEdge': round(float(np.mean([m[f]['hardEdge'] for f in ('idle', 'hurt', 'attack')])), 3)}
    if k: m['key'] = {x: k[x] for x in ('K', 'bgShare', 'pockets', 'total', 'cells')}
    M[id_] = m
    t = k['total'] if k else {}
    print(id_, m['mean'], {f: (round(m[f]['headSharp']), m[f]['h']) for f in ('idle', 'hurt', 'attack')},
          {x: t.get(x) for x in ('rawFringe', 'fringe', 'paleFringe', 'framesWithFringe', 'outline', 'outlineMin', 'interior', 'interiorShare')})
json.dump(M, open('raw/magenta/measures.json', 'w'), indent=1)
