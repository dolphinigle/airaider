#!/usr/bin/env python3
"""Cuts a drawn sheet into the interface's pieces.   cut.py <sheet> <name> <name> ...   (names in reading order)
A piece keeps black ink on white; outside its outline it is see-through. The game multiplies it with a ground colour.
raw/cut/pieces.json says for each frame how wide its corners are: what lies between them may be stretched."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROW = 0.15      # two pieces whose middles differ by less than this share of the sheet stand in one row
SPECK = 0.0002  # of the sheet: smaller spots are dirt
PLAIN = 0.12    # a side counts as plain while its ink stays this close to its usual amount


def boxes(ink):
    """Boxes of the pieces in reading order. Strokes that lie near each other are one piece."""
    near = ndimage.binary_dilation(ink, iterations=ink.shape[1] // 100)
    marks, _ = ndimage.label(near)
    found = []
    for i, box in enumerate(ndimage.find_objects(marks), 1):
        own = ink[box] & (marks[box] == i)
        if own.sum() < SPECK * ink.size: continue
        ys, xs = np.where(own)
        found.append((box[0].start + ys.min(), box[0].start + ys.max() + 1, box[1].start + xs.min(), box[1].start + xs.max() + 1))
    rows = []
    for b in sorted(found, key=lambda b: b[0] + b[1]):
        middle = (b[0] + b[1]) / 2
        if rows and middle - rows[-1][0] < ROW * ink.shape[0]: rows[-1][1].append(b)
        else: rows.append((middle, [b]))
    return [b for _, row in rows for b in sorted(row, key=lambda b: b[2])]


def corner(ink):
    """How far the ornament of a corner reaches in along the columns: between there and the other corner they are all alike."""
    amount = ndimage.uniform_filter1d(ink.sum(0).astype(float), 5)
    w = len(amount); usual = np.median(amount[w // 3: -w // 3])
    odd = np.where(np.abs(amount - usual) > PLAIN * usual)[0]
    left, right = odd[odd < w / 2], odd[odd >= w / 2]
    return int(max(left.max(initial=-1) + 1, w - right.min(initial=w)))


def main(sheet, names):
    picture = Image.open(f'raw/pics/{sheet}.png')
    grey = np.asarray(picture.convert('L')).astype(float) / 255
    colour = np.asarray(picture.convert('RGB')).astype(int)
    found = boxes(grey < .5)
    print(sheet, picture.size, 'colour', round(float(np.abs(colour.max(2) - colour.min(2)).mean()), 1), 'pieces', len(found))
    if len(found) != len(names): sys.exit(f'FAULT: {len(names)} names, {len(found)} pieces: {found}')
    os.makedirs('raw/cut', exist_ok=True)
    listed = 'raw/cut/pieces.json'
    pieces = json.load(open(listed)) if os.path.exists(listed) else {}
    for name, (y0, y1, x0, x1) in zip(names, found):
        g = np.pad(grey[y0:y1, x0:x1], 2, constant_values=1)
        areas, _ = ndimage.label(g > .5)
        outside = areas == areas[0, 0]
        rim = ndimage.binary_dilation(outside, iterations=2)  # the soft edge of the outline
        alpha, shade = np.where(rim, 1 - g, 1), np.where(rim, 0, g)
        Image.fromarray((np.dstack([shade] * 3 + [alpha]) * 255).round().astype('uint8'), 'RGBA').save(f'raw/cut/{name}.webp', lossless=True, exact=True)
        ink, closed = g < .5, (~outside & (g > .5)).any()
        pieces[name] = dict(width=g.shape[1], height=g.shape[0], **(dict(cornerX=corner(ink), cornerY=corner(ink.T)) if closed else {}))
        print(' ', name, pieces[name])
    json.dump(pieces, open(listed, 'w'), indent=1)


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    main(sys.argv[1], sys.argv[2:])
