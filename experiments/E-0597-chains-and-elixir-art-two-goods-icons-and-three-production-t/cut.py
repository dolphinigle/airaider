#!/usr/bin/env python3
"""E-0541's cut.py for chains' and elixir's two sheets (raw/): cut into the game's files, every cut checked by code.

  python3 cut.py

Buildings and tiles: E-0379 cut.py's gutter finder (each cell edge found from dark flat lines, not assumed), the same sizes: a building's
sheet as public/img/buildings/<slug>.jpg and its tiers <slug>-t1..t4.jpg at 512 px; tiles as public/img/tiles/<building slug>-<good>.jpg
at 325 px. Icons: E-0384 cut-alpha.py on a 2x2 grid (the sheet's real alpha; gutters from the alpha profile; trimmed, centred, 256 px)
into public/img/goods/<good>.png. A '#2' cell (a second take) goes to samples/ only.
Checks (measure.json): a sheet cell passes when no cut edge is still a gutter line and the box is 440-512 px and near square; an icon
passes when its sheet is RGBA, its whole border is alpha 0 and it covers something (coverage > 0.05).
"""
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.join(HERE, '..')
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
RAW, SAMPLES = os.path.join(HERE, 'raw'), os.path.join(HERE, 'samples')


def find(prefix):
    return os.path.join(EXP, [d for d in os.listdir(EXP) if d.startswith(prefix)][0])


spec = importlib.util.spec_from_file_location('e0379cut', os.path.join(find('E-0379-'), 'cut.py'))
E79 = importlib.util.module_from_spec(spec); spec.loader.exec_module(E79)
CUT_ALPHA = os.path.join(find('E-0384-'), 'cut-alpha.py')

slug = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
fname = lambda k: k.replace('#', '_').replace(' ', '-')
# gen.mjs's TILES and ICONS (read from the script, so the two never drift)
spec_js = subprocess.run(['node', '--input-type=module', '-e',
                          f"import {{ TILES, ICONS }} from {json.dumps(os.path.join(HERE, 'gen.mjs'))};"
                          "console.log(JSON.stringify({ t: Object.fromEntries(Object.entries(TILES).map(([s, l]) => [s, l.map(([b, g]) => [b, g])])), i: Object.fromEntries(Object.entries(ICONS).map(([s, l]) => [s, l.map(([g]) => g)])) }))"],
                         capture_output=True, text=True, check=True).stdout
SPEC = json.loads(spec_js)
TILES, ICONS = SPEC['t'], SPEC['i']


def cut_icons(png, names):
    tmp = os.path.join(SAMPLES, 'icons')
    os.makedirs(tmp, exist_ok=True)
    rgba = Image.open(png).mode == 'RGBA'
    r = subprocess.run([sys.executable, CUT_ALPHA, png, tmp, ','.join(fname(n) for n in names), '2'], capture_output=True, text=True, check=True)
    res = []
    for n in names:
        p = os.path.join(tmp, fname(n) + '.png')
        a = np.asarray(Image.open(p).convert('RGBA'))
        al = a[..., 3]
        border = int(np.concatenate([al[0], al[-1], al[:, 0], al[:, -1]]).max())
        cov = round(float((al > 128).mean()), 2)
        ok = rgba and border == 0 and cov > 0.05 and a.shape[:2] == (256, 256)
        if '#' not in n:  # shipped icons move to the game; a second take stays in samples/icons
            shutil.move(p, os.path.join(IMG, 'goods', fname(n) + '.png'))
            p = os.path.join(IMG, 'goods', fname(n) + '.png')
        res.append((n, list(a.shape), border, cov, ok))
    return res, r.stdout.strip()


def main():
    os.makedirs(SAMPLES, exist_ok=True)
    report, notes = {}, {}
    for f in sorted(os.listdir(RAW)):
        png = os.path.join(RAW, f)
        name = f[:-4]
        if name.startswith('building-'):
            s = name[len('building-'):]
            Image.open(png).convert('RGB').save(os.path.join(IMG, 'buildings', s + '.jpg'), quality=90, optimize=True)
            outs = [os.path.join(IMG, 'buildings', f'{s}-t{t}.jpg') for t in range(1, 5)]
            report[name] = E79.cut_sheet(png, outs, 512, os.path.join(SAMPLES, name + '-cuts.jpg'))
        elif name in TILES:
            outs = [os.path.join(SAMPLES, f'{slug(b)}-{fname(k)}.jpg') if '#' in k
                    else os.path.join(IMG, 'tiles', f'{slug(b)}-{fname(k)}.jpg') for b, k in TILES[name]]
            # the subscription's tool returns 1254 px sheets; E-0379's cutter reads a 1024 grid, so scale first (unscaled, each tile kept a
            # strip of its neighbour and the checks still passed)
            png = os.path.join(SAMPLES, name + '-1024.png')
            Image.open(os.path.join(RAW, f)).convert('RGB').resize((1024, 1024), Image.LANCZOS).save(png)
            report[name] = E79.cut_sheet(png, outs, 325, os.path.join(SAMPLES, name + '-cuts.jpg'))
        elif name in ICONS:
            report[name], notes[name] = cut_icons(png, ICONS[name])
    bad = 0
    for k, v in report.items():
        print(k, notes.get(k, ''))
        for row in v:
            bad += not row[-1]
            print('  ', row)
    print('cells', sum(len(v) for v in report.values()), 'flagged', bad)
    json.dump({'cells': report, 'cutAlpha': notes}, open(os.path.join(HERE, 'measure.json'), 'w'), indent=1, default=str)


if __name__ == '__main__':
    main()
