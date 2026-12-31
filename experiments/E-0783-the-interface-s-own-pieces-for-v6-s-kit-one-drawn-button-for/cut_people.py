#!/usr/bin/env python3
"""Cuts the papers of the people's cards and what is fastened to them (prompts/people.txt) into v6/apps/game/Kit/printed. What stands on them is live."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = HERE + '/../../v6/apps/game/Kit/printed'
HIGH = {'paper': 608, 'clip': 170, 'seal': 260, 'ring': 200, 'square': 200}  # twice what the largest place shows

sheet = np.asarray(Image.open(HERE + '/raw/pics/people.png').convert('RGB')).astype(float)
unlike = 255 - sheet.min(2)
marks, _ = ndimage.label(ndimage.binary_dilation(unlike > 24, iterations=5))
boxes = [(i, b) for i, b in enumerate(ndimage.find_objects(marks), 1) if b[0].stop - b[0].start > 60 and b[1].stop - b[1].start > 30]
papers = sorted((x for x in boxes if x[1][1].stop - x[1][1].start > 400), key=lambda x: (x[1][0].start > 300, x[1][1].start))
small = sorted((x for x in boxes if x not in papers), key=lambda x: (x[1][0].start > 600, x[1][1].start))
assert (len(papers), len(small)) == (3, 4), (len(papers), len(small))
for name, (i, b) in zip(['paper-merc', 'paper-thrall', 'paper-captive', 'clip', 'seal', 'ring', 'square'], papers + small):
    part, dark = sheet[b], unlike[b] * (marks[b] == i)
    see_through = name in ('clip', 'ring', 'square')   # one looks through them
    solid = dark > 60 if see_through else ndimage.binary_fill_holes(dark > 40)
    inside = ndimage.binary_erosion(solid, iterations=2)
    alpha = np.where(inside, 1, np.clip(dark / 110, 0, 1))
    if name == 'clip': alpha = np.maximum(alpha, ndimage.binary_closing(dark > 60, iterations=3))
    colour = np.where((alpha > 0)[..., None], (part - 255 * (1 - alpha[..., None])) / np.maximum(alpha, .05)[..., None], part)
    ys, xs = np.where(alpha > .1)
    image = Image.fromarray(np.dstack([colour, alpha * 255]).clip(0, 255).round().astype('uint8'), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    high = HIGH[name.split('-')[0]]
    if image.height > high: image = image.resize((round(image.width * high / image.height), high), Image.LANCZOS)
    image.save(f'{OUT}/{name}.webp', quality=95, alpha_quality=100, exact=True)
    print(name, image.size, round(image.width / image.height, 3))
