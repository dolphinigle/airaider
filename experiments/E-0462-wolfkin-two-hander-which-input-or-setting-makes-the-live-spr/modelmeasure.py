"""E-0462 follow-up (model): measure.py on the subscription draws raw/model/sub-<n> (real alpha, at their own size 1402-1414 px wide,
and again Lanczos-scaled to 1280 wide, the API sheets' width, as 'sub-<n>@1280': Laplacian variance falls with upscaling, so a bigger
sheet reads softer at the same drawing) and the API gpt-image-2 opaque draw raw/model/Gop-1 (its drawn light checkerboard keyed by
modelkey.py first, sheet-keyed.png). Cut figures in raw/model/cut/<id>/; plus the raw alpha shares -> raw/model/measures.json
  python3 modelmeasure.py"""
import glob, json, os
import numpy as np
from PIL import Image
from measure import run_sheet
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
M = {}


def one(id_, src, raw):
    im = Image.open(raw); a = np.asarray(im.convert('RGBA')); al = a[..., 3]
    m = run_sheet(src, f'raw/model/cut/{id_}')
    m['raw'] = {'mode': im.mode, 'size': list(im.size), 'alpha0': round(float((al == 0).mean()), 3), 'alpha1_249': round(float(((al > 0) & (al < 250)).mean()), 3),
                'alpha250up': round(float((al >= 250).mean()), 3), 'keyed_from': src}
    m['mean'] = {'headSharp': round(float(np.mean([m[k]['headSharp'] for k in ('idle', 'hurt', 'attack')]))),
                 'hardEdge': round(float(np.mean([m[k]['hardEdge'] for k in ('idle', 'hurt', 'attack')])), 3)}
    M[id_] = m
    print(id_, m['raw']['size'], m['grid'] if 'grid' in m else '', {k: (round(m[k]['headSharp']), m[k]['hardEdge'], m[k]['h'], m[k]['key']) for k in ('idle', 'hurt', 'attack')}, m['mean'])


for d in sorted(glob.glob('raw/model/sub-[0-9]')):
    id_ = os.path.basename(d); p = f'{d}/sheet.png'
    one(id_, p, p)
    im = Image.open(p); w, h = im.size; q = f'{d}/sheet-1280.png'
    im.resize((1280, round(h * 1280 / w)), Image.LANCZOS).save(q)
    one(f'{id_}@1280', q, p)
for d in sorted(glob.glob('raw/model/Gop-[0-9]')):
    one(os.path.basename(d), f'{d}/sheet-keyed.png', f'{d}/sheet.png')
json.dump(M, open('raw/model/measures.json', 'w'), indent=1)
