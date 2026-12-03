#!/usr/bin/env python3
"""E-0441: cut the batch's 2x2 recipe sheets (raw/) into public/img/tiles/<building slug>-<good>--<inputs>.jpg at 325 px (look.ts
recipeFile: "meal/vegetables+eggs+fish" -> "meal--vegetables-eggs-fish"), with E-0379 cut.py's gutter finder and checks (measure.json).
  python3 cut.py
"""
import importlib.util
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.join(HERE, '..')
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
RAW, SAMPLES = os.path.join(HERE, 'raw'), os.path.join(HERE, 'samples')
find = lambda prefix: os.path.join(EXP, [d for d in os.listdir(EXP) if d.startswith(prefix)][0])
spec = importlib.util.spec_from_file_location('e0379cut', os.path.join(find('E-0379-'), 'cut.py'))
E79 = importlib.util.module_from_spec(spec); spec.loader.exec_module(E79)
slug = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
recipe_file = lambda k: re.sub(r'[+ ]', '-', k.replace('/', '--', 1))
TILES = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ TILES }} from {json.dumps(os.path.join(HERE, 'gen.mjs'))};"
                                   "console.log(JSON.stringify(TILES.map(s => s.map(([b, k]) => [b, k]))))"], capture_output=True, text=True, check=True).stdout)

os.makedirs(SAMPLES, exist_ok=True)
report = {}
for f in sorted(os.listdir(RAW)):
    if not f.startswith('recipes-'):
        continue
    i = int(f[len('recipes-'):-4])
    outs = [os.path.join(IMG, 'tiles', f'{slug(b)}-{recipe_file(k)}.jpg') for b, k in TILES[i - 1]]
    report[f] = E79.cut_sheet(os.path.join(RAW, f), outs, 325, os.path.join(SAMPLES, f[:-4] + '-cuts.jpg'))
bad = 0
for k, v in report.items():
    print(k)
    for row in v:
        bad += not row[-1]
        print('  ', row)
print('cells', sum(len(v) for v in report.values()), 'flagged', bad)
json.dump(report, open(os.path.join(HERE, 'measure.json'), 'w'), indent=1, default=str)
