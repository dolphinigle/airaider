"""E-0462 follow-up: measure.py on the six sharp-template outputs (cut figures in raw/sharp/cut/<id>/) -> raw/sharp/measures.json
  python3 sharpmeasure.py"""
import glob, json, os
from measure import run_sheet
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
M = {}
for d in sorted(glob.glob('raw/sharp/[KLM]-[0-9]')):
    id_ = os.path.basename(d)
    M[id_] = run_sheet(f'{d}/sheet.png', f'raw/sharp/cut/{id_}')
    m = M[id_]; print(id_, m['size'], 'alpha0', m['alpha0'], m['grid'], {k: (round(m[k]['headSharp']), m[k]['hardEdge'], m[k]['key']) for k in ('idle', 'hurt', 'attack')})
json.dump(M, open('raw/sharp/measures.json', 'w'), indent=1)
