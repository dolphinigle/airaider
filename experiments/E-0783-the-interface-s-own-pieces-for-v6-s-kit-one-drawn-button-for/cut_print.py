#!/usr/bin/env python3
"""The woodcuts that are printed on the paper: cut out of raw/pics as rectangles with pure white round them (the game multiplies them with its paper), into v6's Kit/printed.
Usage: cut_print.py tree | built"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

OUT, PAD, WHITE = '../../v6/apps/game/Kit/printed/', 6, 236
SHEETS = {'tree': ['tree-garland', 'tree-forge', 'tree-orchard', 'tree-washing', 'tree-tower', 'tree-ship', 'tree-road'], 'built': ['cheer-left', 'cheer-right']}   # in the order in which they lie: by their upper edge; "built" from left to right
LEAST = .02   # of the sheet: what is smaller belongs to the piece round it

sheet = sys.argv[1]; picture = Image.open(f'raw/pics/{sheet}.png').convert('RGB'); a = np.asarray(picture).astype(np.float32); ink = a.min(2) < WHITE
if sheet == 'built':
    columns = ink.sum(0); middle = len(columns) // 2; near = range(int(middle * .75), int(middle * 1.25)); gap = min(near, key=lambda x: (columns[max(0, x - 8):x + 8].sum(), abs(x - middle)))
    halves = [(slice(0, a.shape[0]), slice(0, gap)), (slice(0, a.shape[0]), slice(gap, a.shape[1]))]; masks = [ink[h] for h in halves]
else:
    labels, _ = ndimage.label(ndimage.binary_dilation(ink, iterations=9)); boxes = ndimage.find_objects(labels)
    halves = [s for s in boxes if (s[0].stop - s[0].start) * (s[1].stop - s[1].start) > LEAST * ink.size]; masks = [ink[s] for s in halves]
assert len(halves) == len(SHEETS[sheet]), [h for h in halves]
# What is nearly white is paper.
clean = np.where((a.min(2) >= WHITE)[..., None], 255, a)
for name, part, mask in zip(SHEETS[sheet], halves, masks):
    ys, xs = np.where(mask.any(1))[0], np.where(mask.any(0))[0]; y, x = part[0].start + ys[0], part[1].start + xs[0]; h, w = ys[-1] - ys[0] + 1, xs[-1] - xs[0] + 1
    whole = np.full((h + 2 * PAD, w + 2 * PAD, 3), 255, np.uint8); whole[PAD:PAD + h, PAD:PAD + w] = clean[y:y + h, x:x + w]
    Image.fromarray(whole).save(f'{OUT}{name}.webp', quality=95, method=6); print(name, (x, y), (w, h))
