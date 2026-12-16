#!/usr/bin/env python3
"""Reconcile the one receipt-bound D-1272 sheet recovered from Codex's cache."""

import argparse
from datetime import datetime, timezone
import fcntl
from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
RUN = (HERE / 'raw/recovery-v1').resolve(strict=True)
RUNTIME = RUN / 'runtime'
KEY = 'merc/wolfkin-man/draconic-5'
WORK = RUN / 'work' / KEY
SESSION = '01a27e8a-4ca6-7940-8038-68cafae332c1'
CACHE_HOME = Path('/home/irvan/.codex')
CACHE = CACHE_HOME / 'generated_images' / SESSION / 'exec-d59232ba-b02e-4e04-b31e-80ca89e22b10.png'
CACHE_SHA = 'cd14364b6bdb3275d993ae498251a2e54d0704b875f9bb58acfa27dbb48bbb13'
CAPTURE_SHA = '645efc0862d042c68ceab42a9060fdd4b43ff05109a2de581491cbaccdad90e6'
ARCHIVE = RUN / 'cache-reconciliations' / SESSION
OUTCOME = 'sheet-outcome.json'
HOLD = 'result.json'
ORIGINAL = {
    HOLD: '0a7579468bdcea21d321249f1fe4588ee43860089cfdb1a9478db4e4f6b6962d',
    'sheet-request.json': 'c3d60f656cf332ef94c21050d867af947a32ab7daaac37e1b9193717f5007ba4',
    OUTCOME: '6d84767c89496c96bf4b4085ab2785fec062027397ec9b1ab618e9d12db73b89',
    'recovery.json': '57cb66f8e3cb81ce1feb000d8a84d81d84df68a8b5aa218b2981e447cd7f98f1',
}
EVIDENCE = {'draw.lock', 'draw.log', 'prepared.json', *ORIGINAL}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_bytes())


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n')


def bound_runtime(capture, experiment, filename):
    pinned = capture['handoff']['source_sha256']
    matches = [
        name for name in pinned
        if name.startswith(f'experiments/E-{experiment}-') and name.split('/', 2)[-1] == filename
    ]
    require(len(matches) == 1, f'Expected one frozen runtime copy of {filename}')
    path = RUNTIME / matches[0]
    require(path.resolve(strict=True) == path and digest(path) == pinned[matches[0]],
            f'Frozen runtime digest mismatch for {filename}')
    return path


def digest(path):
    from hashlib import sha256

    require(path.is_file() and not path.is_symlink(), f'Expected a regular file at {path}')
    return sha256(path.read_bytes()).hexdigest()


def observed_cache(request, outcome, receipt):
    require(CACHE.resolve(strict=True) == CACHE and list(CACHE.parent.iterdir()) == [CACHE],
            'Expected the only file in the original session directory')
    alternate_home = Path(os.environ.get('CODEX_HOME') or CACHE_HOME).resolve()
    if alternate_home != CACHE_HOME:
        alternate_session = alternate_home / 'generated_images' / SESSION
        require(not receipt.exists(alternate_session), 'A second Codex cache contains this session')
    stats = CACHE.stat()
    require(receipt.epoch(request['at']) <= stats.st_mtime <= receipt.epoch(outcome['at']),
            'Cached file was written outside the original request interval')
    require(digest(CACHE) == CACHE_SHA, 'Cached PNG digest differs from the observed PNG')
    return {'path': str(CACHE), 'sha256': CACHE_SHA, 'mtime_ns': stats.st_mtime_ns}


def original_evidence(directory, capture, receipt):
    require(directory.resolve(strict=True) == directory, 'Original evidence directory is linked')
    require(receipt.hashes(directory, ORIGINAL) == ORIGINAL, 'Original hold or request evidence changed')
    binding = read(directory / 'recovery.json')
    matches = [job for job in capture['jobs'] if job['key'] == KEY]
    require(len(matches) == 1, 'Expected a unique captured job')
    job = matches[0]
    require(binding['mode'] == 'replacement' and binding['draw_roles'] == ['sheet']
            and all(binding[field] == job[field] for field in ('key', 'source', 'stage', 'sha256')),
            'The held directory differs from the captured job')
    source = Path(job['source'])
    require(digest(source / HOLD) == job['sha256'], 'First-pass hold receipt changed')
    inputs = receipt.prepared(directory, KEY)
    require(inputs == binding['prepared_sha256'] == binding['draw_inputs'] == receipt.prepared(source, KEY),
            'Prepared sheet inputs differ from the captured job')
    require(receipt.completed(directory, 'splash', inputs) == binding['original_native']['splash']
            == receipt.completed(source, 'splash', inputs)
            and receipt.completed(source, 'sheet', inputs) == binding['original_native']['sheet'] != CACHE_SHA,
            'The approved splash or first-pass sheet differs from its binding')
    request, outcome = receipt.outcome(directory, 'sheet', inputs)
    require(read(directory / HOLD) == {
        'look': KEY, 'stage': 'ambiguous source hold', 'original_result_sha256': job['sha256'],
        'role': 'sheet', 'returncode': 76,
    } and outcome['returncode'] == 76 and set(outcome['sha256']) == {
        'sheet-worker.log', 'sheet-worker.txt', 'sheet.attempt',
    }, 'Expected the original undelivered return-code 76 outcome')

    expected = (EVIDENCE | set(receipt.PREPARED) | set(receipt.saved(directory, 'splash'))
                | set(outcome['sha256']) | {'splash-request.json', 'splash-outcome.json'})
    require({path.name for path in directory.iterdir()} == expected,
            'Unexpected work files, additional source outputs or review evidence')
    hashes = receipt.hashes(directory, sorted(expected))
    log = (directory / 'sheet-worker.log').read_text()
    require(receipt.SESSION.findall(log) == [SESSION] and f'\nworkdir: {WORK}\n' in log
            and f'\nmodel: {request["model"]}\n' in log and str(WORK / 'sheet-prompt.txt') in log
            and 'Set transparent_background false.' in log and 'ERROR: You’ve hit your usage limit.' in log
            and (directory / 'sheet-prompt.txt').read_text().strip() in log
            and not receipt.GENERATED.search(log) and (directory / 'sheet-worker.txt').stat().st_size == 0,
            'The undelivered session log no longer binds the original request and prompt')
    attempted = receipt.epoch((directory / 'sheet.attempt').read_text())
    require(receipt.epoch(request['at']) - 1 <= attempted <= receipt.epoch(outcome['at']),
            'Original invocation timestamp differs from the request')
    return hashes, inputs, observed_cache(request, outcome, receipt)


def validate_stage(scratch, original, capture, receipt, renderer):
    hashes, inputs, cached = original_evidence(original, capture, receipt)
    staged = scratch / 'validated'
    shutil.copytree(original, staged)
    require(receipt.hashes(staged, hashes) == hashes, 'Staging changed the original work files')
    shutil.copy2(CACHE, staged / 'sheet.candidate.png')
    require(digest(staged / 'sheet.candidate.png') == CACHE_SHA, 'Staging changed the cached PNG')

    # Give the frozen worker only a local candidate and an executable that always fails.
    command = ['/bin/bash', str(renderer), str(staged), 'sheet']
    process = subprocess.run(command, env={
        'PATH': '/usr/local/bin:/usr/bin:/bin', 'CODEX_BIN': '/bin/false',
        'PYTHONDONTWRITEBYTECODE': '1', 'OPENBLAS_NUM_THREADS': '1', 'OMP_NUM_THREADS': '1',
    }, capture_output=True, text=True, check=False, timeout=60)
    require(process.returncode == 0, f'Frozen PNG validation failed ({process.returncode}): {process.stderr}')
    require(digest(staged / 'sheet.png') == CACHE_SHA
            and not receipt.exists(staged / 'sheet.candidate.png')
            and receipt.hashes(staged, hashes) == hashes, 'Local validation changed the source or original attempt')

    outcome = {
        'at': datetime.now(timezone.utc).isoformat(),
        'returncode': process.returncode,
        'sha256': receipt.hashes(staged, receipt.saved(staged, 'sheet')),
        'reconciliation': {
            'capture_sha256': CAPTURE_SHA,
            'session_id': SESSION,
            'cache': cached,
            'original_request_sha256': hashes['sheet-request.json'],
            'original_outcome_sha256': hashes[OUTCOME],
            'original_result_sha256': hashes[HOLD],
            'original_returncode': 76,
            'renderer_sha256': digest(renderer),
            'validator': {'stdout': process.stdout, 'stderr': process.stderr, 'codex_bin': '/bin/false'},
        },
    }
    write(staged / OUTCOME, outcome)
    require(receipt.completed(staged, 'sheet', inputs) == CACHE_SHA, 'E-0499 rejected the reconciled receipt')
    return staged, hashes, inputs


def deploy(scratch, staged, original, hashes, inputs, capture, receipt):
    if original == WORK:
        proof = scratch / 'evidence'
        shutil.copytree(WORK, proof / 'original')
        require(receipt.hashes(proof / 'original', hashes) == hashes, 'Archive copy changed original evidence')
        shutil.copy2(staged / 'sheet.png', proof / 'cached-sheet.png')
        shutil.copy2(staged / OUTCOME, proof / 'validated-outcome.json')
        shutil.copy2(RUN / 'capture-seal.json', proof / 'capture-seal.json')
        require(digest(proof / 'cached-sheet.png') == CACHE_SHA, 'Archive copy changed cached source')
        ARCHIVE.parent.mkdir(exist_ok=True)
        require(not receipt.exists(ARCHIVE), 'The cache reconciliation archive already exists')
        proof.rename(ARCHIVE)
    else:
        require(digest(ARCHIVE / 'cached-sheet.png') == CACHE_SHA, 'Archived PNG differs from the cached source')

    preserved = read(ARCHIVE / 'validated-outcome.json')
    current = read(staged / OUTCOME)
    require({**preserved, 'at': current['at']} == current, 'Archived validation differs from the fresh offline check')
    write(staged / OUTCOME, preserved)

    # The controller skips the job while its hold marker exists, including after an interrupted deployment.
    require(original_evidence(ARCHIVE / 'original', capture, receipt)[0] == hashes, 'Archive evidence changed')
    actual = {path.name for path in WORK.iterdir()}
    require(actual in (set(hashes), set(hashes) | {'sheet.png'}), 'Work gained unexpected evidence')
    unchanged = {name: value for name, value in hashes.items() if name != OUTCOME}
    require(receipt.hashes(WORK, unchanged) == unchanged, 'Work evidence changed before deployment')
    outcome_sha = digest(WORK / OUTCOME)
    require(outcome_sha in {hashes[OUTCOME], digest(staged / OUTCOME)}, 'Unexpected live outcome')
    require(outcome_sha == hashes[OUTCOME] or 'sheet.png' in actual, 'Reconciled outcome lacks the installed source')
    if 'sheet.png' not in actual:
        os.link(staged / 'sheet.png', WORK / 'sheet.png')
    require(digest(WORK / 'sheet.png') == CACHE_SHA, 'Installed source differs from the validated source')
    os.replace(staged / OUTCOME, WORK / OUTCOME)
    require(receipt.completed(WORK, 'sheet', inputs) == CACHE_SHA and digest(WORK / HOLD) == hashes[HOLD],
            'Live receipt or hold marker failed final validation')
    (WORK / HOLD).unlink()
    print(f'Ready for the recovery worker. Original evidence preserved at {ARCHIVE}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--execute', action='store_true', help='Install the offline-validated sheet and clear its hold')
    args = parser.parse_args()

    require(WORK.resolve(strict=True) == WORK, 'Expected an unlinked recovery work directory')
    capture_path = RUN / 'capture.json'
    require(digest(capture_path) == CAPTURE_SHA
            and read(RUN / 'capture-seal.json') == {'sha256': CAPTURE_SHA}, 'Sealed recovery capture changed')
    capture = read(capture_path)
    renderer = bound_runtime(capture, '0450', 'draw-pair.sh')
    receipts_path = bound_runtime(capture, '0499', 'merc_receipts.py')
    sys.dont_write_bytecode = True
    module = spec_from_file_location('frozen_merc_receipts', receipts_path)
    receipt = module_from_spec(module)
    module.loader.exec_module(receipt)

    with (WORK / 'draw.lock').open('rb') as lock:
        if args.execute:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        original = ARCHIVE / 'original' if receipt.exists(ARCHIVE) else WORK
        with TemporaryDirectory(prefix='cached-sheet-', dir=RUN if args.execute else None) as temp:
            scratch = Path(temp).resolve(strict=True)
            staged, hashes, inputs = validate_stage(scratch, original, capture, receipt, renderer)
            print(f'Sheet {CACHE_SHA} passed frozen local PNG and E-0499 receipt checks for {KEY}.')
            if args.execute:
                deploy(scratch, staged, original, hashes, inputs, capture, receipt)
            else:
                print('Dry run complete. Live work and archive unchanged.')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
        raise SystemExit(str(error))
