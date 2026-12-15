"""Run the pinned E-0508 merc transfer and retain its verified remote digest."""

import fcntl
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import time

import archive
import b2


EXPECTED_FILES = 3209
EXPECTED_BYTES = 8_569_838_062
ENDPOINT = 'https://s3.us-east-005.backblazeb2.com'
BUCKET = 'airaider'
WAIT_SECONDS = 2 * 60 * 60


def wait_for_plan(path):
    deadline = time.monotonic() + WAIT_SECONDS
    while not path.exists() and not path.is_symlink():
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise ValueError('Timed out waiting for the E-0508 archive plan.')
        time.sleep(min(10, remaining))


def validate_plan(path, experiments):
    local = archive.read_json(path)
    portable = archive.manifest(local)
    candidates = list(experiments.glob('E-0508-*/raw/fresh-production-v5/work'))
    if len(candidates) != 1 or local.get('root') != str(archive.source_root(candidates[0])):
        raise ValueError('The plan must name the exact E-0508 work root.')
    entries = portable['files']
    if (len(entries) != EXPECTED_FILES or sum(entry['size'] for entry in entries) != EXPECTED_BYTES
            or any(len(archive.media_path(entry['path'])) != 4 or not entry['path'].startswith('merc/')
                   for entry in entries)):
        raise ValueError('The plan differs from the pinned merc inventory.')
    return {
        'digest': hashlib.sha256(archive.encoded(portable)).hexdigest(),
        'files': EXPECTED_FILES,
        'objects': len({entry['sha256'] for entry in entries}),
    }


def transfer(runtime, experiments):
    batch = runtime.parent
    plan = batch / 'all.json'
    completed = batch / 'completed.json'
    with (batch / 'transfer.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        wait_for_plan(plan)
        expected = validate_plan(plan, experiments)
        if completed.exists() or completed.is_symlink():
            if archive.read_json(completed) != expected:
                raise ValueError('The saved completion differs from the pinned plan.')
            print(f"Transfer already completed: {expected['digest']}", flush=True)
            return
        config = b2.Store().config
        if config['bucket'] != BUCKET or config['endpoint'] != ENDPOINT:
            raise ValueError('The configured B2 bucket or endpoint differs from this transfer.')
        result = subprocess.run(
            [sys.executable, '-B', str(runtime / 'archive.py'), 'upload', str(plan),
             '--resume-dir', str(batch / 'progress')],
            cwd=runtime, check=True, text=True, stdout=subprocess.PIPE,
        )
        if json.loads(result.stdout, object_pairs_hook=archive.unique_object) != expected:
            raise RuntimeError('The upload result did not verify the pinned manifest.')
        archive.dump_new(completed, expected)
        print(f"Transfer completed: {expected['digest']}", flush=True)


def main():
    runtime = Path(__file__).resolve().parent
    experiments = Path.home().resolve() / 'airaider-data' / 'experiments'
    try:
        transfer(runtime, experiments)
    except ValueError as error:
        print(f'Transfer refused: {error}', file=sys.stderr)
        return 2
    except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
        print(f'Transfer interrupted: {type(error).__name__}. See the archive log.', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
