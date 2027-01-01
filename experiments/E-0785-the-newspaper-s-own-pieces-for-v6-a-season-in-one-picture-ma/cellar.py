#!/usr/bin/env python3
"""The cellar of the old papers, from its drawing (raw/pics/cellar.png): the four rows of its shelf made equally high (they were drawn 185, 163, 137 and 149
points high), and a second picture of it with the carved sunrise in the board at the left, for while a year still runs.
Usage: cellar.py   writes cellar and cellar-sunrise into the assets' v6/paper-screens, and prints where the rows lie."""
import numpy as np
from PIL import Image
from scipy import ndimage

from cut import large, sheet

SHELF = (556, 1613)                    # between the lines where its frame touches what is beside it
TOP, BOTTOM, PLANK = 143, 843, 14      # of the openings; a shelf's thickness
PLANKS = (328, 505, 664)               # where the three shelves begin in the drawing
BOARD = (122, 166, 541, 832)           # left, top, right, bottom: the planks within their frame
FADE, CUT_IN = 16, .92                 # how softly the carving begins; how much of it is seen


def even(picture):
    high = (BOTTOM - TOP - 3 * PLANK) / 4
    to = [TOP] + [TOP + (i + 1) * high + i * PLANK + end for i in range(3) for end in (0, PLANK)] + [BOTTOM]
    drawn = [TOP] + [plank + end for plank in PLANKS for end in (0, PLANK)] + [BOTTOM]
    rows = np.arange(picture.shape[0], dtype=np.float32); inside = (rows >= TOP) & (rows <= BOTTOM)
    rows[inside] = np.interp(rows[inside], to, drawn)
    left, right = SHELF; out = picture.copy()
    y, x = np.meshgrid(rows, np.arange(left, right), indexing='ij')
    for channel in range(3): out[:, left:right, channel] = ndimage.map_coordinates(picture[..., channel], (y, x), order=1, mode='nearest')
    print('rows', [(round(TOP + i * (high + PLANK)), round(TOP + i * (high + PLANK) + high)) for i in range(4)])
    return out


def carved(picture):
    left, top, right, bottom = BOARD; wide, high = right - left, bottom - top
    relief = Image.fromarray(sheet('sunrise').astype('uint8')); scale = max(wide / relief.width, high / relief.height)
    relief = relief.resize((round(relief.width * scale), round(relief.height * scale)), Image.LANCZOS)
    x, y = (relief.width - wide) // 2, (relief.height - high) // 2
    relief = np.asarray(relief.crop((x, y, x + wide, y + high))).astype(np.float32); board = picture[top:bottom, left:right]
    relief = relief * (np.median(board, axis=(0, 1)) * 1.25 / np.median(relief, axis=(0, 1)))  # the same wood, where the lantern shines
    seen = np.minimum(np.minimum.outer(np.minimum(np.arange(high), np.arange(high)[::-1]), np.full(wide, 1e9)), np.minimum(np.arange(wide), np.arange(wide)[::-1])) / FADE
    # The feather and the lantern hang before the board: they are far paler than its planks.
    before = ndimage.binary_opening(board.max(2) > 135, iterations=1); marks, _ = ndimage.label(before)
    sizes = np.bincount(marks.ravel()); sizes[0] = 0
    before = ndimage.gaussian_filter(ndimage.binary_dilation(ndimage.binary_closing(sizes[marks] > 150, iterations=3), iterations=4).astype(np.float32), 1)
    share = (np.clip(seen, 0, 1) * CUT_IN * (1 - np.clip(before, 0, 1)))[..., None]
    out = picture.copy(); out[top:bottom, left:right] = (board * (1 - share) + relief * share).clip(0, 255)
    return out


if __name__ == '__main__':
    room = even(sheet('cellar')); large('cellar', room); large('cellar-sunrise', carved(room))
