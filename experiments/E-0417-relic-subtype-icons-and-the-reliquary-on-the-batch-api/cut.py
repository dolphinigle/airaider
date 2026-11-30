#!/usr/bin/env python3
"""E-0417: cut the batch's sheets (raw/) into the game's files, and check every cut by code.

  python3 cut.py

Building (E-0415's): E-0379 cut.py's gutter finder (each cell edge found from dark flat lines, not assumed); the sheet as
public/img/buildings/<slug>.jpg and its tiers <slug>-t1..t4.jpg at 512 px. A cell passes when no cut edge is still a gutter line and the box
is 440-512 px and near square.
Icons (E-0416's): E-0384 cut-alpha.py on a 2x2 grid (the sheet's real alpha; gutters from the alpha profile; trimmed, centred, 256 px) into
public/img/relics/sub/<subtype slug>.png. A cell passes when its sheet is RGBA, the icon is 256x256, its whole border is alpha 0 and it
covers something (coverage > 0.05). A '#2' cell (a second take) stays in samples/icons and ships only if its first take fails.
Writes measure.json.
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
SUB = os.path.join(IMG, 'relics', 'sub')
RAW, SAMPLES = os.path.join(HERE, 'raw'), os.path.join(HERE, 'samples')


def find(prefix):
    return os.path.join(EXP, [d for d in os.listdir(EXP) if d.startswith(prefix)][0])


spec = importlib.util.spec_from_file_location('e0379cut', os.path.join(find('E-0379-'), 'cut.py'))
E79 = importlib.util.module_from_spec(spec); spec.loader.exec_module(E79)
CUT_ALPHA = os.path.join(find('E-0384-'), 'cut-alpha.py')

# a subtype's file name (look.ts subSlug): lowercase, spaces as hyphens; a second take keeps '_2'
fname = lambda k: k.lower().replace('#', '_').replace(' ', '-')
# gen.mjs's ICONS, by sheet (read from the script, so the two never drift)
ICONS = json.loads(subprocess.run(['node', '--input-type=module', '-e',
                                   f"import {{ ICONS }} from {json.dumps(os.path.join(HERE, 'gen.mjs'))};"
                                   "console.log(JSON.stringify(ICONS.map(s => s.map(([g]) => g))))"],
                                  capture_output=True, text=True, check=True).stdout)


def tighten(png, rows, outs, size):
    """E-0417: the Reliquary sheet's row gutter is a double line (dark, a light line, dark), and E-0379's finder cut on the light line,
    leaving about 5 px of near-black gutter under tiers 1 and 2. Each cell edge steps inward while its line is still plain gutter
    (grey mean < 30 and std < 3, darker and flatter than any wall), at most 16 px; a moved cell is cropped again and rechecked."""
    im = Image.open(png).convert('RGB')
    grey = np.asarray(im.convert('L')).astype(float)
    flat = lambda l: l.mean() < 30 and l.std() < 3
    res = []
    for (name, b, w, h, ok), out in zip(rows, outs):
        x0, y0, x1, y1 = b
        for _ in range(16):
            moved = False
            if flat(grey[y0, x0 + 8:x1 - 8]): y0 += 1; moved = True
            if flat(grey[y1 - 1, x0 + 8:x1 - 8]): y1 -= 1; moved = True
            if flat(grey[y0 + 8:y1 - 8, x0]): x0 += 1; moved = True
            if flat(grey[y0 + 8:y1 - 8, x1 - 1]): x1 -= 1; moved = True
            if not moved:
                break
        nb = (x0, y0, x1, y1)
        if nb != tuple(b):
            im.crop(nb).resize((size, size), Image.LANCZOS).save(out, quality=90, optimize=True)
            w, h = x1 - x0, y1 - y0
            ok = E79.check_box(grey, nb) and 440 <= w <= 512 and 440 <= h <= 512 and abs(w - h) <= 24
        res.append((name, nb, w, h, ok, 'tightened from ' + str(tuple(b)) if nb != tuple(b) else ''))
    return res


def cut_icons(png, names):
    tmp = os.path.join(SAMPLES, 'icons')
    os.makedirs(tmp, exist_ok=True)
    rgba = Image.open(png).mode == 'RGBA'
    r = subprocess.run([sys.executable, CUT_ALPHA, png, tmp, ','.join(fname(n) for n in names), '2'], capture_output=True, text=True, check=True)
    res = []
    for n in names:
        a = np.asarray(Image.open(os.path.join(tmp, fname(n) + '.png')).convert('RGBA'))
        al = a[..., 3]
        border = int(np.concatenate([al[0], al[-1], al[:, 0], al[:, -1]]).max())
        cov = round(float((al > 128).mean()), 2)
        ok = rgba and border == 0 and cov > 0.05 and a.shape[:2] == (256, 256)
        res.append((n, list(a.shape), border, cov, ok))
    return res, r.stdout.strip()


def main():
    os.makedirs(SAMPLES, exist_ok=True)
    os.makedirs(SUB, exist_ok=True)
    report, notes = {}, {}
    for f in sorted(os.listdir(RAW)):
        png, name = os.path.join(RAW, f), f[:-4]
        if name.startswith('building-'):
            s = name[len('building-'):]
            Image.open(png).convert('RGB').save(os.path.join(IMG, 'buildings', s + '.jpg'), quality=90, optimize=True)
            outs = [os.path.join(IMG, 'buildings', f'{s}-t{t}.jpg') for t in range(1, 5)]
            report[name] = tighten(png, E79.cut_sheet(png, outs, 512, os.path.join(SAMPLES, name + '-cuts.jpg')), outs, 512)
        elif name.startswith('icons-'):
            report[name], notes[name] = cut_icons(png, ICONS[int(name[6:]) - 1])
    rows = {row[0]: row for k, v in report.items() if k.startswith('icons-') for row in v}
    used, unfilled = [], []
    for n, row in rows.items():  # a first take ships if it passes, else its second take (if that passes)
        if '#' in n:
            continue
        pick = n if row[-1] else (n + '#2' if rows.get(n + '#2', [False])[-1] else None)
        if pick:
            shutil.move(os.path.join(SAMPLES, 'icons', fname(pick) + '.png'), os.path.join(SUB, fname(n) + '.png'))
            if pick != n:
                used.append(pick)
        else:
            unfilled.append(n)
    bad = 0
    for k, v in report.items():
        print(k, notes.get(k, ''))
        for row in v:
            bad += not row[4]
            print('  ', row)
    print('cells', sum(len(v) for v in report.values()), 'flagged', bad, 'second takes used', used, 'subtypes with no passing icon', unfilled)
    json.dump({'cells': report, 'cutAlpha': notes, 'secondTakesUsed': used, 'unfilled': unfilled},
              open(os.path.join(HERE, 'measure.json'), 'w'), indent=1, default=str)


if __name__ == '__main__':
    main()
