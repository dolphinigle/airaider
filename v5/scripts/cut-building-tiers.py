#!/usr/bin/env python3
"""Re-cut each building's tier panels from its 2x2 sheet at full resolution (UI pass, art-cuts stage).

public/img/buildings/<slug>.jpg is a 1024x1024 sheet (D-0317): tier 1 top left, tier 2 top right, tier 3 bottom left,
tier 4 bottom right. Each 512px quadrant loses the dark gutter around it and is written back at 512x512 as
<slug>-t<n>.jpg, quality 90, over the old 240px panels. The gutters are not even (8 to 14px, a few cells with a thin
second frame line), so each edge is trimmed past its last near-black line within MAX_TRIM px (at least INSET, as
gen-building-sheets.mjs trimmed); the trimmed panel is scaled back to 512 (a few px of stretch at most). The names
stay, so look.ts buildingImg() and every screen load the sharper panels without a code change. Free: no image generation.

  python3 scripts/cut-building-tiers.py            (from v5/)
"""
import glob
import os
import re

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIR = os.path.join(ROOT, 'public', 'img', 'buildings')
CELL, INSET, MAX_TRIM, QUALITY = 512, 8, 28, 90
BLACK = 8  # a gutter line's mean grey (0-255); the darkest art line on any sheet is far above it


def trim(grey, x, y):
    """The crop box of the cell at (x, y): each edge moved in past its last gutter line."""
    c = grey[y:y + CELL, x:x + CELL]
    m = CELL // 8  # judge a line by its middle, so a neighbouring edge's gutter does not count
    lines = {
        'top': [c[i, m:-m].mean() for i in range(MAX_TRIM)],
        'bottom': [c[CELL - 1 - i, m:-m].mean() for i in range(MAX_TRIM)],
        'left': [c[m:-m, i].mean() for i in range(MAX_TRIM)],
        'right': [c[m:-m, CELL - 1 - i].mean() for i in range(MAX_TRIM)],
    }
    t = {k: max([INSET] + [i + 1 for i, v in enumerate(vs) if v < BLACK]) for k, vs in lines.items()}
    return (x + t['left'], y + t['top'], x + CELL - t['right'], y + CELL - t['bottom'])


def main():
    sheets = sorted(p for p in glob.glob(os.path.join(DIR, '*.jpg')) if not re.search(r'-t\d\.jpg$', p))
    n = 0
    for path in sheets:
        slug = os.path.basename(path)[:-4]
        im = Image.open(path).convert('RGB')
        grey = np.asarray(im.convert('L')).astype(float)
        if im.size != (2 * CELL, 2 * CELL):
            print(f'skip {slug}: sheet is {im.size[0]}x{im.size[1]}, not {2 * CELL}x{2 * CELL}')
            continue
        for i, (x, y) in enumerate([(0, 0), (CELL, 0), (0, CELL), (CELL, CELL)]):
            box = trim(grey, x, y)
            tile = im.crop(box).resize((CELL, CELL), Image.LANCZOS)
            tile.save(os.path.join(DIR, f'{slug}-t{i + 1}.jpg'), quality=QUALITY, optimize=True)
            n += 1
    print(f'{len(sheets)} sheets, {n} tier panels at {CELL}x{CELL}')


if __name__ == '__main__':
    main()
