"""E-0462 follow-up (no background words): measure.py on raw/nobg/N-1, N-2 (real alpha) and Nop-1 (its black backdrop keyed by
nobgkey.py first, sheet-keyed.png), cut figures in raw/nobg/cut/<id>/; plus the raw alpha histogram and the backdrop colour
-> raw/nobg/measures.json
  python3 nobgmeasure.py"""
import glob, json, os
import numpy as np
from PIL import Image
from measure import run_sheet
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
M = {}
for d in sorted(glob.glob('raw/nobg/N*-[0-9]')):
    id_ = os.path.basename(d)
    im = Image.open(f'{d}/sheet.png'); a = np.asarray(im.convert('RGBA')); al = a[..., 3]
    src = f'{d}/sheet-keyed.png' if os.path.exists(f'{d}/sheet-keyed.png') else f'{d}/sheet.png'
    m = run_sheet(src, f'raw/nobg/cut/{id_}')
    ext = a[..., :3].astype(int).max(-1) <= 6
    m['raw'] = {'mode': im.mode, 'alpha0': round(float((al == 0).mean()), 3), 'alpha1_249': round(float(((al > 0) & (al < 250)).mean()), 3),
                'alpha250up': round(float((al >= 250).mean()), 3), 'near_black_px': round(float(ext.mean()), 3), 'keyed_from': src}
    m['mean'] = {'headSharp': round(float(np.mean([m[k]['headSharp'] for k in ('idle', 'hurt', 'attack')]))),
                 'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in ('idle', 'hurt', 'attack')])), 3)}
    M[id_] = m
    print(id_, m['raw'], {k: (round(m[k]['headSharp']), m[k]['hardEdge'], m[k]['h'], m[k]['key']) for k in ('idle', 'hurt', 'attack')}, m['mean'])
json.dump(M, open('raw/nobg/measures.json', 'w'), indent=1)
