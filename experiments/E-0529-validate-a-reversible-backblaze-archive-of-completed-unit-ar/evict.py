"""Reclaim the archived E-0508 originals from the 958 originally published merc sets."""

import argparse
from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools/art-archive'))
import archive
import b2
from transfer import BUCKET, ENDPOINT, EXPECTED_BYTES, EXPECTED_FILES

PLAN_SHA = 'ccfbb3e97236fda0186f3cf8535a3ad255b8e2cee4bb26c0ad10191637bdb61b'
PUBLICATION_SHA = '4958845175897fece49725163272879eceffc7ecc5faa9775f36b8c5f3fc2d92'
MANIFEST_SHA = 'e52cf34a0c9b684bd64b02c6e2fe3bacd3afa07e5a2eddd86e6a1bfd6ef702dc'
COHORT = 'E-0508-improve-first-attempt-unit-art-layout-measurement-and-export'
PUBLISHED = 958
SAMPLE_LOOK = 'merc/catkin-man/animal-companion-6'
UNITS = ('airaider-e0529-b2-merc.service', 'airaider-e0508-merc-continuation-v10.service')


def report(event, **fields):
    print(json.dumps({'at': datetime.now(timezone.utc).isoformat(), 'event': event, **fields}), flush=True)


def pinned_json(name, checksum, parent):
    with archive.regular(name, parent) as source:
        data = source.read()
    if sha256(data).hexdigest() != checksum:
        raise ValueError(f'{name} does not match its pinned SHA-256')
    return json.loads(data, object_pairs_hook=archive.unique_object)


@contextmanager
def directory(path, parts=()):
    if not path.is_absolute():
        raise ValueError('The archive batch and work root must be absolute')
    with archive.directory('/', (*path.parts[1:], *parts)) as fd:
        yield fd


@contextmanager
def locked(name, parent):
    with archive.regular(name, parent) as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError(f'An archive writer holds {name}') from None
        yield


def check_idle(root):
    status = root.parent.parent / 'fresh-production-v10'
    with directory(status) as parent:
        if archive.read_json('status.json', parent).get('state') != 'complete':
            raise ValueError('The original merc controller has no completion status')
    for unit in UNITS:
        response = subprocess.check_output(
            ['systemctl', '--user', 'show', unit, '-pLoadState', '-pActiveState', '-pMainPID', '-pControlPID'],
            text=True, timeout=15,
        )
        state = dict(line.split('=', 1) for line in response.splitlines())
        if (state.get('LoadState') != 'loaded' or state.get('ActiveState') != 'inactive'
                or state.get('MainPID') != '0' or state.get('ControlPID') != '0'):
            raise ValueError(f'{unit} is not confirmed inactive')


def local_inventory(batch, root, work):
    local = pinned_json('all.json', PLAN_SHA, batch)
    if local.get('root') != str(root):
        raise ValueError('The local plan does not name the exact merc work directory')
    portable = archive.manifest(local)
    entries = portable['files']
    if (len(entries) != EXPECTED_FILES or sum(item['size'] for item in entries) != EXPECTED_BYTES
            or any(len(archive.media_path(item['path'])) != 4 or not item['path'].startswith('merc/')
                   for item in entries)
            or sha256(archive.encoded(portable)).hexdigest() != MANIFEST_SHA):
        raise ValueError('The local plan differs from the frozen archive inventory')
    checksums = {item['sha256'] for item in entries}
    completed = {'digest': MANIFEST_SHA, 'files': len(entries), 'objects': len(checksums)}
    if archive.read_json('completed.json', batch) != completed:
        raise ValueError('The completion receipt does not match the frozen archive')

    receipt = pinned_json('publication.json', PUBLICATION_SHA, work)
    looks = receipt['merc']['verified']
    expected = {f'merc/{key}/{role}.png' for key in looks for role in archive.ROLES}
    candidates = [item for item in entries if item['path'] in expected]
    if len(looks) != PUBLISHED or len(expected) != PUBLISHED * 2 or len(candidates) != len(expected):
        raise ValueError('The pinned publication must match two archived originals per look')
    return portable, checksums, candidates


def check_remote(store, portable, checksums):
    if any(store.config.get(key) != value for key, value in (('bucket', BUCKET), ('endpoint', ENDPOINT))):
        raise ValueError('The B2 configuration does not match the upload destination')
    store.verify_private()
    if MANIFEST_SHA not in archive.list_archives(store):
        raise ValueError('B2 did not list the completed manifest')
    if archive.load_restore_manifest(store, MANIFEST_SHA) != portable:
        raise ValueError('The completed B2 manifest differs from the frozen plan')
    missing = {archive.OBJECTS + value for value in checksums} - set(store.keys(archive.OBJECTS))
    if missing:
        raise ValueError(f'B2 did not list {len(missing)} objects referenced by the completed manifest')
    sample = [item for item in portable['files'] if item['path'].rsplit('/', 1)[0] == SAMPLE_LOOK]
    if len(sample) != 2 or len({item['sha256'] for item in sample}) != 2:
        raise ValueError('The independent restore must contain two distinct originals')
    with TemporaryDirectory(prefix='e0529-eviction-restore-') as temp:
        target = Path(temp) / 'restore'
        if archive.restore(store, MANIFEST_SHA, target, look=SAMPLE_LOOK) != {'files': 2, 'objects': 2}:
            raise ValueError('The independent restore did not recover both originals')
        for item in sample:
            archive.verify_image(target / item['path'], item)
    evidence = {'manifest_sha256': MANIFEST_SHA, 'plan_sha256': PLAN_SHA, 'publication_sha256': PUBLICATION_SHA,
                'bucket': BUCKET, 'endpoint': ENDPOINT, 'manifest_files': len(portable['files']),
                'listed_objects': len(checksums), 'restored': sample}
    report('verified B2 archive and independent restore', **evidence)
    return evidence


def fingerprint(info):
    return (info.st_dev, info.st_ino, info.st_mode, info.st_nlink, info.st_size, info.st_mtime_ns, info.st_ctime_ns)


def source_receipts(parent, look, name, checksum):
    result = archive.read_json('result.json', parent)
    if result.get('look') != '/'.join(look) or result.get('stage') != 'verified':
        raise ValueError(f'Original published result changed for {"/".join(look)}')
    if archive.admitted_sha(parent, name.removesuffix('.png')) != checksum:
        raise ValueError(f'Original role receipt changed for {"/".join((*look, name))}')


def inspect(root, entry, device):
    *look, name = archive.media_path(entry['path'])
    with directory(root, look) as parent:
        source_receipts(parent, look, name, entry['sha256'])
        try:
            info = os.stat(name, dir_fd=parent, follow_symlinks=False)
        except FileNotFoundError:
            return 'absent', None
        if not stat.S_ISREG(info.st_mode) or info.st_dev != device:
            raise ValueError(f'Expected a regular PNG on the work filesystem for {entry["path"]}')
        if info.st_nlink != 1:
            return 'linked', None
        with archive.regular(name, parent) as image:
            if (fingerprint(os.fstat(image.fileno())) != fingerprint(info)
                    or archive.png_hash(image) != (entry['sha256'], entry['size'])
                    or fingerprint(os.fstat(image.fileno())) != fingerprint(info)):
                raise ValueError(f'Original PNG changed for {entry["path"]}')
        return 'eligible', info


def remove(root, entry, expected):
    *look, name = archive.media_path(entry['path'])
    with directory(root, look) as parent:
        source_receipts(parent, look, name, entry['sha256'])
        observed = os.stat(name, dir_fd=parent, follow_symlinks=False)
        if fingerprint(observed) != fingerprint(expected):
            raise ValueError(f'Original PNG changed after preflight for {entry["path"]}')
        os.unlink(name, dir_fd=parent)


def available(work):
    space = os.fstatvfs(work)
    return space.f_bavail * space.f_frsize


def evict(batch_path, root, *, execute=False, store_factory=b2.Store, idle=check_idle):
    with ExitStack() as stack:
        batch = stack.enter_context(directory(batch_path))
        # Completion is create-only. Check it before taking locks or contacting B2.
        with archive.regular('completed.json', batch):
            pass
        progress = stack.enter_context(directory(batch_path, ('progress',)))
        stack.enter_context(locked('transfer.lock', batch))
        stack.enter_context(locked('upload.lock', progress))
        if os.path.lexists(batch_path / 'eviction.json'):
            raise ValueError('A completed eviction receipt already exists')
        idle(root)
        work = stack.enter_context(directory(root))
        portable, checksums, candidates = local_inventory(batch, root, work)
        evidence = check_remote(store_factory(), portable, checksums)

        device = os.fstat(work).st_dev
        eligible = []
        skipped = {'linked': 0, 'absent': 0}
        for index, entry in enumerate(candidates, 1):
            status, info = inspect(root, entry, device)
            if status == 'eligible':
                eligible.append((entry, info))
            else:
                skipped[status] += 1
            if index == len(candidates) or index % 50 == 0:
                report('checked local originals', checked=index, total=len(candidates))
        evidence.update(published_files=len(candidates), held_files=len(portable['files']) - len(candidates),
                        eligible_files=len(eligible), skipped=skipped,
                        eligible_logical_bytes=sum(info.st_size for _, info in eligible),
                        eligible_allocated_bytes=sum(info.st_blocks * 512 for _, info in eligible))
        if not execute:
            report('dry run complete', **evidence)
            return evidence

        idle(root)
        before = available(work)
        evidence.update(removed_files=0, removed_logical_bytes=0, removed_allocated_bytes=0)
        try:
            for entry, info in eligible:
                remove(root, entry, info)
                evidence['removed_files'] += 1
                evidence['removed_logical_bytes'] += info.st_size
                evidence['removed_allocated_bytes'] += info.st_blocks * 512
                if evidence['removed_files'] % 50 == 0:
                    report('removed local originals', removed=evidence['removed_files'], total=len(eligible),
                           allocated_bytes=evidence['removed_allocated_bytes'])
        finally:
            after = available(work)
            evidence.update(available_bytes_before=before, available_bytes_after=after,
                            available_bytes_change=after - before)
            report('local removal totals', **evidence)
        archive.dump_new(batch_path / 'eviction.json', evidence)
        os.fsync(batch)
        return evidence


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--execute', action='store_true',
                        help='Remove eligible PNGs after all checks. Use when no manual replay needs the files.')
    args = parser.parse_args()
    data = Path.home().resolve() / 'airaider-data'
    batch = data / 'art-archive/e0508-merc'
    root = data / 'experiments' / COHORT / 'raw/fresh-production-v5/work'
    try:
        evict(batch, root, execute=args.execute)
    except (OSError, ValueError, RuntimeError, TypeError, KeyError, subprocess.SubprocessError) as error:
        print(f'Merc eviction stopped. {error}', file=sys.stderr, flush=True)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
