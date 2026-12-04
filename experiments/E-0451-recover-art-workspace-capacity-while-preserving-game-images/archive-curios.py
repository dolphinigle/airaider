"""Archive exact legacy curio cuts after proving their signed sheets reproduce them."""
import argparse
from collections import defaultdict
import hashlib
import importlib.util
import io
import json
import os
from pathlib import Path
import signal
import stat

import numpy as np
from PIL import Image

ROOMS_SPEC = importlib.util.spec_from_file_location('archive_room', Path(__file__).with_name('archive-room-png.py'))
ROOMS = importlib.util.module_from_spec(ROOMS_SPEC)
ROOMS_SPEC.loader.exec_module(ROOMS)


def sheet_cuts(path, records):
    with Image.open(path) as original:
        pixels = original.convert('RGBA')
    alpha = np.asarray(pixels)[..., 3] / 255.0
    if alpha.min() > 0.08:
        pixels, alpha = ROOMS.BULK.key(pixels)
    cells = ROOMS.BULK.cellmasks(alpha)
    for cut, row, column, box in records:
        cut_pixels = np.asarray(pixels).copy()
        cut_pixels[..., 3] = np.where(cells[(row, column)], cut_pixels[..., 3], 0)
        offset = column * (pixels.width // 2)
        x0, y0, x1, y1 = box
        yield cut, Image.fromarray(cut_pixels, 'RGBA').crop((x0 + offset, y0, x1 + offset, y1))


def active_sheets(root, registry, sites):
    registered = {row['dir'] for row in json.loads(registry.read_text())['locations']}
    for site in sorted(registered if not sites else registered.intersection(sites)):
        directory = root / site
        metadata = directory / 'cut/report.json'
        if not metadata.is_file():
            continue
        report = json.loads(metadata.read_text())
        sheets = defaultdict(list)
        for record in report.get('curios', {}).values():
            if not record.get('abs') or record.get('row') not in (0, 1):
                continue
            sheet = directory / 'raw' / (record['sheet'] + '.png')
            if not sheet.is_file() or sheet.is_symlink():
                continue
            for column, state in enumerate(('closed', 'open')):
                part = record.get(state, {})
                filename = part.get('file', '')
                if Path(filename).name != filename or not filename.startswith('curio-') or not filename.endswith('.png'):
                    continue
                path = directory / 'cut' / filename
                if not path.is_file():
                    continue
                info = path.lstat()
                if (
                    not stat.S_ISREG(info.st_mode)
                    or info.st_nlink != 1
                    or info.st_uid != os.getuid()
                    or info.st_gid != os.getgid()
                    or os.listxattr(path)
                ):
                    continue
                sheets[sheet].append((path, record['row'], column, record['crop']))
        yield from sheets.items()


def convert(path, reproduced, apply):
    original = path.lstat()
    source = path.read_bytes()
    if ROOMS.png_chunks(source) - {b'IHDR', b'IDAT', b'IEND'}:
        raise ValueError('PNG contains additional chunks')
    with Image.open(io.BytesIO(source)) as cut:
        if cut.size != reproduced.size or cut.convert('RGBA').tobytes() != reproduced.tobytes():
            raise ValueError('cut differs from its original sheet reconstruction')
    encoded = ROOMS.encode(source, 0, 0)
    if len(encoded) + 4096 >= len(source):
        raise ValueError('saving below one allocation block')
    saved = ROOMS.archive(path, encoded, original) if apply else 0
    print(
        f'{path}\t{len(source)}\t{len(encoded)}\t{saved}\t'
        f'{hashlib.sha256(source).hexdigest()}\t{hashlib.sha256(encoded).hexdigest()}',
        flush=True,
    )
    return len(source), len(encoded), saved


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--registry', type=Path, required=True)
    parser.add_argument('--site', action='append')
    parser.add_argument('--limit', type=int)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--apply', action='store_true')
    action.add_argument('--restore', action='store_true')
    args = parser.parse_args()
    stopping = False

    def stop_after_current_cut(_signal, _frame):
        nonlocal stopping
        stopping = True

    signal.signal(signal.SIGTERM, stop_after_current_cut)
    signal.signal(signal.SIGINT, stop_after_current_cut)
    if args.restore:
        for path in sorted(args.root.glob('*/*/cut/curio-*.png')):
            if stopping:
                break
            if not args.site or path.parent.parent.relative_to(args.root).as_posix() in args.site:
                ROOMS.restore(path)
        return

    size = compressed = count = saved = 0
    for sheet, records in active_sheets(args.root, args.registry, args.site):
        if stopping:
            break
        for path, reproduced in sheet_cuts(sheet, records):
            if stopping:
                break
            try:
                png, webp, allocation = convert(path, reproduced, args.apply)
            except ValueError as error:
                print(f'{path}\tSKIP\t{error}', flush=True)
                continue
            size += png
            compressed += webp
            saved += allocation
            count += 1
            if args.limit and count >= args.limit:
                stopping = True
                break
    print(f'{count} verified curios, {size} PNG bytes, {compressed} WebP bytes, {saved} bytes reclaimed', flush=True)


if __name__ == '__main__':
    main()
