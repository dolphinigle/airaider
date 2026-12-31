#!/usr/bin/env python3
"""Cuts the empty wooden board (prompts/board.txt) out of its white ground. It is in colour, so the game shows it as it is."""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
rgb = np.asarray(Image.open('raw/pics/board.png').convert('RGB')).astype(float)
light = rgb.min(2) / 255
areas, _ = ndimage.label(light > .5)
outside = areas == areas[0, 0]
rim = ndimage.binary_dilation(outside, iterations=3)
# On the soft edge the dark outline is mixed with white: how much of it is white is how far it is see-through.
alpha = np.where(outside | rim, np.clip((1 - light) * 1.15, 0, 1), 1)
colour = np.where(rim[..., None], np.minimum(rgb, 40), rgb)
ys, xs = np.where(alpha > .5)
box = np.s_[ys.min() - 1:ys.max() + 2, xs.min() - 1:xs.max() + 2]
piece = Image.fromarray(np.dstack([colour, alpha * 255])[box].round().astype('uint8'), 'RGBA')
piece.save('raw/cut/board.webp', lossless=True, exact=True)
piece.save('../../v6/apps/game/Kit/drawn/board.webp', lossless=True, exact=True)
print(piece.size)
