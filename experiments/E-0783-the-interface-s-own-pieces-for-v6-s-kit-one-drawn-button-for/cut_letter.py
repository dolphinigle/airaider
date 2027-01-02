#!/usr/bin/env python3
"""Cuts the pieces of the letters (prompts/letter-1 to -3.txt) out of their white sheets. usage: cut_letter.py <folder>   What stands on them is live."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE, OUT = os.path.dirname(os.path.abspath(__file__)), sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SHEETS = {  # names in reading order: by rows from the top, in a row from the left; the height where a row begins is found by the gaps
    'letter-1': [['sheet', 'envelope'], ['stamp-frame', 'heart', 'heart-cords'], ['postmark', 'wheat', 'wool', 'feather']],
    'letter-2': [['parchment', 'airmail'], ['pink', 'lace'], ['blue', 'lines'], ['bow', 'tape-flowers', 'tape-checked', 'rose', 'cornflower', 'pin']],
    'letter-3': [['lamb', 'fox', 'duckling', 'bee'], ['frog', 'hedgehog', 'owl', 'squirrel'], ['hare', 'cat', 'bear', 'carp']],
}
THIN = {'postmark'}  # one looks through it
LOOSE = {'bow', 'heart-cords', 'wheat', 'cornflower', 'rose'}  # between their strings and leaves one looks through them

def boxes(unlike):
    marks, _ = ndimage.label(ndimage.binary_dilation(unlike > 24, iterations=5))
    return marks, [(i, b) for i, b in enumerate(ndimage.find_objects(marks), 1) if b[0].stop - b[0].start > 40 and b[1].stop - b[1].start > 24]

for sheet_name, rows in SHEETS.items():
    path = f'{HERE}/raw/pics/{sheet_name}.png'
    if not os.path.exists(path): continue
    sheet = np.asarray(Image.open(path).convert('RGB')).astype(float)
    unlike = 255 - sheet.min(2)
    marks, found = boxes(unlike)
    left = sorted(found, key=lambda x: x[1][0].start)
    print(sheet_name, sheet.shape, len(found), 'found', sum(map(len, rows)), 'wanted')
    if sheet_name == 'letter-1':  # the sheet of paper fills the whole left half
        paper = max(left, key=lambda x: x[1][0].stop - x[1][0].start); left.remove(paper); left.insert(0, paper)
    if len(left) != sum(map(len, rows)):
        for i, b in left: print('   ', b[1].start, b[0].start, b[1].stop - b[1].start, b[0].stop - b[0].start)
        continue
    at = 0
    for names in rows:
        row = sorted(left[at:at + len(names)], key=lambda x: x[1][1].start); at += len(names)
        for name, (i, b) in zip(names, row):
            part, dark = sheet[b], unlike[b] * (marks[b] == i)
            solid = dark > 60 if name in THIN else ndimage.binary_fill_holes(dark > 40)
            if name in LOOSE:
                holes, _ = ndimage.label(solid & (dark <= 12))
                sizes = ndimage.sum_labels(np.ones_like(holes), holes, range(holes.max() + 1))
                solid &= ~np.isin(holes, [n for n in range(1, holes.max() + 1) if sizes[n] > 60])
            inside = ndimage.binary_erosion(solid, iterations=2)
            alpha = np.clip(dark / 110, 0, 1) if name in THIN else np.where(inside, 1, np.clip(dark / 110, 0, 1))
            colour = np.where((alpha > 0)[..., None], (part - 255 * (1 - alpha[..., None])) / np.maximum(alpha, .05)[..., None], part)
            ys, xs = np.where(alpha > .1)
            image = Image.fromarray(np.dstack([colour, alpha * 255]).clip(0, 255).round().astype('uint8'), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            image.save(f'{OUT}/letter-{name}.webp', quality=95, alpha_quality=100, exact=True)
            print('  ', name, image.size, round(image.width / image.height, 3), f'{solid.mean():.2f} of its box')
