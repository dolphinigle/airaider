#!/usr/bin/env python3
"""Keep E-0554's source-bound bridge and worker, update just the untouched illustrations."""
import argparse
import json
import os
import sys
from pathlib import Path
from importlib.util import module_from_spec, spec_from_file_location

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
spec = spec_from_file_location('splash_v3', next(HERE.parent.glob('E-0554-*/thrall-splashes-v3.py')))
V3 = module_from_spec(spec)
spec.loader.exec_module(V3)
V1, V2, require = V3.V1, V3.V2, V3.require
PRIOR = '9167a0473a6efab0acb9d5a033210c54796eacd5e33d1bbcd241649f1e0d9207'
TARGETS = '326956d977b7728eaef682dfed97a485b0a55f1f1592cf817775497a08493ea8'
POLICY = V2.RUN / 'thrall-splashes-v4.json'


def validate(prior, keys, rows):
    require(sorted(rows) == keys, 'Wrong review roster')
    for key, row in rows.items():
        old = prior['rows'][key]
        scene = row['splashScene']
        require(old == {**row, 'splash': old['splash'], 'splashScene': old['splashScene']}
                and row['splash'].partition(';')[1:] == old['splash'].partition(';')[1:]
                and scene.get('location') == old.get('splashScene', {}).get('location')
                and scene.get('plan') and set(scene) <= {'plan', 'location', 'posture'},
                f'{key}: invalid splash revision')


def main():
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest='action', required=True)
    for action in ('plan','snapshot'):
        command = commands.add_parser(action)
        command.add_argument('--catalog-sha256', required=True)
    commands.add_parser('run').add_argument('--policy-sha256', required=True)
    args = parser.parse_args()
    controls = V2.controls()
    with controls.lock(controls.COHORT_LOCK):
        if args.action == 'run' and any((V2.RUN / f).exists() for f in ['stop','finished.json']):
            return
        V1.pinned(V2.RUN / 'capture.json', V1.CAPTURE_SHA)
        capture = V2.sealed(V2.checkpoint())
        prior = json.loads(V1.pinned(V2.RUN / 'thrall-splashes-v3.json', PRIOR))
        V1.pinned(V3.LAUNCHER, prior['launcher_sha256'])
        V1.pinned(V3.BRIDGE, prior['bridge_sha256'])
        V1.pinned(V3.DIRECTION, prior['direction_sha256'])
        V3.previous(capture)
        V3.DIRECTION = V3.DIRECTION.with_name('splash-composition.mjs')
        ids = V1.pinned(HERE / 'targets.txt', TARGETS).decode().splitlines()
        keys = ['thrall/' + key for key in ids]
        require(set(keys) <= prior['rows'].keys(), 'Unexpected target')
        require(all(os.path.lexists(V2.RUN / 'work' / k) for k in prior['rows'].keys() - set(keys)),
                'Previously issued work missing')
        pins = dict(previous_policy_sha256=PRIOR, targets_sha256=TARGETS,
                    launcher_sha256=controls.digest(Path(__file__)), bridge_sha256=prior['bridge_sha256'],
                    direction_sha256=controls.digest(V3.DIRECTION))
        worker = controls.load('splash_v4_preflight', V2.V1 / 'worker.py')
        if args.action == 'run':
            policy = json.loads(V1.pinned(POLICY, args.policy_sha256))
            require(all(policy[k] == v for k,v in pins.items()), 'Different inputs from the sealed review')
            validate(prior, keys, policy['rows'])
            eligible = V1.untouched(worker, capture, policy['rows'], validate_history=False)
            original = V2.attach_worker

            def attach(actual, panel, account):
                original(actual, panel, account)
                V3.attach_direction(actual, eligible, policy, args.policy_sha256)

            V2.attach_worker = attach
            V2.run(capture)
            return
        V2.confirmed_prior_stop()
        state = controls.show(V2.UNIT)
        require((V2.RUN / 'stop').is_file() and state['ActiveState']=='inactive'
                and state['MainPID']==state['ControlPID']=='0'
                and state['TasksCurrent'] in ('','0','[not set]'), 'Drain the current worker first')
        catalog = json.loads(V1.pinned(V2.C.REPO / V1.CATALOG, args.catalog_sha256))
        rows = {key: catalog[key.split('/',1)[1]] for key in keys}
        validate(prior, keys, rows)
        require(V1.untouched(worker, capture, rows) == rows, 'An illustration already started')
        report = V3.invoke(worker, 'check', rows, pins['direction_sha256'])
        data = (json.dumps(dict(**pins,catalog_sha256=args.catalog_sha256,rows=rows),indent=2)+'\n').encode()
        digest = V1.sha(data)
        if args.action == 'snapshot':
            V3.LOCATIONS.write_once(POLICY, data)
            V3.LOCATIONS.write_once(POLICY.with_suffix('.env'), f'{V3.POLICY_VARIABLE}={digest}\n'.encode())
        print(json.dumps(dict(**report,policy_sha256=digest)))


if __name__ == '__main__':
    main()
