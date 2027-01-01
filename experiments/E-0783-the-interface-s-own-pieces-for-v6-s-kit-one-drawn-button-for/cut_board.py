#!/usr/bin/env python3
"""Cuts a board out of its white ground: board (prompts/board.txt) or end-week (prompts/end-week.txt), also inside its rings. It is in colour, so the game shows it as it is.
Usage: cut_board.py [board | end-week]"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

os.chdir(os.path.dirname(os.path.abspath(__file__)))
name = sys.argv[1] if len(sys.argv) > 1 else 'board'
rgb = np.asarray(Image.open(f'raw/pics/{name}.png').convert('RGB')).astype(float)
light = rgb.min(2) / 255
areas, many = ndimage.label(light > .5)
# White that is shut in is a hole only if it is large and pure: the eye of a ring, not a light on the wood.
holes = [at for at in range(1, many + 1) if (areas == at).sum() > 150 and rgb[areas == at].min(1).mean() > 240] if name == 'end-week' else []
print('holes', [(int((areas == at).sum()), [int(v.mean()) for v in np.where(areas == at)]) for at in holes])
outside = np.isin(areas, [areas[0, 0], *holes])
rim = ndimage.binary_dilation(outside, iterations=3)
# On the soft edge the dark outline is mixed with white: how much of it is white is how far it is see-through.
alpha = np.where(outside | rim, np.clip((1 - light) * 1.15, 0, 1), 1)
colour = np.where(rim[..., None], np.minimum(rgb, 40), rgb)
ys, xs = np.where(alpha > .5)
box = np.s_[ys.min() - 1:ys.max() + 2, xs.min() - 1:xs.max() + 2]
piece = Image.fromarray(np.dstack([colour, alpha * 255])[box].round().astype('uint8'), 'RGBA')
piece.save(f'raw/cut/{name}.webp', lossless=True, exact=True)
piece.save(f'../../v6/apps/game/Kit/drawn/{name}.webp', lossless=True, exact=True)
print(piece.size)
