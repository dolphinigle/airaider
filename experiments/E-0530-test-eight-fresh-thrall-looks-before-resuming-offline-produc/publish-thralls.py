#!/usr/bin/env python3
"""Install only passing, archived deliveries from the bound E-0530 capture."""

import argparse
import fcntl
from functools import partial
from hashlib import sha256
from importlib import util
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile

import audit_thralls


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
INSTALLER = HERE / 'install_thralls.py'
CHECKPOINT = next((REPO / 'experiments').glob('E-0450-*/checkpoint.py'))
LOCK = Path.home() / '.local/state/airaider/e0530-thrall-publisher.lock'
UNIT = re.compile(r'airaider-e0508-thrall-(?:pilot|production)-v[0-9]+\.service')
LOOK = re.compile(r'thrall/[a-z0-9-]+/[a-z0-9-]+')
COMMIT = re.compile(r'[0-9a-f]{40}')
BATCH = 12


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read(path):
    if path.is_symlink():
        raise ValueError('Unexpected symlink in the thrall publication receipts')
    try:
        return json.loads(path.read_text())
    except FileNotFoundError:
        return None


def binding(config):
    capture = Path(config['capture']).resolve(strict=True)
    expected = config['capture_sha256']
    frozen = capture.read_bytes()
    if sha256(frozen).hexdigest() != expected:
        raise ValueError('The thrall capture digest changed')
    plan = json.loads(frozen)
    work, runtime = (capture.parent / name for name in ('work', 'runtime'))
    if (plan['kind'] != 'thrall' or type(plan['pilot']) is not bool or not UNIT.fullmatch(plan['unit'])
            or plan['pilot'] != ('-pilot-' in plan['unit']) or Path(plan['work']) != work
            or Path(plan['runtime']) != runtime or Path(config['installation']) != work / 'installation.json'
            or not plan['keys'] or len(set(plan['keys'])) != len(plan['keys'])
            or any(not LOOK.fullmatch(key) for key in plan['keys'])):
        raise ValueError('The publisher configuration differs from the frozen thrall cohort')
    return capture.parent, work, runtime, plan


def code_check(config, plan, runtime):
    if digest(INSTALLER) != config['installer_sha256']:
        raise ValueError('The authorized thrall installation procedure changed')
    name = str(CHECKPOINT.relative_to(REPO))
    if plan['code_sha256'].get(name) != digest(CHECKPOINT):
        raise ValueError('The captured E-0450 checkpoint changed')
    review = 'v6/tools/thrall-looks/thrall_review.py'
    if plan['source_sha256'].get(review) != digest(runtime / review):
        raise ValueError('The frozen thrall delivery verifier changed')


def valid_receipt(receipt, keyset):
    keys = receipt['verified']
    if (not isinstance(keys, list) or len(set(keys)) != len(keys) or not set(keys) <= keyset
            or not all(COMMIT.fullmatch(receipt[f'{name}_commit']) for name in ('media', 'registry'))):
        raise ValueError('Invalid thrall installation receipt')
    return set(keys)


def queued(run, work, plan, capture_sha):
    keys = {key.removeprefix('thrall/') for key in plan['keys']}
    receipt = read(work / 'installation.json')
    if receipt is not None and receipt.get('capture_sha256') != capture_sha:
        raise ValueError('The prior installation receipt belongs to a different capture')
    installed = valid_receipt(receipt, keys) if receipt is not None else set()
    final = read(run / 'finished.json')
    if final is None and plan['pilot']:
        return set(), installed, 'waiting for the bounded pilot final receipt', None, {}
    index = read(work / 'verified-index.json') or {}
    if final is not None:
        results = final['results']
        verified = {key.removeprefix('thrall/') for key, result in results.items() if result['stage'] == 'verified'}
        if (final['capture_sha256'] != capture_sha or final['state'] != 'complete'
                or set(results) != set(plan['keys']) or final['cohort'] != len(keys)
                or final['finished'] != len(keys) or final['passed'] != final['published']
                or final['passed'] != len(verified) or set(index) != verified or not installed <= verified):
            raise ValueError('The runner final receipt does not prove this archived cohort')
    audit_sha, excluded = audit_thralls.inspect(work, capture_sha, plan['keys'], index)
    if plan['pilot'] and audit_sha is None:
        return set(), installed, 'waiting for the human-confirmed pilot export audit', None, {}
    if installed & excluded.keys():
        raise ValueError('A confirmed export defect affects an already installed look')
    pending = set()
    for key in sorted((keys & index.keys()) - installed - excluded.keys()):
        result = read(work / 'thrall' / key / 'result.json') or {}
        if result.get('look') not in (key, f'thrall/{key}') or result.get('stage') != 'verified':
            raise ValueError(f'{key}: archived delivery has no matching passing result')
        pending.add(key)
    if not pending:
        return set(), installed, 'all eligible archived looks are installed', audit_sha, excluded
    if final is None and len(pending) < BATCH:
        return set(), installed, 'waiting for twelve archived passes or the runner final receipt', audit_sha, excluded
    return set(sorted(pending)[:BATCH]), installed, 'ready to install', audit_sha, excluded


def production_state(plan, expected):
    result = subprocess.check_output(['systemctl', '--user', 'show', plan['unit'], '-p', 'ActiveState',
                                      '-p', 'MainPID', '-p', 'ControlPID', '-p', 'ExecStart'],
                                     text=True, timeout=8)
    state = dict(line.split('=', 1) for line in result.splitlines())
    if expected not in state.get('ExecStart', '').split():
        raise ValueError('The loaded thrall service does not match the captured runner')
    return state


def write_receipt(path, data):
    with NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as stream:
        staged = Path(stream.name)
        try:
            json.dump(data, stream, indent=2)
            stream.write('\n')
            stream.flush()
            os.fsync(stream.fileno())
        except BaseException:
            staged.unlink(missing_ok=True)
            raise
    try:
        staged.replace(path)
    finally:
        staged.unlink(missing_ok=True)


def load(path, name):
    spec = util.spec_from_file_location(name, path)
    module = util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def install(work, runtime, plan, pending):
    os.environ['PATH'] = plan['service_environment']['PATH']
    checkpoint = load(CHECKPOINT, 'e0530_checkpoint')
    # Cold repository scans on the shared drive can exceed five minutes.
    checkpoint.run = partial(checkpoint.run, timeout=1200)
    publisher = load(INSTALLER, 'e0530_install_thralls')
    # The installer takes E-0450's same watch.lock as the runner's media writer.
    return publisher.publish(work, sorted(pending), checkpoint, runtime=runtime)


def run(config, *, preview=False):
    directory, work, runtime, plan = binding(config)
    expected = config['capture_sha256']
    LOCK.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with LOCK.open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return {'action': 'publisher busy'}
        if os.path.lexists(directory / 'stop'):
            return {'action': 'operator stop'}
        pending, installed, state, audit_sha, excluded = queued(directory, work, plan, expected)
        if not pending:
            return {'action': state, 'installed': len(installed), 'excluded': sorted(excluded)}
        service = production_state(plan, expected)
        if plan['pilot'] and (service['ActiveState'] != 'inactive' or service['MainPID'] != '0'
                              or service['ControlPID'] != '0'):
            return {'action': 'waiting for the bounded pilot media writer to drain'}
        code_check(config, plan, runtime)
        manifest = work / audit_thralls.MANIFEST
        audited = sha256(audit_thralls.read_plain(manifest)).hexdigest() if os.path.lexists(manifest) else None
        if audit_sha != audited or os.path.lexists(directory / 'stop'):
            return {'action': 'waiting for a stable export audit and running authorization'}
        if preview:
            return {'action': 'preview', 'selected': sorted(pending), 'installed': len(installed),
                    'excluded': sorted(excluded)}
        result = install(work, runtime, plan, pending)
        if valid_receipt(result, pending) != pending:
            raise ValueError('The installer did not report every selected thrall look')
        receipt = {**result, 'capture_sha256': expected, 'verified': sorted(installed | pending),
                   'audit_sha256': audit_sha, 'excluded': sorted(excluded)}
        write_receipt(work / 'installation.json', receipt)
        return {'action': 'installed', 'batch': sorted(pending), **receipt}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--preview', action='store_true', help='Check receipts without fetching or publishing')
    args = parser.parse_args()
    print(json.dumps(run(read(args.config), preview=args.preview), separators=(',', ':')))


if __name__ == '__main__':
    main()
