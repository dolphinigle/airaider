#!/usr/bin/env python3
"""E-0416: cut the batch's two 2x2 icon sheets (raw/) into public/img/relics/<file>.png, and check every cell by code.

  python3 cut.py

E-0384 cut-alpha.py on a 2x2 grid, as E-0415 used it (the sheet's real alpha; gutters from the alpha profile; trimmed, centred, 256 px).
A '#2' cell (a second take) stays in samples/icons, and ships only if its first take fails.
Checks (measure.json): a cell passes when its sheet is RGBA, the icon is 256x256, its whole border is alpha 0 and it covers something
(coverage > 0.05); cut-alpha's notes (a cut line crossing opaque pixels) are kept beside it.
"""
import json
import os
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
EXP = os.path.join(HERE, '..')
RELICS = os.path.join(HERE, '..', '..', 'v5', 'public', 'img', 'relics')
RAW, SAMPLES = os.path.join(HERE, 'raw'), os.path.join(HERE, 'samples')
CUT_ALPHA = os.path.join(EXP, [d for d in os.listdir(EXP) if d.startswith('E-0384-')][0], 'cut-alpha.py')
fname = lambda k: k.replace('#', '_').replace(' ', '-')
# gen.mjs's ICONS, by sheet (read from the script, so the two never drift)
ICONS = json.loads(subprocess.run(['node', '--input-type=module', '-e',
                                   f"import {{ ICONS }} from {json.dumps(os.path.join(HERE, 'gen.mjs'))};"
                                   "console.log(JSON.stringify(ICONS.map(s => s.map(([g]) => g))))"],
                                  capture_output=True, text=True, check=True).stdout)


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
        res.append((n, list(a.shape), border, cov, ok))
    return res, r.stdout.strip()


def main():
    report, notes = {}, {}
    for f in sorted(os.listdir(RAW)):
        name = f[:-4]
        report[name], notes[name] = cut_icons(os.path.join(RAW, f), ICONS[int(name[6:]) - 1])
    rows = {row[0]: row for v in report.values() for row in v}
    used = []
    for n, row in rows.items():  # a first take ships if it passes, else its second take (if that passes)
        if '#' in n:
            continue
        pick = n if row[-1] else (n + '#2' if rows.get(n + '#2', [False])[-1] else None)
        if pick:
            shutil.move(os.path.join(SAMPLES, 'icons', fname(pick) + '.png'), os.path.join(RELICS, n + '.png'))
            if pick != n:
                used.append(pick)
    bad = 0
    for k, v in report.items():
        print(k, notes.get(k, ''))
        for row in v:
            bad += not row[-1]
            print('  ', row)
    print('cells', sum(len(v) for v in report.values()), 'flagged', bad, 'second takes used', used)
    json.dump({'cells': report, 'cutAlpha': notes, 'secondTakesUsed': used}, open(os.path.join(HERE, 'measure.json'), 'w'), indent=1, default=str)


if __name__ == '__main__':
    main()
