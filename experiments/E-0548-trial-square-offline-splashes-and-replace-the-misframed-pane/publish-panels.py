"""Publish verified E-0548 panels without modifying the art registry."""

import argparse
import fcntl
from hashlib import sha1, sha256
import importlib.util
from io import BytesIO
import json
import os
from pathlib import Path
import re
from tempfile import NamedTemporaryFile

from PIL import Image


HERE = Path(__file__).resolve().parent
RAW = (HERE / 'raw').resolve()
OUTPUT = RAW / 'replacements'
MANIFEST = RAW / 'withdrawal.json'
RECEIPT = OUTPUT / 'publication.json'
SEAL = '2a8ef9e94ced5b27c2e374e5caba21b1be33cf28792f26348f0aa16ae9583133'
BATCH = 12


def load(path):
    spec = importlib.util.spec_from_file_location(path.stem, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


worker = load(HERE / 'replace-splashes.py')


def media_path(key):
    return f'v6/merc-looks/{key}-splash.webp'


def proof(key, size, original, registry):
    directory = OUTPUT / key
    source = directory / 'u-splash.webp'
    receipt_path = directory / 'receipt.json'
    receipt = worker.read(receipt_path)
    preserved = RAW / 'originals' / f'{key}-splash.webp'
    if (directory.resolve() != directory or source.is_symlink() or receipt_path.is_symlink()
            or preserved.resolve() != preserved or receipt['look'] != key or receipt['state'] != 'ready'
            or receipt['original_sha256'] != original['sha256']
            or receipt['original_size'] != list(size) or preserved.stat().st_size != original['bytes']
            or worker.digest(preserved) != original['sha256']
            or registry[key]['base'] != f'img/units/shared/{key}' or registry[key]['canvas'] != 'v3'):
        raise ValueError(f'{key}: withdrawn original, ready receipt or registry row differs')
    data = source.read_bytes()
    digest = sha256(data).hexdigest()
    with Image.open(BytesIO(data)) as image:
        image.load()
        width, height = image.size
        if (image.format != 'WEBP' or image.mode != 'RGB' or [width, height] != receipt['generated_size']
                or not 0.95 <= width / height / 0.75 <= 1.05 or width * height < size[0] * size[1]
                or digest != receipt['ready_sha256']):
            raise ValueError(f'{key}: edited WebP failed recorded dimensions, opacity or digest')
    blob = sha1(f'blob {len(data)}\0'.encode() + data).hexdigest()
    if blob == original['blob']:
        raise ValueError(f'{key}: edited WebP matches withdrawn bytes')
    return {'original_sha256': original['sha256'], 'ready_sha256': digest, 'blob': blob,
            'receipt_sha256': worker.digest(receipt_path), 'size': [width, height]}, data


def plan(args):
    withdrawal = worker.read(MANIFEST)
    roster = worker.cohort()
    if (worker.digest(MANIFEST) != SEAL or withdrawal['roster_sha256'] != worker.digest(worker.AFFECTED)
            or set(withdrawal['files']) != {media_path(key) for key in roster}):
        raise ValueError('Withdrawal receipt or affected roster changed')
    previous = worker.read(RECEIPT)
    if previous is not None and (previous['withdrawal_sha256'] != SEAL
            or not re.fullmatch(r'[a-f0-9]{40}', previous['media_commit'])
            or any(media_path(key) not in withdrawal['files'] or not re.fullmatch(r'[a-f0-9]{40}', row['blob'])
                   or row['original_sha256'] != withdrawal['files'][media_path(key)]['sha256']
                   for key, row in previous['entries'].items())):
        raise ValueError('Cumulative publication receipt is invalid')
    installed = (previous or {}).get('entries', {})
    ready = [key for key in roster if key not in installed
             and (worker.read(OUTPUT / key / 'receipt.json') or {}).get('state') == 'ready']
    if args.look:
        if len(args.look) != len(set(args.look)) or len(args.look) > BATCH:
            raise ValueError(f'Name at most {BATCH} distinct looks per batch')
        if set(args.look) - set(ready) - set(installed):
            raise ValueError('Named batch contains an unknown or unready look')
        selected = [key for key in args.look if key in ready]
    else:
        selected = ready[:BATCH] if args.flush or len(ready) >= BATCH else []
    registry = worker.read(HERE.parents[1] / 'v6/tools/merc-looks/installed.json')
    proofs = {key: proof(key, roster[key], withdrawal['files'][media_path(key)], registry) for key in selected}
    return withdrawal, installed, ready, proofs


def publish(args, checkpoint):
    withdrawal, installed, ready, proofs = plan(args)
    report = {'ready': len(ready), 'published': len(installed), 'batch': list(proofs)}
    if not args.apply or not proofs:
        return report
    repository = checkpoint.ASSET_REPO
    tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=repository)
    checkpoint.git('merge-base', '--is-ancestor', withdrawal['base'], tip, cwd=repository)
    expected = {media_path(key): row['blob'] for key, row in installed.items()}
    if expected and checkpoint.media_tree(tip, list(expected)) != expected:
        raise ValueError('Assets main lost a previously published edit')
    batch = {media_path(key): row['blob'] for key, (row, _) in proofs.items()}
    if any(batch[path] != blob for path, blob in checkpoint.media_tree(tip, list(batch)).items()):
        raise ValueError('Withdrawn media is still present or another writer filled its path')
    for key, (row, _) in proofs.items():
        target = repository / media_path(key)
        if target.resolve() != target or target.is_symlink():
            raise ValueError(f'{key}: linked asset destination')
        if target.exists():
            if not target.is_file() or worker.digest(target) != row['ready_sha256']:
                raise ValueError(f'{key}: occupied asset destination')
    for key, (_, data) in proofs.items():
        target = repository / media_path(key)
        if not target.exists():
            with NamedTemporaryFile(dir=target.parent) as staged:
                staged.write(data)
                staged.flush()
                os.fsync(staged.fileno())
                os.fchmod(staged.fileno(), 0o644)
                os.link(staged.name, target)
    checkpoint.publish_media({media_path(key): row['ready_sha256'] for key, (row, _) in proofs.items()})
    tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=repository)
    if checkpoint.media_tree(tip, list(batch)) != batch:
        raise ValueError('Assets main lacks the exact newly published panels')
    installed.update({key: row for key, (row, _) in proofs.items()})
    worker.write(RECEIPT, {'withdrawal_sha256': SEAL, 'media_commit': tip, 'entries': installed})
    return {**report, 'published': len(installed), 'media_commit': tip}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, epilog='Use --apply periodically and --apply --flush on the tail.')
    parser.add_argument('--apply', action='store_true', help='Push the validated batch to assets main')
    parser.add_argument('--look', action='append', help='Exact look ID. Repeat for an explicit batch')
    parser.add_argument('--flush', action='store_true', help='Allow fewer than 12 ready panels')
    args = parser.parse_args()
    try:
        if args.apply:
            checkpoint = load(next(HERE.parent.glob('E-0450-*/checkpoint.py')))
            with (checkpoint.PRIVATE / 'watch.lock').open('a') as lock:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                print(json.dumps(publish(args, checkpoint)))
        else:
            print(json.dumps(publish(args, None)))
    except (KeyError, OSError, RuntimeError, TypeError, ValueError) as error:
        parser.exit(1, f'Stopped: {error}\n')
