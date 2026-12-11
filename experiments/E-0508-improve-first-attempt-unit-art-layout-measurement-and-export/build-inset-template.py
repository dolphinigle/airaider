"""Reposition the approved stand-ins inside the exact v76 separator geometry."""
import argparse
from io import BytesIO
from pathlib import Path
import sys

import numpy as np
from PIL import Image


REPO = Path(__file__).resolve().parents[2]
TOOLS = REPO / 'v6' / 'tools' / 'merc-looks'
sys.path.insert(0, str(TOOLS))
from cut import registered_cells


SOURCE = next((REPO / 'experiments').glob('E-0450-*')) / 't-v76-idle.png'
TARGET = TOOLS / 't-inset-mag.png'
MAGENTA = (255, 0, 255, 255)
CYAN = (0, 255, 255, 255)
GROUND_GAP = 20  # template pixels, at 1280 by 1008
SCALE = .94  # use one linear scale for every pose and its anchor


def build():
    with Image.open(SOURCE) as original:
        reference = original.convert('RGBA').resize((1280, 1008), Image.NEAREST)
    pixels = np.asarray(reference)
    cells, rows, _, _, _ = registered_cells(pixels)
    assert len(cells) == 14 and len({bottom - top for top, bottom in rows}) == 1
    result = reference.copy()
    for left, top, right, bottom in cells:
        cell = reference.crop((left, top, right, bottom))
        box = cell.getchannel('A').getbbox()
        figure = cell.crop(box)
        width, height = figure.size
        figure = figure.resize((round(width * SCALE), round(height * SCALE)), Image.NEAREST)
        x = box[0] + (width - figure.width) // 2
        y = cell.height - GROUND_GAP - figure.height
        assert min(x, y, cell.width - (x + figure.width)) >= GROUND_GAP
        result.paste(MAGENTA, (left, top, right, bottom))
        result.alpha_composite(figure, (left + x, top + y))
    out = np.asarray(result)
    assert np.array_equal(np.all(out == CYAN, axis=-1), np.all(pixels == CYAN, axis=-1))
    data = BytesIO()
    result.convert('RGB').save(data, 'PNG', optimize=True)
    return data.getvalue()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    options = parser.parse_args()
    generated = build()
    if options.check:
        assert TARGET.read_bytes() == generated, 'Inset template differs from the build'
    elif not TARGET.exists() or TARGET.read_bytes() != generated:
        # Prepared work can share the prior file by hard link.
        staging = TARGET.with_suffix('.new')
        staging.write_bytes(generated)
        staging.replace(TARGET)
