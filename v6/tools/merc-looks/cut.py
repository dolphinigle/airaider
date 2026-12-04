"""Cut an offline merc on the live game's canvas, using native separator geometry."""
import argparse
import importlib.util
import json
import os
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parents[3]
cutter = importlib.util.spec_from_file_location('game_cut', REPO / 'v5/server/unitart/cut.py')
cut = importlib.util.module_from_spec(cutter)
cutter.loader.exec_module(cut)


def separators(projection, expected, extent):
    interior = [band for band in cut.bands(np.flatnonzero(projection > .5))
                if band[0] > .02 * extent and band[1] < .98 * extent]
    if len(interior) != len(expected):
        raise ValueError(f'Expected {len(expected)} interior separators, found {interior}')
    if any(abs(sum(band) / 2 - target * extent) >= .095 * extent
           for band, target in zip(interior, expected)):
        raise ValueError(f'Separators outside expected slots: {interior}')
    return interior


def registered_cells(im):
    height, width = im.shape[:2]
    cyan, _, _ = cut.masks(im)
    horizontal = separators(cyan.mean(1), [1 / 3, 2 / 3], height)
    rows = [(0, horizontal[0][0]), (horizontal[0][1] + 1, horizontal[1][0]),
            (horizontal[1][1] + 1, height)]
    lines = {'horizontal': [{'drawn_px': list(band)} for band in horizontal], 'vertical': []}
    cells = []
    for row_index, (top, bottom) in enumerate(rows):
        inset = max(3, round(.04 * (bottom - top)))
        expected = [i / 5 for i in range(1, 4 if row_index == 2 else 5)]
        vertical = separators(cyan[top + inset:bottom - inset].mean(0), expected, width)
        lines['vertical'].append([list(band) for band in vertical])
        bounds = [0] + [x for left, right in vertical for x in (left, right + 1)] + [width]
        cells.extend((left, top, right, bottom) for left, right in zip(bounds[::2], bounds[1::2]))
    return cells, rows, lines, horizontal, cut.border(cyan)


def clean_outer_guides(im):
    cyan, line, alpha = cut.masks(im)
    original = cut.border(cyan)
    _, rows, lines, _, _ = registered_cells(im)
    intersections = np.zeros_like(cyan)
    for guide in lines['horizontal']:
        lo, hi = guide['drawn_px']
        intersections[max(0, lo - 3):hi + 4] = line[max(0, lo - 3):hi + 4]
    for (top, bottom), guides in zip(rows, lines['vertical']):
        for lo, hi in guides:
            intersections[top:bottom, max(0, lo - 3):hi + 4] |= line[top:bottom, max(0, lo - 3):hi + 4]

    red, green, blue, opacity = np.moveaxis(im.astype(np.int16), -1, 0)
    guide_trace = (green - red > 25) & (blue - red > 25) & (opacity > 40)

    remove = np.zeros_like(cyan)
    marked = {}
    def oriented(arr):
        return (arr, arr[::-1], arr.T, arr.T[::-1])

    for edge, core, fringe, trace, erased in zip(original, oriented(cyan), oriented(line), oriented(guide_trace), oriented(remove)):
        if original[edge] <= cut.BORDER_PCT:
            continue
        depths = np.flatnonzero(core[:6].mean(1) >= .2)
        if not len(depths) or depths[0] != 0 or depths.tolist() != list(range(depths[-1] + 1)):
            continue
        # Limit the removal to a thin margin, including teal antialiasing.
        extent = int(depths[-1]) + 3
        width = core.shape[1]
        if extent > 6 or np.count_nonzero(core[:extent].any(0)) < width / 2:
            continue
        # The line must read across most of the edge. Permit short gaps where
        # the transparent antialiasing drops below the guide trace threshold.
        bands = cut.bands(np.flatnonzero(trace[:extent].any(0)))
        spans = []
        for lo, hi in bands:
            if spans and lo - spans[-1][1] <= .025 * width:
                spans[-1][1] = hi
            else:
                spans.append([lo, hi])
        lo, hi = max(spans, key=lambda span: span[1] - span[0])
        if hi - lo < .8 * width:
            continue
        erased[:extent, lo:hi + 1] |= fringe[:extent, lo:hi + 1]
        marked[edge] = extent

    # Protect every short section that approaches opaque artwork, even
    # when the separator still spans the rest of that same outer edge.
    keep = alpha & ~remove & ~intersections
    near_art = cut.grow(cut.grow(keep, 3), 1)
    protected = remove & near_art
    remove &= ~near_art
    cleaned = im.copy()
    cleaned[..., 3][remove] = 0
    return cleaned, {'original_border_cyan_pct': original, 'candidate_edges_depth_px': marked,
                     'removed_pixels': int(remove.sum()), 'protected_pixels': int(protected.sum())}



def game_strip(directory):
    order = ['idle', 'idle-b', 'walk', 'walk-b', 'work', 'work-b', 'rest', 'rest-b',
             'windup', 'attack', 'hurt', 'celebrate', 'serious', 'leisure']
    samples = []
    for role in order:
        with Image.open(directory / f'u-{role}.webp') as source:
            source = source.convert('RGBA')
            source.thumbnail((384, 150), Image.LANCZOS)
            samples.append(source)
    board = Image.new('RGB', (8 * 192, 2 * 150), '#666666')
    x = y = 0
    label = ImageDraw.Draw(board)
    for role, sample in zip(order, samples):
        if x + sample.width > board.width:
            x, y = 0, y + 150
        board.paste(sample, (x, y), sample)
        label.text((x + 4, y + 4), role, fill='white')
        x += sample.width
    board.save(directory / 'game-strip.jpg', quality=95)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--vision', action='store_true', help='Run Luna medium on the Codex subscription')
    args = parser.parse_args()
    directory = args.directory.resolve()
    report_path = directory / 'report.json'
    report_path.unlink(missing_ok=True)
    spec = json.loads((directory / 'spec.json').read_text())
    for part in ('splash', 'sheet'):
        with Image.open(directory / f'{part}.png') as source:
            if 'A' not in source.getbands() or source.getchannel('A').getextrema() != (0, 255):
                parser.error(f'{part}.png needs real transparent and opaque pixels')
    os.environ.pop('UNITART_READ', None)
    os.environ['AIRAIDER_VISION'] = 'luna'
    sys.argv[:] = [str(cutter.origin), str(directory), str(spec['height_cm'])]
    if not args.vision:
        sys.argv.append('--no-ai')
    cut.cells_of = registered_cells
    with Image.open(directory / 'sheet.png') as source:
        cleaned_sheet, repair = clean_outer_guides(np.asarray(source.convert('RGBA')))
    # The final files may be hard-linked into the shared store. Replace the
    # work copies so a repeat cut never changes an installed inode.
    for name in ('splash', *cut.FACES, *cut.NAMES):
        (directory / f'u-{name}.webp').unlink(missing_ok=True)
    (directory / 'u.fx.json').unlink(missing_ok=True)
    cut.main(sheet_rgba=cleaned_sheet)
    game_strip(directory)
    report = json.loads(report_path.read_text())
    report['outer_guides'] = repair
    report_path.write_text(json.dumps(report, indent=2) + '\n')
    if not report['checks']['ok']:
        print('\n'.join(report['checks']['flags']), file=sys.stderr)
        return 1
    if args.vision:
        if report['read'].get('source') != 'luna' or not (directory / 'u.fx.json').is_file():
            print('Luna height or effects checks need review.', file=sys.stderr)
            return 1
        if any('answer' not in check or check.get('unparsed') for check in report['haiku'].values()):
            print('Luna image checks need review.', file=sys.stderr)
            return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
