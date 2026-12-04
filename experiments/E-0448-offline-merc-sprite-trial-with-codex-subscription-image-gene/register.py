"""Trial-only replacement for the cutter's layout detection. No pixel resampling."""
import importlib.util
from pathlib import Path
import sys

import numpy as np

cutter_path = Path('v5/server/unitart/cut.py').resolve()
module_spec = importlib.util.spec_from_file_location('game_cut', cutter_path)
cut = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(cut)

def separators(projection, expected, extent):
    # A single long line may be antialiased into several contiguous pixels.
    bands = cut.bands(np.flatnonzero(projection > 0.5))
    interior = [band for band in bands if band[0] > .02 * extent and band[1] < .98 * extent]
    matched = []
    for target in expected:
        candidates = [band for band in interior if abs(sum(band) / 2 - target * extent) < .095 * extent]
        if candidates:
            matched.append(max(candidates, key=lambda band: (
                max(projection[band[0]:band[1] + 1]),
                -abs(sum(band) / 2 - target * extent))))
        else:
            raise ValueError(f'No long separator near {target:.2f}')
    if len(set(matched)) != len(expected) or matched != sorted(matched):
        raise ValueError('Internal separators must be distinct and ordered')
    return matched, interior

def registered_cells(im):
    height, width = im.shape[:2]
    cyan, _, _ = cut.masks(im)
    horizontal, internal = separators(cyan.mean(1), [1 / 3, 2 / 3], height)
    rows = [(0, horizontal[0][0]), (horizontal[0][1] + 1, horizontal[1][0]),
            (horizontal[1][1] + 1, height)]
    lines = {'horizontal': [{'drawn_px': list(band)} for band in horizontal], 'vertical': []}
    cells = []
    for row_index, (top, bottom) in enumerate(rows):
        inset = max(3, round(.04 * (bottom - top)))
        expected_columns = [i / 5 for i in range(1, 4 if row_index == 2 else 5)]
        vertical, _ = separators(cyan[top + inset:bottom - inset].mean(0), expected_columns, width)
        lines['vertical'].append([list(band) for band in vertical])
        boundaries = [0] + [x for left, right in vertical for x in (left, right + 1)] + [width]
        cells.extend((left, top, right, bottom) for left, right in zip(boundaries[::2], boundaries[1::2]))
    return cells, rows, lines, internal, cut.border(cyan)


if __name__ == '__main__':
    cut.cells_of = registered_cells
    cut.main()
