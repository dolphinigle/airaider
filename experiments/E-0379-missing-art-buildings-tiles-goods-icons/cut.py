#!/usr/bin/env python3
"""E-0379: cut the 2x2 sheets in raw/ into the game's files, and measure the cuts.

  python3 cut.py            (from anywhere)

Buildings (raw/building-<slug>.png): the sheet as public/img/buildings/<slug>.jpg and its tiers as <slug>-t1..t4.jpg at 512 px
(cut-building-tiers.py's size and quality). Tiles (raw/tiles-N.png): public/img/tiles/<building slug>-<good>.jpg at 325 px
(the Farm's size); a '#2' take goes to samples/ only. Each cell edge is found, not assumed: a gutter is a run of lines (rows or
columns, judged over the middle of that cell's span) that are dark (mean grey < 60) and flat (std < 7); a sheet's gutter can sit
16 px off the centre (the Captive Market's). The cell is cut PAD px inside the gutter; an edge with no gutter line is cut INSET px in.
Icons (raw/icons-N.png): the E-0212 cut.py keyed flood fill, on quarters instead of ninths, to public/img/goods/<good>.png (256 px).
Prints each cell's box and a check: no cut edge line may still be a gutter line, and every icon's border must be fully transparent.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
RAW, SAMPLES = os.path.join(HERE, 'raw'), os.path.join(HERE, 'samples')
N, HALF, SEARCH, PAD, INSET = 1024, 512, 40, 2, 4

slug = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
TILES = {  # sheet -> [(building, key)], reading order; '#2' = second take
    1: [('Workshop', 'bombs'), ('Tailor', 'gloves'), ('Alchemy Lab', 'fragrance'), ('Alchemy Lab', 'fragrance#2')],
    2: [('Kitchen', 'roast'), ('Shrine', 'charms'), ('Laboratory', 'magic scrolls'), ("Hunter's Lodge", 'mushrooms')],
    3: [('Work Yard', 'clay'), ('Shrine', 'charms#2'), ('Laboratory', 'magic scrolls#2'), ('Apothecary', 'poison')],
}
ICONS = {1: ['mushrooms', 'bombs', 'gloves', 'fragrance'], 2: ['poison', 'roast', 'charms', 'magic scrolls']}


def gutter(m, s):
    return (m < 60) & (s < 7)


def profile(grey, axis, lo, hi):
    """Mean and std of every line across the band lo..hi (axis 0: columns judged over rows lo..hi; axis 1: rows over columns)."""
    band = grey[lo:hi, :] if axis == 0 else grey[:, lo:hi]
    return band.mean(axis=axis), band.std(axis=axis)


def runs(mask, idx):
    out, cur = [], None
    for i in idx:
        if mask[i]:
            cur = [i, i] if cur is None else [cur[0], i]
        elif cur is not None:
            out.append(tuple(cur)); cur = None
    if cur is not None:
        out.append(tuple(cur))
    return out


def edges(grey, axis, cell_lo, cell_hi, k):
    """Start and end of cell k (0 or 1) along one axis, the lines judged over the middle of the cell's span cell_lo..cell_hi."""
    q = (cell_hi - cell_lo) // 8
    m, s = profile(grey, axis, cell_lo + q, cell_hi - q)
    g = gutter(m, s)
    # the inner gutter: the run nearest the centre
    inner = runs(g, range(HALF - SEARCH, HALF + SEARCH))
    if inner:
        a, b = min(inner, key=lambda r: abs((r[0] + r[1]) / 2 - HALF))
        cut_end, cut_start = a - PAD, b + 1 + PAD
    else:
        cut_end, cut_start = HALF - INSET, HALF + INSET
    if k == 0:  # outer edge at 0
        outer = [r for r in runs(g, range(0, SEARCH)) if r[0] <= 6]
        return (max(r[1] for r in outer) + 1 + PAD if outer else INSET), cut_end
    outer = [r for r in runs(g, range(N - SEARCH, N)) if r[1] >= N - 7]
    return cut_start, (min(r[0] for r in outer) - PAD if outer else N - INSET)


def boxes(grey):
    """Four (x0, y0, x1, y1) boxes in reading order; each cell's columns judged over its own rows and vice versa."""
    out = []
    for r in range(2):
        for c in range(2):
            ry = (r * HALF, (r + 1) * HALF)
            cx = (c * HALF, (c + 1) * HALF)
            x0, x1 = edges(grey, 0, ry[0], ry[1], c)
            y0, y1 = edges(grey, 1, cx[0], cx[1], r)
            out.append((x0, y0, x1, y1))
    return out


def check_box(grey, b):
    """True when none of the cut cell's four outermost lines is still a gutter line."""
    x0, y0, x1, y1 = b
    cell = grey[y0:y1, x0:x1]
    q = 8
    lines = [cell[0, q:-q], cell[-1, q:-q], cell[q:-q, 0], cell[q:-q, -1]]
    return not any(gutter(l.mean(), l.std()) for l in lines)


def cut_sheet(png, outs, size, overlay):
    im = Image.open(png).convert('RGB')
    grey = np.asarray(im.convert('L')).astype(float)
    bs = boxes(grey)
    ov = im.copy(); d = ImageDraw.Draw(ov)
    res = []
    for b, out in zip(bs, outs):
        d.rectangle(b, outline=(0, 255, 0), width=2)
        w, h = b[2] - b[0], b[3] - b[1]
        ok = check_box(grey, b) and 440 <= w <= 512 and 440 <= h <= 512 and abs(w - h) <= 24
        res.append((os.path.basename(out), b, w, h, ok))
        if out:
            im.crop(b).resize((size, size), Image.LANCZOS).save(out, quality=90, optimize=True)
    ov.resize((512, 512)).save(overlay, quality=85)
    return res


def cut_icons(png, names):
    # D-1103 point 283: a sheet drawn on real transparency is cut by its alpha (E-0384 cut-alpha.py, a 2 x 2 grid); an older magenta one
    # by E-0212's keyer below.
    if Image.open(png).mode == 'RGBA':
        e84 = [d for d in os.listdir(os.path.join(HERE, '..')) if d.startswith('E-0384-')][0]
        subprocess.run([sys.executable, os.path.join(HERE, '..', e84, 'cut-alpha.py'), png, os.path.join(IMG, 'goods'), ','.join(n.replace(' ', '-') for n in names), '2'], check=True)
        src = None
    sub = os.path.join(HERE, 'cut_icons_tmp.py')
    src = '' if src is None else open(os.path.join(HERE, '..', [d for d in os.listdir(os.path.join(HERE, '..')) if d.startswith('E-0212-')][0], 'cut.py')).read()
    if src:
        open(sub, 'w').write(src.replace('cw = W / 3', 'cw = W / 2').replace('(i % 3)', '(i % 2)').replace('(i // 3)', '(i // 2)'))
        try:
            subprocess.run([sys.executable, sub, png, os.path.join(IMG, 'goods'), ','.join(names)], check=True)
        finally:
            os.remove(sub)
    res = []
    for n in names:
        a = np.asarray(Image.open(os.path.join(IMG, 'goods', n.replace(' ', '-') + '.png')))
        al = a[..., 3]
        border = np.concatenate([al[0], al[-1], al[:, 0], al[:, -1]])
        rgb = a[..., :3].astype(int)
        magenta = int(((al > 128) & (rgb[..., 0] > 200) & (rgb[..., 2] > 200) & (rgb[..., 1] < 80)).sum())
        res.append((n, a.shape, int(border.max()), round(float((al > 128).mean()), 2), magenta))
    return res


def main():
    os.makedirs(SAMPLES, exist_ok=True)
    report = {}
    for f in sorted(os.listdir(RAW)):
        png = os.path.join(RAW, f)
        name = f[:-4]
        Image.open(png).convert('RGB').save(os.path.join(SAMPLES, name + '.jpg'), quality=85)
        if name.startswith('building-'):
            s = name[len('building-'):]
            Image.open(png).convert('RGB').save(os.path.join(IMG, 'buildings', s + '.jpg'), quality=90, optimize=True)
            outs = [os.path.join(IMG, 'buildings', f'{s}-t{t}.jpg') for t in range(1, 5)]
            report[name] = cut_sheet(png, outs, 512, os.path.join(SAMPLES, name + '-cuts.jpg'))
        elif name.startswith('tiles-'):
            outs = [os.path.join(SAMPLES, f'{slug(b)}-{k.replace("#", "_").replace(" ", "-")}.jpg') if '#' in k
                    else os.path.join(IMG, 'tiles', f'{slug(b)}-{k.replace(" ", "-")}.jpg') for b, k in TILES[int(name[6:])]]
            report[name] = cut_sheet(png, outs, 325, os.path.join(SAMPLES, name + '-cuts.jpg'))
        elif name.startswith('icons-'):
            report[name] = cut_icons(png, ICONS[int(name[6:])])
    for k, v in report.items():
        print(k)
        for row in v:
            print('  ', row)
    json.dump(report, open(os.path.join(HERE, 'measure.json'), 'w'), indent=1, default=str)


if __name__ == '__main__':
    main()
