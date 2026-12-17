#!/usr/bin/env python3
"""Continue E-0548 with action and scene revisions for 190 untouched thralls."""

import argparse
from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import re
import subprocess
import sys

sys.dont_write_bytecode = True
LAUNCHER = Path(__file__).resolve()
HERE = LAUNCHER.parent
V2_LAUNCHER = next(HERE.parent.glob('E-0552-*/thrall-locations-v2.py'))
SPEC = spec_from_file_location('recovery_locations_v2', V2_LAUNCHER)
LOCATIONS = module_from_spec(SPEC)
SPEC.loader.exec_module(LOCATIONS)
V1 = LOCATIONS.V1
V2 = V1.V2
require = V1.require
BRIDGE = HERE / 'prepare-splashes-v3.mts'
DIRECTION = HERE.parent.parent / 'v6/tools/merc-looks/splash-direction.mjs'
PRIOR_SHA = '701d09492c86a4051fa5e15ce59aaf2f5f7c9f1648eb7cb9ace766dae3b685c1'
TARGETS_SHA = '08163f76d05665b893e99660f2b1f87e486dcd9995fe97f949ee9044c2e48fe0'
POLICY_NAME = 'thrall-splashes-v3'
POLICY_VARIABLE = LOCATIONS.POLICY_VARIABLE
EDITABLE = {'splash', 'splashScene'}


def previous(capture):
    env = (V2.RUN / 'thrall-locations-v2.env').read_text()
    require(env.splitlines() == [f'{POLICY_VARIABLE}={PRIOR_SHA}'], 'The E-0552 policy pin differs')
    policy = json.loads(V1.pinned(V2.RUN / 'thrall-locations-v2.json', PRIOR_SHA))
    require(policy['locations_launcher_sha256'] == V2.C.digest(V2_LAUNCHER),
            'The E-0552 policy depends on a different launcher')
    rows = V1.checked_rows(policy, capture)
    roster = policy['untouched_at_handoff']
    require(roster == sorted(set(roster)) and set(roster) <= rows.keys(),
            'The E-0552 policy has an invalid untouched roster')
    return policy


def targets(prior):
    data = V1.pinned(HERE / 'targets.txt', TARGETS_SHA)
    ids = data.decode().splitlines()
    require(len(ids) == 190 and ids == sorted(set(ids))
            and all(re.fullmatch(r'[a-z0-9-]+/thrall-[a-z0-9-]+', key) for key in ids),
            'Expected exactly 190 sorted, unique, bare thrall IDs')
    keys = [f'thrall/{key}' for key in ids]
    require(set(keys) <= set(prior['untouched_at_handoff']), 'A target is outside the E-0552 roster')
    return keys, V1.sha(data)


def checked_updates(prior, keys, updates):
    require(sorted(updates) == keys, 'Policy does not match the exact target roster')
    for key, after in updates.items():
        before = prior['rows'][key]
        require({k: v for k, v in before.items() if k not in EDITABLE}
                == {k: v for k, v in after.items() if k not in EDITABLE}
                and before['splash'].partition(';')[1:] == after['splash'].partition(';')[1:],
                f'{key}: change outside the splash action or scene')
        require(before['splash'].partition(';')[0] != after['splash'].partition(';')[0],
                f'{key}: missing splash action revision')
    return updates


def invoke(worker, action, rows, direction_sha, directory=None):
    command = [worker.RUNTIME / 'v5/node_modules/.bin/tsx', BRIDGE,
               worker.RUNTIME, DIRECTION, direction_sha, action]
    if directory is not None:
        command.append(directory)
    bare_rows = {key.split('/', 1)[1]: row for key, row in rows.items()}
    return json.loads(worker.pilot.command(*command, capture_output=True, input=json.dumps(bare_rows)).stdout)


def attach_direction(worker, rows, policy, policy_sha):
    original = worker.prepare_full_splash

    def prepare(directory, key):
        if key not in rows:
            return original(directory, key)
        require(not os.path.lexists(V2.RUN / 'work' / key), f'{key}: recovery work already exists')
        V1.pinned(BRIDGE, policy['bridge_sha256'])
        invoke(worker, 'prepare', {key: rows[key]}, policy['direction_sha256'], directory)
        inputs = worker.receipt.hashes(directory, worker.receipt.PREPARED)
        marker = directory / 'prepared.json'
        manifest = worker.read(marker)
        bare = key.split('/', 1)[1]
        require(worker.read(directory / 'spec.json').get('_offlineSplashDelivery') == 'opaque-panel-v1'
                and worker.read(directory / 'concept.json') == {'id': bare, **rows[key]}
                and manifest.get('id') == bare and manifest.get('sha256') == inputs,
                f'{key}: preparation differs from the splash direction policy')
        worker.producer.marker(marker, {**manifest, 'look': key, 'prepared_sha256': inputs,
                                       'thrall_catalog_policy_sha256': policy_sha})
        return worker.receipt.prepared(directory, key)

    worker.prepare_full_splash = prepare


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    for action in ('plan', 'snapshot'):
        command = commands.add_parser(action)
        command.add_argument('--catalog-sha256', required=True)
        command.add_argument('--direction-sha256', required=True)
    commands.add_parser('run').add_argument('--policy-sha256', required=True)
    args = parser.parse_args()
    controls = V2.controls()
    path = V2.RUN / f'{POLICY_NAME}.json'
    with controls.lock(controls.COHORT_LOCK):
        if args.action == 'run' and any((V2.RUN / name).exists() for name in ('stop', 'finished.json')):
            return
        V1.pinned(V2.RUN / 'capture.json', V1.CAPTURE_SHA)
        capture = V2.sealed(V2.checkpoint())
        prior = previous(capture)
        keys, targets_sha = targets(prior)
        bindings = {
            'previous_policy_sha256': PRIOR_SHA,
            'targets_sha256': targets_sha,
            'launcher_sha256': controls.digest(LAUNCHER),
            'bridge_sha256': controls.digest(BRIDGE),
        }
        worker = controls.load('splash_direction_worker_check', V2.V1 / 'worker.py')

        if args.action == 'run':
            policy = json.loads(V1.pinned(path, args.policy_sha256))
            require(all(policy[field] == value for field, value in bindings.items()),
                    'The splash direction policy depends on different inputs')
            V1.pinned(DIRECTION, policy['direction_sha256'])
            updates = checked_updates(prior, keys, policy['rows'])
            eligible = V1.untouched(worker, capture, updates, validate_history=False)
            fallback = {key: prior['rows'][key] for key in prior['untouched_at_handoff'] if key not in updates}
            previous_rows = V1.untouched(worker, capture, fallback, validate_history=False)
            original_attach = V2.attach_worker

            def attach(actual_worker, panel, account):
                original_attach(actual_worker, panel, account)
                V1.attach_catalog(actual_worker, previous_rows, PRIOR_SHA, prior['bridge_sha256'])
                attach_direction(actual_worker, eligible, policy, args.policy_sha256)

            V2.attach_worker = attach
            V2.run(capture)
            return

        V2.confirmed_prior_stop()
        actual = controls.show(V2.UNIT)
        require((V2.RUN / 'stop').is_file() and actual['ActiveState'] == 'inactive'
                and actual['MainPID'] == actual['ControlPID'] == '0'
                and actual['TasksCurrent'] in ('', '0', '[not set]'), 'The E-0548 service has not drained')
        catalog = json.loads(V1.pinned(V2.C.REPO / V1.CATALOG, args.catalog_sha256))
        V1.pinned(DIRECTION, args.direction_sha256)
        updates = checked_updates(prior, keys, {key: catalog[key.split('/', 1)[1]] for key in keys})
        eligible = V1.untouched(worker, capture, updates)
        require(eligible == updates, 'Some splash direction targets already have work')
        report = invoke(worker, 'check', eligible, args.direction_sha256)
        policy = {**bindings, 'catalog_sha256': args.catalog_sha256,
                  'direction_sha256': args.direction_sha256, 'rows': updates}
        data = (json.dumps(policy, indent=2) + '\n').encode()
        policy_sha = V1.sha(data)
        if args.action == 'snapshot':
            LOCATIONS.write_once(path, data)
            LOCATIONS.write_once(V2.RUN / f'{POLICY_NAME}.env', f'{POLICY_VARIABLE}={policy_sha}\n'.encode())
        print(json.dumps({**report, 'prior_policy_sha256': PRIOR_SHA, 'policy_sha256': policy_sha,
                          'targets': len(eligible)}, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr, file=sys.stderr)
        raise SystemExit(str(error))
