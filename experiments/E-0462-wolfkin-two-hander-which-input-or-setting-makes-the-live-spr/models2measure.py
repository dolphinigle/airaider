"""E-0462 follow-up (models2): measure.py (unchanged) on the six transparent sheets raw/models2/<V>-<n>/ (all RGBA, 1280x1008): on the
returned sheet.png ('<id>') and on models2key.py's sheet-keyed.png ('<id>@key', the veil some 2.6 sheets carry keyed to 0; run
models2key.py first). Cut figures in raw/models2/cut/<id>[@key]/, plus the raw alpha shares and the C2PA generator -> raw/models2/measures.json
  python3 models2measure.py"""
import glob, json, os
import numpy as np
from PIL import Image
import measure
from measure import run_sheet
from c2pa import gen
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
_cells = measure.cells


def cells(sheet):
    """measure.cells, but when the sheet's own lines leave the attack cell wider than 560 px (S26-1 drew no line at x 768 in row 3,
    so its 'attack' cell held the wind-up figure too), the fixed grid of thirds (t-v76's: attack = row 3, x 771-1277)"""
    c = _cells(sheet)
    if c['attack'].shape[1] > 560:
        H, W = sheet.shape[:2]; rh = H / 3; R = lambda y: int(round(y))
        c = {'idle': sheet[3:R(rh) - 3, 3:253], 'hurt': sheet[R(rh) + 3:R(2 * rh) - 3, 259:509], 'attack': sheet[R(2 * rh) + 3:H - 3, 771:W - 3], '_grid': 'thirds (lines left the attack cell 2 figures wide)'}
    return c


measure.cells = cells
M = {}
for d in sorted(glob.glob('raw/models2/[FS]*-[0-9]')):
    id_ = os.path.basename(d); p = f'{d}/sheet.png'
    im = Image.open(p); al = np.asarray(im.convert('RGBA'))[..., 3]
    for src, mid in ((p, id_), (f'{d}/sheet-keyed.png', id_ + '@key')):
        m = run_sheet(src, f'raw/models2/cut/{mid}')
        m['raw'] = {'mode': im.mode, 'size': list(im.size), 'alpha0': round(float((al == 0).mean()), 3), 'alpha1_249': round(float(((al > 0) & (al < 250)).mean()), 3),
                    'alpha250up': round(float((al >= 250).mean()), 3)}
        m['c2pa'] = gen(p)['generator']
        m['mean'] = {'headSharp': round(float(np.mean([m[k]['headSharp'] for k in ('idle', 'hurt', 'attack')]))),
                     'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in ('idle', 'hurt', 'attack')])), 3)}
        M[mid] = m
        print(mid, m['grid'], {k: (round(m[k]['headSharp']), m[k]['hardEdge'], m[k]['h'], m[k]['key']) for k in ('idle', 'hurt', 'attack')}, m['mean'])
json.dump(M, open('raw/models2/measures.json', 'w'), indent=1)
