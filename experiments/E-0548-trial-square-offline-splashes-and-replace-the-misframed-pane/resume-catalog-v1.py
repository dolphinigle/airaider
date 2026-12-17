#!/usr/bin/env python3
"""Resume the sealed E-0548 roster with a pinned catalog overlay for fresh full redraws."""

import argparse
from hashlib import sha256
from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import re
import subprocess
import sys

sys.dont_write_bytecode = True

# Import the sealed launcher without invoking its entry point.
HERE = Path(__file__).resolve().parent
SPEC = spec_from_file_location('sealed_e0548', HERE / 'resume-recovery.py')
V2 = module_from_spec(SPEC)
SPEC.loader.exec_module(V2)
sys.path.insert(0, str(V2.V1))
require = V2.require
CAPTURE_SHA = '7f2a90a67713c74b862ab3f9deb9d48af6ad3678d14550f3a477fdb579f29ea4'
CATALOG = Path('v6/tools/thrall-looks/looks.json')
LAUNCHER = Path(__file__).resolve()
BRIDGE = HERE / 'prepare-catalog-v1.mts'
COUNT = 210


def sha(data):
    return sha256(data).hexdigest()


def pinned(path, expected):
    require(isinstance(expected, str) and re.fullmatch('[a-f0-9]{64}', expected),
            f'An approved SHA-256 is required for {path.name}')
    data = path.read_bytes()
    require(sha(data) == expected, f'{path.name} differs from the approved SHA-256')
    return data


def assemble(capture, catalog_sha, targets_path):
    source = json.loads(pinned(V2.C.REPO / CATALOG, catalog_sha))
    frozen = json.loads((V2.RUN / 'runtime' / CATALOG).read_bytes())
    target_bytes = targets_path.read_bytes()
    keys = target_bytes.decode().splitlines()
    require(len(keys) == COUNT and keys == sorted(set(keys)), 'Expected 210 unique sorted recovery targets')
    rows = {}
    for key in keys:
        bare = key.split('/', 1)[1]
        look = source[bare]
        require(look != frozen[bare], f'{key}: target has no catalog change')
        rows[key] = look
    policy = {'capture_sha256': CAPTURE_SHA, 'catalog_sha256': catalog_sha,
              'targets_sha256': sha(target_bytes), 'launcher_sha256': V2.C.digest(LAUNCHER),
              'bridge_sha256': V2.C.digest(BRIDGE), 'rows': rows}
    checked_rows(policy, capture)
    return policy


def checked_rows(policy, capture):
    require(policy['capture_sha256'] == CAPTURE_SHA
            and policy['launcher_sha256'] == V2.C.digest(LAUNCHER)
            and policy['bridge_sha256'] == V2.C.digest(BRIDGE),
            'Catalog policy depends on a different capture, launcher or renderer bridge')
    jobs = {job['key']: job for job in capture['jobs']}
    rows = policy['rows']
    require(len(jobs) == 560 and len(rows) == COUNT, 'Unexpected recovery or catalog roster size')
    for key, row in rows.items():
        job = jobs.get(key)
        require(job and job['stage'] == 'source hold'
                and key.split("/", 2)[:2] == ["thrall", f'{row["race"]}-{row["gender"]}']
                and row['id'] == key.split('/', 1)[1]
                and row['origin'] == 'new' and row['legacyKey'] is None,
                f'{key}: only bound new thrall source holds are eligible')
    return rows


def untouched(worker, capture, rows, *, validate_history=True):
    """Verify source-hold roles without running preparation, cached replay or review."""
    jobs = {job['key']: job for job in capture['jobs']}
    worker.RUNTIME = V2.RUN / 'runtime'
    installed = set((V2.C.read(V2.RUN / 'work/installation.json') or {}).get('verified', []))
    eligible = {}
    for key, row in rows.items():
        work = V2.RUN / 'work' / key
        if os.path.lexists(work):
            continue
        require(key not in installed, f'{key}: already installed but missing work evidence')
        if validate_history:
            check_orphans(work)
            source, _, binding = worker.admit_job(jobs[key], work)
            selected, hold = worker.choose_roles(source, binding, worker.read(source / 'result.json'))
            require(selected == ('splash', 'sheet') and hold is None
                    and binding['original_roles']['splash'] in ('failed', 'missing'),
                    f'{key}: no eligible full redraw or an admitted splash already exists')
        eligible[key] = row
    return eligible


def check_orphans(work):
    for staging in work.parent.glob('.recovery-*'):
        for mode in ('cached', 'fresh'):
            require(not os.path.lexists(staging / mode / work.name),
                    f'{work}: an interrupted setup has preserved staged evidence')


def invoke(worker, action, rows, directory=None):
    command = [worker.RUNTIME / 'v5/node_modules/.bin/tsx', BRIDGE, worker.RUNTIME, action]
    if directory is not None:
        command.append(directory)
    return json.loads(worker.pilot.command(*command, capture_output=True, input=json.dumps(rows)).stdout)


def attach_catalog(worker, rows, policy_sha, bridge_sha):
    original = worker.prepare_full_splash

    def prepare(directory, key):
        if key not in rows:
            return original(directory, key)
        # initialize() calls this only after role selection and the exact cached-replay check.
        work = V2.RUN / 'work' / key
        require(not os.path.lexists(work), f'{key}: recovery work already exists')
        bare = key.split('/', 1)[1]
        pinned(BRIDGE, bridge_sha)
        invoke(worker, 'prepare', {bare: rows[key]}, directory)
        inputs = worker.receipt.hashes(directory, worker.receipt.PREPARED)
        marker = directory / 'prepared.json'
        manifest = worker.read(marker)
        require(worker.read(directory / 'spec.json').get('_offlineSplashDelivery') == 'opaque-panel-v1'
                and worker.read(directory / 'concept.json') == {'id': bare, **rows[key]}
                and manifest.get('id') == bare and manifest.get('sha256') == inputs,
                f'{key}: the new full-scene preparation differs from the catalog policy')
        worker.producer.marker(marker, {**manifest, 'look': key, 'prepared_sha256': inputs,
                                       'thrall_catalog_policy_sha256': policy_sha})
        return worker.receipt.prepared(directory, key)

    worker.prepare_full_splash = prepare


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('plan', 'snapshot', 'check', 'run'))
    parser.add_argument('--catalog-sha256')
    parser.add_argument('--policy-sha256')
    args = parser.parse_args()
    controls = V2.controls()
    path = V2.RUN / 'thrall-catalog-v1.json'
    with controls.lock(controls.COHORT_LOCK):
        if args.action == 'run' and ((V2.RUN / 'stop').exists() or (V2.RUN / 'finished.json').exists()):
            return
        require(controls.digest(V2.RUN / 'capture.json') == CAPTURE_SHA, 'The original E-0548 seal differs')
        capture = V2.sealed(V2.checkpoint())
        if args.action in ('plan', 'snapshot', 'check'):
            V2.confirmed_prior_stop()
            actual = controls.show(V2.UNIT)
            require((V2.RUN / 'stop').is_file() and actual['ActiveState'] == 'inactive'
                    and actual['MainPID'] == actual['ControlPID'] == '0'
                    and actual['TasksCurrent'] in ('', '0', '[not set]'), 'The E-0548 service has not drained')
        if args.action in ('plan', 'snapshot'):
            targets = next(HERE.parent.glob('E-0550-*/targets.txt'))
            policy = assemble(capture, args.catalog_sha256, targets)
        else:
            policy = json.loads(pinned(path, args.policy_sha256))
        rows = checked_rows(policy, capture)
        worker = controls.load('catalog_check_worker', V2.V1 / 'worker.py')
        if args.action in ('plan', 'snapshot'):
            eligible = untouched(worker, capture, rows)
            policy['untouched_at_handoff'] = sorted(eligible)
        else:
            eligible_keys = policy['untouched_at_handoff']
            require(eligible_keys == sorted(set(eligible_keys)) and set(eligible_keys) <= rows.keys(),
                    'The catalog policy has an invalid untouched roster')
            eligible = untouched(worker, capture, {key: rows[key] for key in eligible_keys},
                                 validate_history=False)
        if args.action == 'run':
            original_attach = V2.attach_worker

            def attach(actual_worker, panel, account):
                original_attach(actual_worker, panel, account)
                attach_catalog(actual_worker, eligible, args.policy_sha256, policy['bridge_sha256'])

            V2.attach_worker = attach
            V2.run(capture)
            return
        render = invoke(worker, 'check', {key.split('/', 1)[1]: row for key, row in eligible.items()})
        report = {**render, 'targets': len(rows), 'preserved': len(rows) - len(eligible)}
        if args.action == 'snapshot':
            if os.path.lexists(path):
                require(controls.read(path) == policy, 'A different catalog policy is already snapshotted')
            else:
                controls.write(path, policy)
            report['policy_sha256'] = controls.digest(path)
        print(json.dumps(report, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr, file=sys.stderr)
        raise SystemExit(str(error))
