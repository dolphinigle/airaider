"""Measure paired sprite changes on the common game canvas."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

DUPLICATE_FLOOR = {'silhouette': 1.0, 'visible': 3.0}
PAIRS = [('idle', 'idle-b'), ('walk', 'walk-b'), ('work', 'work-b'), ('rest', 'rest-b')]
HERE = Path(__file__).resolve().parent
PUBLIC = HERE.parents[2] / 'v5/public'


def image(prefix, role):
    with Image.open(f'{prefix}-{role}.webp') as source:
        # V3 renders the torso at canvas x=320 and positions the feet at its ground anchor.
        # Keep that registration and use a single game-sized reduction for both frames.
        return source.convert('RGBA').resize((188, 150), Image.LANCZOS)


def change(a, b):
    a, b = (np.asarray(x, dtype=np.float32) / 255 for x in (a, b))
    # Register small horizontal export drift against the core of the torso.
    # The vertical origin is the common ground line, so keep it fixed.
    torso = np.s_[34:100, 73:115]
    score = lambda candidate: np.abs(a[torso] * a[torso][..., 3:] -
                                     candidate[torso] * candidate[torso][..., 3:]).mean()
    dx, b = min(((dx, np.roll(b, dx, axis=1)) for dx in (0, -1, 1)), key=lambda candidate: score(candidate[1]))
    occupied = [x[..., 3] >= .5 for x in (a, b)]
    whole = occupied[0] | occupied[1]
    if not whole.any():
        raise ValueError('Empty sprite pair')
    shape = np.count_nonzero(occupied[0] ^ occupied[1]) / whole.sum()
    # Premultiply over a common gray to avoid finding differences in discarded RGB.
    rendered = [x[..., :3] * x[..., 3:] + .4 * (1 - x[..., 3:]) for x in (a, b)]
    values = np.mean(np.abs(rendered[0] - rendered[1]), axis=-1)
    visible = np.count_nonzero(values[whole] >= .15) / whole.sum()
    return {'silhouette': round(float(shape) * 100, 2), 'visible': round(float(visible) * 100, 2), 'torso_shift_px': dx}


def duplicates(pairs):
    return [role for role, scores in pairs.items()
            if all(scores[key] <= floor for key, floor in DUPLICATE_FLOOR.items())]


def sample(name, prefix):
    return {'look': name, 'pairs': {a: change(image(prefix, a), image(prefix, b)) for a, b in PAIRS}}


def board(entries, target):
    compared = [('idle', 'idle-b'), ('work', 'work-b')]
    sheet = Image.new('RGB', (4 * 188, 174 * len(entries)), '#666666')
    labels = ImageDraw.Draw(sheet)
    for row, (name, prefix) in enumerate(entries):
        y = row * 174
        labels.text((3, y), name, fill='white')
        for col, role in enumerate(r for pair in compared for r in pair):
            pose = image(prefix, role)
            x = col * pose.width
            labels.text((x + 3, y + 13), role, fill='white')
            sheet.paste(pose, (x, y + 24), pose)
    sheet.save(target, quality=95)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--board', type=Path)
    args = parser.parse_args()
    catalog = json.loads((HERE / 'installed.json').read_text())
    concept = json.loads((args.directory / 'concept.json').read_text())
    pilot = [(concept['id'] + ' (pilot)', args.directory / 'u')]
    stock = []
    for race in ('wolfkin-man', 'easterner-woman', 'northerner-man'):
        for skill in ('ranged-1', 'ranged-2', 'cooking-1', 'tailoring-1', 'mining-1'):
            key = f'{race}/{skill}'
            if key in catalog:
                stock.append((key, PUBLIC / catalog[key]['base']))
    if args.board:
        board(pilot + stock[:2], args.board)
    measurements = [sample(*x) for x in pilot + stock]
    print(json.dumps(measurements, indent=2))


if __name__ == '__main__':
    main()
