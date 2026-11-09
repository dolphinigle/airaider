#!/usr/bin/env python3
"""Cut a face for each foe family from its idle sprite (UI pass, art-cuts stage): the quest posters show the foe's face.

From public/img/units/foes/<family>[-boss]-idle.webp (a 1024x512 RGBA cell, cut by cut-unit-sheets.py) the figure's
bounding box is found from the alpha; a square as wide as the box is taken from its top (head and shoulders) and
written as <family>[-boss]-face.webp at 256x256. Where that square misses the head (a beast's head is at one end,
a raised weapon or a halo widens the box), FACE_CROPS gives the family a fixed square instead, as the unit face
overrides do (D-0338). Free: no image generation.

  python3 scripts/cut-foe-faces.py            (from v5/)
"""
import glob
import os

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIR = os.path.join(ROOT, 'public', 'img', 'units', 'foes')
PX = 256

# Fixed squares in the idle sprite's pixels, read off the sprites by eye: (centre x, top y, side). The box-width
# square missed the head on all 12 (a four-legged beast or a held weapon makes the box far wider than the head), so
# every family has one; a family whose sprite changes keeps its entry only if the head still sits in it.
FACE_CROPS = {
    'beast': (745, 235, 230),
    'beast-boss': (660, 255, 260),
    'construct': (520, 50, 340),
    'construct-boss': (500, 5, 190),
    'eldritch': (482, 22, 150),
    'eldritch-boss': (460, 20, 340),
    'humanoid': (465, 15, 170),
    'humanoid-boss': (542, 30, 180),
    'undead': (525, 30, 170),
    'undead-boss': (525, 20, 190),
    'unknown': (545, 20, 160),
    'unknown-boss': (487, 30, 170),
}


def bbox(alpha):
    ys, xs = np.where(alpha > 128)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def face(rgba, crop=None):
    H, W = rgba.shape[:2]
    if crop:
        cx, top, side = crop
    else:
        x0, y0, x1, y1 = bbox(rgba[..., 3])
        side, cx, top = x1 - x0, (x0 + x1) // 2, y0
    # a square that runs past the sprite's edge is padded with transparency, so the face is never squashed
    canvas = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    left = cx - side // 2
    src = Image.fromarray(rgba, 'RGBA').crop((max(0, left), max(0, top), min(W, left + side), min(H, top + side)))
    canvas.paste(src, (max(0, -left), max(0, -top)))
    return canvas.resize((PX, PX), Image.LANCZOS)


def main():
    paths = sorted(glob.glob(os.path.join(DIR, '*-idle.webp')))
    for path in paths:
        key = os.path.basename(path)[:-len('-idle.webp')]
        rgba = np.asarray(Image.open(path).convert('RGBA'))
        face(rgba, FACE_CROPS.get(key)).save(os.path.join(DIR, f'{key}-face.webp'), quality=90, method=6)
        print(f'{key}-face.webp' + ('  (fixed crop)' if key in FACE_CROPS else ''))
    print(f'{len(paths)} foe faces at {PX}x{PX}')


if __name__ == '__main__':
    main()
