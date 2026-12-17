#!/usr/bin/env python3
"""Pin and run a locations-only overlay on the stopped E-0548 catalog policy."""

import argparse
from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import NamedTemporaryFile

sys.dont_write_bytecode = True
LAUNCHER = Path(__file__).resolve()
HERE = LAUNCHER.parent
V1_PATH = next(HERE.parent.glob('E-0548-*/resume-catalog-v1.py'))
MODULE = spec_from_file_location('recovery_catalog_v1', V1_PATH)
V1 = module_from_spec(MODULE)
MODULE.loader.exec_module(V1)
V2 = V1.V2
require = V1.require
POLICY_VARIABLE = 'E0548_THRALL_POLICY_SHA256'
COMBAT = {'Melee', 'Ranged', 'Magic', 'Spirit'}
SPLASH_FIELDS = {'concept', 'splash', 'splashScene', 'vignette'}


def previous_policy():
    env = (V2.RUN / 'thrall-catalog-v1.env').read_text()
    match = re.fullmatch(rf'{POLICY_VARIABLE}=([a-f0-9]{{64}})\n?', env)
    require(match is not None, 'Expected the original single-digest policy environment file')
    digest = match[1]
    return json.loads(V1.pinned(V2.RUN / 'thrall-catalog-v1.json', digest)), digest


def location_changes(prior, catalog):
    rows = prior['rows']
    targets = {key for key, row in rows.items() if row['skill'] in COMBAT}
    require(len(targets) == 49, 'Expected 49 combat targets in the previous policy')
    changed = {}
    for key, before in rows.items():
        after = catalog[key.split('/', 1)[1]]
        if after == before:
            continue
        require(key in targets, f'{key}: changed outside the combat targets')
        editable_fields = SPLASH_FIELDS | {'spec'}
        require({field: value for field, value in before.items() if field not in editable_fields}
                == {field: value for field, value in after.items() if field not in editable_fields}
                and {field: value for field, value in before['spec'].items() if field != 'personality'}
                == {field: value for field, value in after['spec'].items() if field != 'personality'},
                f'{key}: edit outside the approved splash fields')
        changed[key] = after
    return targets, changed


def assemble(prior, prior_sha, catalog, catalog_sha, capture, worker, preserve):
    rows = V1.checked_rows(prior, capture)
    targets, changed = location_changes(prior, catalog)
    require(preserve <= targets, 'Only the 49 combat targets can be explicitly preserved')
    require(all(os.path.lexists(V2.RUN / 'work' / key) for key in preserve),
            'An explicitly preserved row has no existing recovery work')
    wanted = targets - preserve
    require(wanted <= changed.keys(), 'Every unpreserved combat target needs a location edit')
    require(wanted <= set(prior['untouched_at_handoff']),
            'A location target was outside the original untouched roster')
    started = sorted(key for key in wanted if os.path.lexists(V2.RUN / 'work' / key))
    require(not started, f'Combat targets already started: {", ".join(started)}')
    updates = {key: row for key, row in changed.items() if key in wanted}
    eligible = V1.untouched(worker, capture, updates)
    require(eligible == updates, 'The untouched roster changed during preflight')
    return {
        **prior,
        'catalog_sha256': catalog_sha,
        'previous_policy_sha256': prior_sha,
        'locations_launcher_sha256': V2.C.digest(LAUNCHER),
        'location_targets': sorted(wanted),
        'rows': {**rows, **updates},
    }, eligible


def write_once(path, data):
    with NamedTemporaryFile(dir=path.parent, delete=False) as output:
        staged = Path(output.name)
        try:
            output.write(data)
            output.flush()
            os.fsync(output.fileno())
            try:
                os.link(staged, path)
            except FileExistsError:
                require(not path.is_symlink() and path.read_bytes() == data,
                        f'{path.name} already exists with different content')
        finally:
            staged.unlink()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subcommands = parser.add_subparsers(dest='action', required=True)
    for action in ('plan', 'snapshot'):
        command = subcommands.add_parser(action)
        command.add_argument('--catalog-sha256', required=True)
        command.add_argument('--preserve', action='append', default=[], metavar='STARTED_KEY')
    subcommands.add_parser('run').add_argument('--policy-sha256', required=True)
    args = parser.parse_args()
    controls = V2.controls()
    path = V2.RUN / 'thrall-locations-v2.json'
    with controls.lock(controls.COHORT_LOCK):
        if args.action == 'run' and any((V2.RUN / name).exists() for name in ('stop', 'finished.json')):
            return
        require(controls.digest(V2.RUN / 'capture.json') == V1.CAPTURE_SHA,
                'The original E-0548 seal differs')
        capture = V2.sealed(V2.checkpoint())

        if args.action == 'run':
            policy = json.loads(V1.pinned(path, args.policy_sha256))
            require(policy['locations_launcher_sha256'] == controls.digest(LAUNCHER),
                    'The locations policy depends on a different launcher')
            rows = V1.checked_rows(policy, capture)
            keys = policy['untouched_at_handoff']
            require(keys == sorted(set(keys)) and set(keys) <= rows.keys(),
                    'The policy has an invalid untouched roster')
            worker = controls.load('locations_worker_check', V2.V1 / 'worker.py')
            eligible = V1.untouched(worker, capture, {key: rows[key] for key in keys}, validate_history=False)
            original_attach = V2.attach_worker

            def attach(actual_worker, panel, account):
                original_attach(actual_worker, panel, account)
                V1.attach_catalog(actual_worker, eligible, args.policy_sha256, policy['bridge_sha256'])

            V2.attach_worker = attach
            V2.run(capture)
            return

        V2.confirmed_prior_stop()
        actual = controls.show(V2.UNIT)
        require((V2.RUN / 'stop').is_file() and actual['ActiveState'] == 'inactive'
                and actual['MainPID'] == actual['ControlPID'] == '0'
                and actual['TasksCurrent'] in ('', '0', '[not set]'), 'The E-0548 service has not drained')
        prior, prior_sha = previous_policy()
        catalog = json.loads(V1.pinned(V2.C.REPO / V1.CATALOG, args.catalog_sha256))
        worker = controls.load('locations_worker_check', V2.V1 / 'worker.py')
        policy, eligible = assemble(prior, prior_sha, catalog, args.catalog_sha256, capture, worker, set(args.preserve))
        report = V1.invoke(worker, 'check', {key.split('/', 1)[1]: row for key, row in eligible.items()})
        data = (json.dumps(policy, indent=2) + '\n').encode()
        policy_sha = V1.sha(data)
        if args.action == 'snapshot':
            write_once(path, data)
            write_once(V2.RUN / 'thrall-locations-v2.env', f'{POLICY_VARIABLE}={policy_sha}\n'.encode())
        print(json.dumps({**report, 'prior_policy_sha256': prior_sha, 'policy_sha256': policy_sha,
                          'targets': len(eligible), 'preserved': sorted(set(args.preserve))}, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr, file=sys.stderr)
        raise SystemExit(str(error))
