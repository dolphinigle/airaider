#!/usr/bin/env python3
"""Cuts the drawn sheets into the interface's pieces.   cut.py [sheet ...]
A piece keeps black ink on white; outside its outline it is see-through. The game multiplies it with a ground colour.
raw/cut/pieces.json says for each frame how wide its corners are: what lies between them may be stretched."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

SHEETS = {  # the pieces in reading order
    'buttons': ['button-long', 'button-short', 'button-round'],
    'parts': ['tab', 'field', 'switch', 'knob', 'scroll-bar', 'scroll-handle'],
    'marks': ['cross', 'arrow', 'plus', 'minus', 'tick', 'sort', 'funnel', 'glass'],
}
SIGNS = {'marks'}               # ink alone, without a ground
OPEN_BELOW = {'tab'}            # its ground ends where the drawing does
GRIP = {'scroll-handle': 'scroll-grip'}  # what is cut into its middle is a piece of its own, so that the rest can be stretched

ROW = 0.15      # two pieces whose middles differ by less than this share of the sheet stand in one row
SPECK = 0.0002  # of the sheet: smaller spots are dirt
PLAIN = 0.12    # a side counts as plain while its ink stays this close to its usual amount


def boxes(ink):
    """Boxes of the pieces in reading order. Strokes that lie near each other, and boxes that overlap, are one piece."""
    near = ndimage.binary_dilation(ink, iterations=ink.shape[1] // 100)
    marks, _ = ndimage.label(near)
    found = []
    for i, box in enumerate(ndimage.find_objects(marks), 1):
        own = ink[box] & (marks[box] == i)
        if own.sum() < SPECK * ink.size: continue
        ys, xs = np.where(own)
        new = [int(n) for n in (box[0].start + ys.min(), box[0].start + ys.max() + 1, box[1].start + xs.min(), box[1].start + xs.max() + 1)]
        for old in [f for f in found if f[0] < new[1] and new[0] < f[1] and f[2] < new[3] and new[2] < f[3]]:
            found.remove(old); new = [min(old[0], new[0]), max(old[1], new[1]), min(old[2], new[2]), max(old[3], new[3])]
        found.append(new)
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


def even_legs(g):
    """Ends a piece that is open below where its shorter leg ends."""
    side = g.shape[1] // 10
    both = (g[:, :side] < .5).any(1) & (g[:, -side:] < .5).any(1)
    return g[:np.where(both)[0].max() - 1]


def take_grip(g):
    """Takes the strokes that stand alone in the middle third out of a frame and gives them as a piece."""
    strokes, n = ndimage.label(g < .5)
    middle = [i for i, (_, x) in enumerate(ndimage.find_objects(strokes), 1) if x.start > g.shape[1] / 3 and x.stop < g.shape[1] * 2 / 3]
    own = ndimage.binary_dilation(np.isin(strokes, middle), iterations=3)
    ys, xs = np.where(own)
    return np.where(own, 1, g), np.where(own, g, 1)[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def save(name, g, sign):
    """A frame: ink on a white ground, see-through outside its outline. A sign: the ink alone."""
    walls = g > .5
    if name in OPEN_BELOW: walls = np.vstack([walls[:-2], np.zeros((2, g.shape[1]), bool)]); walls[-2:, [0, -1]] = True
    areas, _ = ndimage.label(walls)
    outside = np.isin(areas, np.unique(areas[[0, 0, -1, -1], [0, -1, 0, -1]]))
    rim = ndimage.binary_dilation(outside, iterations=2)  # the soft edge of the outline
    alpha, shade = (1 - g, np.zeros_like(g)) if sign else (np.where(rim, 1 - g, 1), np.where(rim, 0, g))
    Image.fromarray((np.dstack([shade] * 3 + [alpha]) * 255).round().astype('uint8'), 'RGBA').save(f'raw/cut/{name}.webp', lossless=True, exact=True)
    size, ink = dict(width=g.shape[1], height=g.shape[0]), g < .5
    return size if sign else dict(size, cornerX=corner(ink), cornerY=corner(ink.T))


def main(sheet):
    picture = Image.open(f'raw/pics/{sheet}.png')
    grey = np.asarray(picture.convert('L')).astype(float) / 255
    colour = np.asarray(picture.convert('RGB')).astype(int)
    found, names = boxes(grey < .5), SHEETS[sheet]
    print(sheet, picture.size, 'colour', round(float(np.abs(colour.max(2) - colour.min(2)).mean()), 1), 'pieces', len(found))
    if len(found) != len(names): sys.exit(f'FAULT: {len(names)} names, {len(found)} pieces: {found}')
    os.makedirs('raw/cut', exist_ok=True)
    pieces = {}
    for name, (y0, y1, x0, x1) in zip(names, found):
        g = np.pad(grey[y0:y1, x0:x1], ((2, 0 if name in OPEN_BELOW else 2), (2, 2)), constant_values=1)
        if name in OPEN_BELOW: g = even_legs(g)
        if name in GRIP: g, grip = take_grip(g); pieces[GRIP[name]] = save(GRIP[name], grip, True)
        pieces[name] = save(name, g, sheet in SIGNS)
    for name in pieces: print(' ', name, pieces[name])
    return pieces


if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    listed = 'raw/cut/pieces.json'
    known = json.load(open(listed)) if os.path.exists(listed) else {}
    for sheet in sys.argv[1:] or SHEETS: known.update(main(sheet))
    json.dump(known, open(listed, 'w'), indent=1)
