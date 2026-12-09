#!/usr/bin/env python3
"""Cut Codex enemy sheets and install complete sets into the local game."""
import argparse
from errno import EXDEV
import fcntl
import hashlib
import importlib.util
import json
import os
from pathlib import Path
from shutil import copyfile
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ARCH = ROOT / 'v5/public/img/units/foes/arch'
INDEX = ROOT / 'v5/src/web/foe-arch.json'
MAX_CUT_CM = 320


def read_cutter():
    script = ROOT / 'v5/scripts/cut-foe-sheets.py'
    spec = importlib.util.spec_from_file_location('cut_foes', script)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def alpha_clear(im):
    return sum(im.getchannel('A').histogram()[:9]) / (im.width * im.height)


def open_cutout(path):
    im = Image.open(path).convert('RGBA')
    if alpha_clear(im) < .1:
        raise ValueError(f'{path.name} has an opaque background')
    return im


def crowded_cells(report):
    crowded = []
    for pose, frame in report['frames'].items():
        x0, y0, x1, y1 = frame['cell']
        edges = frame['edges_px']
        side = max(edges['left'], edges['right']) / (2 * (y1 - y0))
        top = edges['top'] / (2 * (x1 - x0))
        if max(side, top) >= .15:
            crowded.append(pose)
    return crowded


def asset_folder(run):
    target = ARCH.resolve()
    if os.access(target, os.W_OK):
        return target
    # Preserve the shared production art and mirror it locally in a read-only
    # checkout. Installed frames replace only their local links.
    overlay = run / 'game-arch'
    overlay.mkdir(exist_ok=True)
    for file in target.iterdir():
        link = overlay / file.name
        if not link.exists() and not link.is_symlink():
            link.symlink_to(file)
    if not ARCH.is_symlink():
        raise ValueError(f'expected a symlink at {ARCH}')
    original = run / 'original-arch'
    if not original.is_symlink():
        original.symlink_to(target, target_is_directory=True)
    temporary = ARCH.with_name('arch-codex-tmp')
    temporary.symlink_to(overlay, target_is_directory=True)
    temporary.replace(ARCH)
    return overlay


def retire_fx(old_fx, backup):
    """Keep each replaced FX read intact, including targets shared by hardlink."""
    backup.mkdir(exist_ok=True)
    prior = backup / old_fx.name
    for source in (prior, old_fx):
        if not source.is_file():
            continue
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        version = backup / 'versions' / digest / old_fx.name
        if not version.exists():
            version.parent.mkdir(parents=True, exist_ok=True)
            with TemporaryDirectory(dir=version.parent) as temp:
                staged = Path(temp) / 'read'
                try:
                    os.link(source.resolve(), staged)
                except OSError as error:
                    if error.errno != EXDEV:
                        raise
                    copyfile(source, staged)
                staged.replace(version)
        if source == old_fx:
            with TemporaryDirectory(dir=backup) as temp:
                staged = Path(temp) / 'prior'
                os.link(version, staged)
                staged.replace(prior)
    old_fx.unlink()


def install(run, wanted, no_ai=False, refresh=False, reviewed_crowding=False):
    jobs = json.loads((run / 'jobs.json').read_text())
    pending = {j['id']: j for j in jobs if j['kind'] == 'sheet' and (run / 'raw' / (j['id'] + '-sheet.png')).exists()}
    if wanted and not set(wanted) <= pending.keys():
        raise ValueError(f'missing generated sheets: {set(wanted) - pending.keys()}')
    ids = wanted or sorted(pending)
    if not ids:
        return
    for folder in ('checked', 'reads'):
        (run / folder).mkdir(exist_ok=True)
    index = json.loads(INDEX.read_text())
    cutter = read_cutter()
    output = asset_folder(run)
    for id in ids:
        job = pending[id]
        sheet = run / 'raw' / (id + '-sheet.png')
        report_path = run / 'checked' / (id + '.json')
        if not refresh and report_path.exists() and index.get(id, {}).get('drawnCm') and (output / (id + '-idle.webp')).exists():
            continue
        image = open_cutout(sheet)
        with TemporaryDirectory(dir=run) as directory:
            stage = Path(directory)
            resized = stage / 'sheet.png'
            image.resize((1280, round(1280 * image.height / image.width)), Image.LANCZOS).save(resized)
            cm = job['row']['height_cm']
            drawn = min(cm, MAX_CUT_CM)
            notes, report = cutter.cut_v76(id, resized, drawn, stage, run / 'reads', job['row']['poses'], no_ai)
            if report['canvas_clip']:
                drawn = max(1, min(drawn - 1, int(drawn * report['fit_scale'] / report['cut_scale'])))
                notes, report = cutter.cut_v76(id, resized, drawn, stage, run / 'reads', job['row']['poses'], no_ai)
            if report['canvas_clip']:
                raise ValueError(f"{id}: the cut clips {', '.join(report['canvas_clip'])}")
            crowded = crowded_cells(report)
            if len(crowded) >= 2 and not (reviewed_crowding and report['lines_matched'] == 9):
                review = run / 'review'
                review.mkdir(exist_ok=True)
                (review / report_path.name).write_text(json.dumps({**report, 'crowded': crowded, 'notes': notes}, indent=2) + '\n')
                raise ValueError(f"{id}: keep the game fallback for review of crowded cells ({', '.join(crowded)})")
            files = list(stage.glob('*.webp'))
            if len(files) != 11 or report['boxes'] != 10:
                raise ValueError(f'{id}: incomplete cut')
            fx = stage / (id + '.fx.json')
            if not no_ai:
                row = job['row']
                hint = ', '.join(row[k] for k in ('name', 'archetype', 'gear', 'item'))
                subprocess.run(['python3', str(ROOT / 'tools/fx-read.py'), str(stage), f'{id}={stage / id}:foe3|{hint}'],
                               env={**os.environ, 'AIRAIDER_VISION': os.environ.get('AIRAIDER_VISION', 'luna')}, check=True)  # Luna by default; AIRAIDER_VISION=haiku when Codex is out (E-0480)
                if len(json.loads(fx.read_text())['frames']) != 10:
                    raise ValueError(f'{id}: incomplete Luna effects read')
                files.append(fx)
            info = {'type': job['row']['type'], 'cm': cm, 'drawnCm': drawn}
            if job['row']['rank'] == 'boss':
                splash = open_cutout(run / 'raw' / (id + '-splash.png'))
                dest = stage / (id + '-splash.webp')
                splash.save(dest, 'WEBP', quality=92, method=4)
                files.append(dest)
                info['splash'] = True
            for file in files:
                dest = output / file.name
                try:
                    file.replace(dest)
                except OSError as error:
                    if error.errno != EXDEV:  # a configured shared art directory can be a separate mount
                        raise
                    temp = dest.with_name(dest.name + '.tmp')
                    copyfile(file, temp)
                    temp.replace(dest)
            old_fx = output / fx.name
            if no_ai and (old_fx.exists() or old_fx.is_symlink()):
                retire_fx(old_fx, run / 'prior-fx')
            index[id] = info
            tmp = INDEX.with_suffix('.tmp')
            tmp.write_text(json.dumps(dict(sorted(index.items())), indent=2) + '\n')
            tmp.replace(INDEX)
            report_path.write_text(json.dumps({**report, 'notes': notes}, indent=2, default=float) + '\n')
            (run / 'review' / report_path.name).unlink(missing_ok=True)
            print(id, f"{report['lines_matched']}/9 lines, {report['frames_clear']}/10 clear cells", '; '.join(notes))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--run', type=Path, default=ROOT / '.enemy-art-run')
    parser.add_argument('--no-ai', action='store_true', help='use the pixel height when the vision transport is unavailable')
    parser.add_argument('--refresh', action='store_true', help='rebuild a set already installed by this run')
    parser.add_argument('--reviewed-crowding', action='store_true', help='install explicitly named, visually reviewed crowded cuts')
    parser.add_argument('ids', nargs='*')
    args = parser.parse_args()
    if args.reviewed_crowding and not args.ids:
        parser.error('--reviewed-crowding requires explicitly named sets')
    run = args.run.resolve()
    with (run / 'install.lock').open('w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        install(run, args.ids, args.no_ai, args.refresh, args.reviewed_crowding)
