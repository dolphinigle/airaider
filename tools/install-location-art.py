#!/usr/bin/env python3
"""Validate and cut Codex LOCATION images; publish only complete cells to a local overlay."""
import argparse
from collections import defaultdict
import fcntl
import importlib.util
import json
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RUN = ROOT / '.enemy-art-run/locations'
PUBLIC = ROOT / 'v5/public/loc'
SHARED = Path('/home/irvan/airaider-assets/locations')
OVERLAY = RUN / 'public'
BULK = next((ROOT / 'experiments').glob('E-0398-*/bulk.py'))
spec = importlib.util.spec_from_file_location('location_bulk', BULK)
bulk = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bulk)


def cut_room(job, image, out):
    width, height = image.size
    if width < 1280 or height < 720 or not 1.70 <= width / height <= 1.85:
        raise ValueError(f'expected a full-size 16:9 room, got {width}×{height}')
    alpha = np.asarray(image)[..., 3]
    floor_start = int(height * .75)
    sky = float((alpha < 128).mean())
    ground = float((alpha[floor_start:] < 128).mean())
    if ground > .02:
        raise ValueError(f'{ground:.1%} transparent walking ground')
    if job['cover'] == 'outdoor':
        from scipy.ndimage import label

        openings, count = label(alpha[2:floor_start, 2:-2] <= 8)
        # A cave's opening can be a thin slit. Check for a whole opening beyond edge fringes.
        if not count or np.bincount(openings.ravel())[1:].max() < alpha.size * .001:
            raise ValueError('outdoor room has no clear sky pixels in a connected opening')
    image.save(out / job['output'][0])
    return {'size': [width, height], 'clear': sky, 'ground_clear': ground}


def cut_curios(job, image, out):
    width, height = image.size
    output = job['output']
    single_pair = len(output) == 2
    # The tool can paint a single closed/open pair across a native landscape sheet.
    min_height = 720 if single_pair else 900
    if width < 900 or height < min_height:
        raise ValueError(f'expected a full-size sheet, got {width}×{height}')
    pixels = np.asarray(image)
    alpha = pixels[..., 3] / 255
    if (alpha <= 8 / 255).mean() < .10:
        raise ValueError('sheet needs a clear background')
    if single_pair and width >= height * 1.5:
        # Treat the entire height as the top row so the divider cannot cut a tall state in half.
        padded = bulk.cellmasks(np.pad(alpha, ((0, height), (0, 0))))
        masks = {(0, col): padded[0, col][:height] for col in range(2)}
    else:
        masks = bulk.cellmasks(alpha)
    boxes = []
    for row in range(len(output) // 2):
        bounds = []
        for col in range(2):
            y, x = np.where(masks[row, col] & (alpha > .5))
            name = output[row * 2 + col]
            if x.size < width * height * .002:
                raise ValueError(f'{name}: missing or undersized state')
            box = (int(x.min()), int(y.min()), int(x.max()), int(y.max()))
            if box[0] < 3 or box[1] < 3 or box[2] > width - 4 or box[3] > height - 4:
                raise ValueError(f'{name}: state touches the sheet edge')
            bounds.append(box)
        half = width // 2
        left = min(box[0] - col * half for col, box in enumerate(bounds)) - 6
        right = max(box[2] - col * half for col, box in enumerate(bounds)) + 7
        top = max(0, min(box[1] for box in bounds) - 6)
        bottom = min(height, max(box[3] for box in bounds) + 7)
        for col in range(2):
            rgba = pixels.copy()
            rgba[..., 3] = np.where(masks[row, col], rgba[..., 3], 0)
            offset = col * half
            Image.fromarray(rgba).crop((left + offset, top, right + offset, bottom)).save(out / output[row * 2 + col])
        boxes.append([left, top, right, bottom])
    return {'size': [width, height], 'pair_crops': boxes}


def checked(job):
    folder = RUN / 'checked' / job['id']
    return (folder / 'report.json').is_file() and all((folder / name).is_file() for name in job['output'])


def cut(job, source):
    destination = RUN / 'checked' / job['id']
    if checked(job):
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as original, TemporaryDirectory(dir=destination.parent) as scratch:
        if original.format != 'PNG':
            raise ValueError(f'expected PNG, got {original.format}')
        out = Path(scratch)
        image = original.convert('RGBA')
        cutter = cut_room if job['kind'] == 'room' else cut_curios
        result = cutter(job, image, out)
        destination.mkdir(exist_ok=True)
        for name in job['output']:
            (out / name).replace(destination / name)
        (out / 'report.json').write_text(json.dumps(result) + '\n')
        (out / 'report.json').replace(destination / 'report.json')


def link_if_missing(target, link):
    if not link.exists() and not link.is_symlink():
        link.symlink_to(target, target_is_directory=target.is_dir())


def publish(cells):
    ready = {cell: jobs for cell, jobs in cells.items() if all(checked(job) for job in jobs)}
    if not ready:
        raise ValueError('no complete cells')
    if not PUBLIC.is_symlink() or PUBLIC.resolve() not in {SHARED, OVERLAY}:
        raise ValueError(f'unexpected location asset path: {PUBLIC}')
    if not SHARED.is_dir():
        raise ValueError(f'missing shared locations: {SHARED}')
    OVERLAY.mkdir(parents=True, exist_ok=True)
    terrain = {cell.split('/')[0] for cell in cells}
    for source in SHARED.iterdir():
        if source.name not in terrain:
            link_if_missing(source, OVERLAY / source.name)
            continue
        target = OVERLAY / source.name
        target.mkdir(exist_ok=True)
        for asset in source.iterdir():
            link_if_missing(asset, target / asset.name)
    for cell, jobs in ready.items():
        destination = OVERLAY / cell / 'cut'
        if (OVERLAY / cell).is_symlink() or destination.is_symlink():
            raise ValueError(f'{cell}: existing shared location would be overwritten')
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.is_dir():
            if any(not (destination / name).is_file() for job in jobs for name in job['output']):
                raise ValueError(f'{cell}: existing local cut is incomplete')
            continue
        with TemporaryDirectory(dir=destination.parent) as scratch:
            stage = Path(scratch) / 'cut'
            stage.mkdir()
            for job in jobs:
                for name in job['output']:
                    (stage / name).hardlink_to(RUN / 'checked' / job['id'] / name)
            stage.rename(destination)
    if PUBLIC.resolve() != OVERLAY:
        with TemporaryDirectory(dir=PUBLIC.parent) as scratch:
            link = Path(scratch) / 'loc'
            link.symlink_to(OVERLAY, target_is_directory=True)
            link.replace(PUBLIC)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cut', metavar='JOB', action='append')
    parser.add_argument('--publish', action='store_true')
    parser.add_argument('--next', metavar='COUNT', type=int)
    parser.add_argument('--scope', metavar='CELL_OR_FOUNDER', help='filter --next by site id or founder slug')
    parser.add_argument('--ids', action='store_true', help='print only job ids with --next')
    args = parser.parse_args()
    manifest = RUN / 'jobs.json'
    if not manifest.exists() or (args.next is not None and (RUN / 'hold-for-design').exists()):
        parser.exit(2, 'Waiting for the audited LOCATION manifest\n')
    jobs = {job['id']: job for job in json.loads(manifest.read_text())}
    cells = defaultdict(list)
    for job in jobs.values():
        cells[job['cell']].append(job)
    try:
        for job_id in args.cut or []:
            job = jobs[job_id]
            cut(job, RUN / 'raw' / f'{job_id}.png')
        if args.publish:
            # The shared-media checkpoint snapshots both game overlays under this lock.
            with (RUN.parent / 'install.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX)
                publish(cells)
        if args.next is not None:
            pending = [job for job in jobs.values() if not checked(job) and
                       (not args.scope or args.scope in {job['cell'], job['cell'].split('/')[1]})]
            pending.sort(key=lambda job: (RUN / 'raw' / f"{job['id']}.png").exists())
            selected = pending[:args.next]
            print(json.dumps([job['id'] for job in selected] if args.ids else selected, indent=2))
        else:
            count = sum(map(checked, jobs.values()))
            complete = sum(all(map(checked, group)) for group in cells.values())
            installed = sum((OVERLAY / cell / 'cut').is_dir() for cell in cells)
            print(f'{count}/{len(jobs)} accepted images, {complete}/{len(cells)} complete cells, {installed} installed')
    except (KeyError, OSError, ValueError) as error:
        parser.exit(1, f'{error}\n')


if __name__ == '__main__':
    main()
