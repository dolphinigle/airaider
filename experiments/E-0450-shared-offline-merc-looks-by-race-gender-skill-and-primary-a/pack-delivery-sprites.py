"""Create an opt-in full-resolution delivery copy of the generated pose frames."""
import argparse
from pathlib import Path
import sys
import tempfile

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'v6/tools/merc-looks'))
from delivery import encode_pose as encode

POSES = ('idle', 'idle-b', 'walk', 'walk-b', 'rest', 'rest-b', 'work', 'work-b',
         'leisure', 'serious', 'celebrate', 'hurt', 'windup', 'attack')


def decode(path):
    with Image.open(path) as source:
        if source.format != 'WEBP' or source.mode != 'RGBA' or source.n_frames != 1 or set(source.info) - {'loop', 'background'}:
            raise ValueError(f'{path}: expected a single RGBA game WebP without metadata')
        return source.convert('RGBA')


def pack_stock(source, destination, quality):
    source = source.resolve()
    destination = destination.resolve()
    if source == destination or destination.exists():
        raise FileExistsError('Use a new destination directory for the delivery copies')
    with tempfile.TemporaryDirectory(prefix='.pose-export-', dir=destination.parent) as scratch:
        stage = Path(scratch) / 'sprites'
        stage.mkdir()
        for pose in POSES:
            filename = f'u-{pose}.webp'
            path = source / filename
            compressed = encode(decode(path), quality)
            (stage / filename).write_bytes(compressed)
            print(f'{filename}\t{path.stat().st_size}\t{len(compressed)}')
        stage.rename(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='Directory of stock lossless cuts')
    parser.add_argument('destination', type=Path, help='New directory containing only the packed 14 poses')
    parser.add_argument('--quality', required=True, type=int, choices=(88, 90, 95))
    args = parser.parse_args()
    pack_stock(args.source, args.destination, args.quality)


if __name__ == '__main__':
    main()
