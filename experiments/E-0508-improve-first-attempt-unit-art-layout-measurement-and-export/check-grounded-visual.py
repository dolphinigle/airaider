"""Verify the new Image 1 against delivered sprites, with zero provider calls."""
import argparse
from hashlib import sha256
import itertools
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
TOOLS = HERE.parents[1] / 'v6' / 'tools' / 'merc-looks'
sys.path.insert(0, str(TOOLS))
from cut import VISUAL_GROUPS, VISUAL_IMAGE, VISUAL_LAYOUT, VISUAL_MAX_PIXELS, VISUAL_VIEW, game_visual
from install import digest


ARCHIVE = HERE / 'raw' / 'first-attempt-pilot-v2-r3' / 'thrall'
FIXTURES = {
    'light': 'westerner-man/thrall-cooking-2',
    'middle': 'catkin-woman/thrall-mining-3',
}
ROLES = [role for group in VISUAL_GROUPS for role in group]


def overlap(a, b):
    return max(a[0], b[0]) < min(a[2], b[2]) and max(a[1], b[1]) < min(a[3], b[3])


def verify(directory):
    sources = {role: digest(directory / f'u-{role}.webp') for role in ROLES}
    board_path = game_visual(directory)
    evidence_path = directory / VISUAL_LAYOUT
    evidence = json.loads(evidence_path.read_text())
    assert board_path.name == VISUAL_IMAGE and evidence['version'] == VISUAL_VIEW
    assert evidence['image_sha256'] == digest(board_path)
    assert {role: digest(directory / f'u-{role}.webp') for role in ROLES} == sources
    frames = evidence['frames']
    assert len(frames) == len(ROLES) == 14 and [frame['role'] for frame in frames] == ROLES
    height, source_height = evidence['scale']
    assert 0 < height <= 300 and height % 4 == 0 and source_height == 512 and evidence['ground_y'] == 501
    assert all(a['board_xy'][1] == b['board_xy'][1] for a, b in zip(frames[::2], frames[1::2]))
    board = Image.open(board_path).convert('RGB')
    assert board.size == tuple(evidence['size']) and board.width * board.height <= VISUAL_MAX_PIXELS
    assert sha256(board.tobytes()).hexdigest() == evidence['rgb_sha256']

    extents = []
    measurements = {}
    for frame in frames:
        role = frame['role']
        assert frame['source_sha256'] == sources[role]
        path = directory / f'u-{role}.webp'
        with Image.open(path) as delivered:
            image = delivered.convert('RGBA')
        assert list(image.size) == frame['source_size']
        assert list(image.getchannel('A').getbbox()) == frame['source_alpha_bbox']
        width = image.width * height // source_height
        assert width * source_height == image.width * height
        scaled = image.resize((width, height), Image.LANCZOS)
        alpha = scaled.getchannel('A').getbbox()
        assert list(alpha) == frame['scaled_alpha_bbox']
        left, right = frame['scaled_crop_x']
        assert 0 <= left <= alpha[0] < alpha[2] <= right <= width
        x, y = frame['board_xy']
        art = (x, y, x + right - left, y + height)
        label = frame['label_box']
        assert art[2] <= board.width and art[3] <= board.height and label[3] <= y
        assert np.any(np.asarray(board.crop(label)) > 180)  # A visible role label, outside the art.
        tile = scaled.crop((left, 0, right, height))
        expected = Image.new('RGB', tile.size, '#666666')
        expected.paste(tile, (0, 0), tile)
        assert board.crop(art).tobytes() == expected.tobytes(), role
        extents.extend([art, label])
        # The exact mapping back to export-pixel centres is shared by all cells.
        projected = y + (evidence['ground_y'] + .5) * height / source_height - .5
        restored = (projected - y + .5) * source_height / height - .5
        assert abs(restored - evidence['ground_y']) < 1e-8
        image.thumbnail((384, 150), Image.LANCZOS)
        old_alpha = image.getchannel('A').getbbox()
        measurements[role] = [old_alpha[3] - old_alpha[1], alpha[3] - alpha[1]]
    assert not any(overlap(a, b) for a, b in itertools.combinations(extents, 2))
    before = digest(board_path), digest(evidence_path)
    game_visual(directory)
    assert before == (digest(board_path), digest(evidence_path))
    return {'image_sha256': before[0], 'layout_sha256': before[1], 'board_size': evidence['size'],
            'frame_height': height, 'silhouette_height_before_after': measurements}


def run(output):
    results = {}
    for case, look in FIXTURES.items():
        directory = output / case
        directory.mkdir(parents=True)
        for role in ROLES:
            name = f'u-{role}.webp'
            shutil.copyfile(ARCHIVE / look / name, directory / name)
        old_image = directory / 'game-strip.jpg'
        shutil.copyfile(ARCHIVE / look / old_image.name, old_image)
        old_hash = digest(old_image)
        results[case] = {'look': look, **verify(directory)}
        assert digest(old_image) == old_hash
        with Image.open(old_image) as old:
            results[case]['old_board_size'] = list(old.size)
    wide = output / 'wide'
    wide.mkdir(parents=True)
    for role in ROLES:
        width = 1280 if role == 'attack' else 640
        image = Image.new('RGBA', (width, 512))
        ImageDraw.Draw(image).rectangle((3, 110, width - 4, 501), fill=(60, 90, 135, 255))
        image.save(wide / f'u-{role}.webp', 'WEBP', lossless=True)
    results['wide'] = verify(wide)
    assert results['wide']['frame_height'] < 300
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, help='Keep the exact review boards and geometry in a fresh directory')
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True)
        run(args.output)
    else:
        with TemporaryDirectory() as temp:
            run(Path(temp))
