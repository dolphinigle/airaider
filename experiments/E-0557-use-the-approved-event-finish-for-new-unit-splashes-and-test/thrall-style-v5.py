#!/usr/bin/env python3
"""Apply a frozen render finish to exactly the 131 untouched E-0555 thralls."""

import argparse
import json
import os
from pathlib import Path
import subprocess
import sys

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
EXPERIMENTS = HERE.parent
REPO = EXPERIMENTS.parent
sys.path.insert(0, str(next(EXPERIMENTS.glob('E-0536-*'))))
from importlib.util import module_from_spec, spec_from_file_location

V4_LAUNCHER = next(EXPERIMENTS.glob('E-0555-*/thrall-splashes-v4.py'))
spec = spec_from_file_location('splash_v4', V4_LAUNCHER)
V4 = module_from_spec(spec)
spec.loader.exec_module(V4)
V1, V2, V3, require = V4.V1, V4.V2, V4.V3, V4.require
PRIOR = '6a4948f9edf4151c6782bde624f778dba1f6b0d7f56545aba836e34242259e07'
DIRECTION = V3.DIRECTION.with_name('splash-composition.mjs')
FINISH = REPO / 'v6/tools/merc-looks/event-finish.mjs'
STYLE = REPO / 'v5/src/unitart/illustration-style.json'
BRIDGE = HERE / 'prepare-style-v5.mts'
DRAW = HERE / 'draw-opaque.sh'
KEY = HERE / 'key-portraits.py'
POLICY = V2.RUN / 'thrall-style-v5.json'
TRANSPORT = 'opaque-magenta-portraits-v1'
RAW = 'splash.opaque-v1.png'
BINDING = 'splash.opaque-v1.inputs.sha256'
PROOF = 'splash.opaque-v1.proof.json'
OPAQUE_EVIDENCE = (RAW, BINDING, 'splash.opaque-v1.source.sha256', PROOF)


def v4_rows(capture):
    prior = json.loads(V1.pinned(V4.POLICY, PRIOR))
    predecessor = json.loads(V1.pinned(V2.RUN / 'thrall-splashes-v3.json', V4.PRIOR))
    for path, digest in (
        (V4_LAUNCHER, prior['launcher_sha256']), (V3.BRIDGE, prior['bridge_sha256']),
        (DIRECTION, prior['direction_sha256']), (V3.LAUNCHER, predecessor['launcher_sha256']),
        (V3.DIRECTION, predecessor['direction_sha256']),
    ):
        V1.pinned(path, digest)
    V3.previous(capture)
    ids = V1.pinned(V4.HERE / 'targets.txt', V4.TARGETS).decode().splitlines()
    keys = ['thrall/' + key for key in ids]
    V4.validate(predecessor, keys, prior['rows'])
    require(all(os.path.lexists(V2.RUN / 'work' / key) for key in predecessor['rows'].keys() - set(keys)),
            'Previously issued E-0554 work is missing')
    require(V4.POLICY.with_suffix('.env').read_text().splitlines() ==
            [f'{V3.POLICY_VARIABLE}={PRIOR}'], 'E-0555 service policy pin changed')
    return prior


def bindings(controls, prior, mode):
    require(mode in ('opaque', 'alpha'), 'Unknown splash transport')
    paths = [Path(__file__), BRIDGE, FINISH, STYLE]
    if mode == 'opaque':
        paths.extend((DRAW, KEY))
    return {
        'previous_policy_sha256': PRIOR,
        'capture_sha256': V1.CAPTURE_SHA,
        'direction_sha256': prior['direction_sha256'],
        'mode': mode,
        'code_sha256': {str(path.relative_to(REPO)): controls.digest(path) for path in paths},
    }


def render(worker, action, rows, policy, directory=None):
    command = [worker.RUNTIME / 'v5/node_modules/.bin/tsx', BRIDGE, worker.RUNTIME,
               DIRECTION, policy['direction_sha256'], FINISH,
               policy['code_sha256'][str(FINISH.relative_to(REPO))], STYLE,
               policy['code_sha256'][str(STYLE.relative_to(REPO))], policy['mode'], action]
    if directory is not None:
        command.append(directory)
    bare = {key.split('/', 1)[1]: row for key, row in rows.items()}
    return json.loads(worker.pilot.command(*command, capture_output=True, input=json.dumps(bare)).stdout)


def attach_prepare(worker, eligible, policy, policy_sha):
    original = worker.prepare_full_splash

    def prepare(directory, key):
        if key not in eligible:
            return original(directory, key)
        require(not os.path.lexists(V2.RUN / 'work' / key), f'{key}: recovery work already exists')
        V1.pinned(BRIDGE, policy['code_sha256'][str(BRIDGE.relative_to(REPO))])
        render(worker, 'prepare', {key: eligible[key]}, policy, directory)
        inputs = worker.receipt.hashes(directory, worker.receipt.PREPARED)
        marker = directory / 'prepared.json'
        manifest = worker.read(marker)
        bare = key.split('/', 1)[1]
        require(worker.read(directory / 'spec.json').get('_offlineSplashDelivery') == 'opaque-panel-v1'
                and worker.read(directory / 'concept.json') == {'id': bare, **eligible[key]}
                and manifest.get('id') == bare and manifest.get('sha256') == inputs
                and all(inputs[name] == digest for name, digest in policy['prompts'][bare].items()),
                f'{key}: preparation differs from sealed source or prompt')
        worker.producer.marker(marker, {**manifest, 'look': key, 'prepared_sha256': inputs,
                                       'thrall_catalog_policy_sha256': policy_sha})
        return worker.receipt.prepared(directory, key)

    worker.prepare_full_splash = prepare


def attach_opaque(worker, policy, policy_sha, capture, frozen_draw):
    receipt, runner = worker.receipt, worker.run
    old_saved, old_outcome, old_draw = receipt.saved, receipt.outcome, runner.draw_once
    runtime = V2.RUN / 'runtime'
    frozen_sha = capture['runtime_sha256'][str(frozen_draw.relative_to(runtime))]
    unitart = 'v5/server/unitart'
    geometry_paths = [f'{unitart}/{name}' for name in ('magenta_key.py', 'splash_panel.py')]

    def selected(work, role):
        if role != 'splash' or not work.is_relative_to(V2.RUN / 'work'):
            return False
        key = str(work.relative_to(V2.RUN / 'work'))
        if key not in policy['keys']:
            return False
        recovery = worker.read(work / 'recovery.json', {})
        if recovery.get('draw_roles') != ['splash', 'sheet']:
            return False
        marker = worker.read(work / 'prepared.json')
        expected = policy['prompts'][key.split('/', 1)[1]]
        require(marker.get('thrall_catalog_policy_sha256') == policy_sha
                and all(receipt.digest(work / name) == digest for name, digest in expected.items()),
                f'{key}: invalid sealed opaque dispatch')
        return True

    def saved(work, role):
        names = old_saved(work, role)
        if selected(work, role) and any(receipt.exists(work / name) for name in (RAW, PROOF)):
            names = sorted([*names, *(name for name in OPAQUE_EVIDENCE if receipt.exists(work / name))])
        return names

    def outcome(work, role, inputs):
        if not selected(work, role):
            return old_outcome(work, role, inputs)
        request = receipt.read(work / 'splash-request.json')
        result = receipt.read(work / 'splash-outcome.json')
        evidence = result['sha256']
        require(request['model'] == receipt.MODEL and request['transparent'] is False
                and request['transport'] == TRANSPORT and request['policy_sha256'] == policy_sha
                and request['prompt_sha256'] == inputs['splash-prompt.txt']
                and request['references_in_order'] == {}
                and evidence == receipt.hashes(work, saved(work, role)), f'{work}: opaque receipt changed')
        if result['returncode'] == 0:
            proof = receipt.read(work / PROOF)
            require(proof['transport'] == TRANSPORT and proof['source'] == RAW
                    and proof['source_sha256'] == evidence[RAW]
                    and proof['keyed_sha256'] == evidence['splash.png']
                    and proof['spec_sha256'] == inputs['spec.json']
                    and proof['prompt_sha256'] == inputs['splash-prompt.txt'],
                    f'{work}: opaque source or key proof changed')
        return request, result

    def draw(key, work, role, operator, inputs):
        if not selected(work, role):
            return old_draw(key, work, role, operator, inputs)
        V1.pinned(frozen_draw, frozen_sha)
        for name in geometry_paths:
            V1.pinned(runtime / name, capture['runtime_sha256'][name])
        for path in (DRAW, KEY):
            V1.pinned(path, policy['code_sha256'][str(path.relative_to(REPO))])
        worker.once(work / 'splash-request.json', {
            'at': worker.trial.timestamp(), 'model': receipt.MODEL, 'transparent': False,
            'prompt_sha256': inputs['splash-prompt.txt'], 'references_in_order': {},
            'transport': TRANSPORT, 'policy_sha256': policy_sha,
        })
        command = ['env', f'AIRAIDER_DRAW_PAIR={frozen_draw}',
                   f'AIRAIDER_UNITART={runtime / "v5/server/unitart"}', 'bash', DRAW, work, role]
        code, _ = worker.producer.run_phase(work, 'draw', command)
        worker.once(work / 'splash-outcome.json', {'at': worker.trial.timestamp(), 'returncode': code,
                    'sha256': receipt.hashes(work, saved(work, role))})
        require(receipt.prepared(work, key) == inputs, f'{key}: opaque preparation changed during dispatch')
        return runner.classify(key, work, role, inputs)

    original_classify = worker.classify

    def classify(key, work, role, inputs):
        if selected(work, role):
            _, result = outcome(work, role, inputs)
            if result['returncode'] == 65 and RAW in result['sha256']:
                worker.terminal(work, 'source hold', role=role, returncode=65,
                                reason='Opaque source did not pass the portrait key gate')
                return 'source hold'
        return original_classify(key, work, role, inputs)

    receipt.saved, receipt.outcome, runner.draw_once = saved, outcome, draw
    worker.classify = classify


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    for action in ('plan', 'snapshot'):
        command = commands.add_parser(action)
        command.add_argument('--mode', choices=('opaque', 'alpha'), required=True)
    commands.add_parser('run').add_argument('--policy-sha256', required=True)
    args = parser.parse_args()
    controls = V2.controls()
    with controls.lock(controls.COHORT_LOCK):
        if args.action == 'run' and any((V2.RUN / name).exists() for name in ('stop', 'finished.json')):
            return
        V1.pinned(V2.RUN / 'capture.json', V1.CAPTURE_SHA)
        capture = V2.sealed(V2.checkpoint())
        prior = v4_rows(capture)
        worker = controls.load('splash_v5_preflight', V2.V1 / 'worker.py')
        if args.action == 'run':
            policy = json.loads(V1.pinned(POLICY, args.policy_sha256))
            require(all(policy[k] == v for k, v in bindings(controls, prior, policy['mode']).items()),
                    'Continuation inputs changed')
            keys = policy['keys']
            require(len(keys) == 131 and keys == sorted(set(keys)) and set(keys) <= prior['rows'].keys()
                    and set(policy['prompts']) == {key.split('/', 1)[1] for key in keys},
                    'Invalid sealed v5 continuation roster')
            require(all(os.path.lexists(V2.RUN / 'work' / key) for key in prior['rows'].keys() - set(keys)),
                    'Previously issued E-0555 work is missing')
            rows = {key: prior['rows'][key] for key in keys}
            eligible = V1.untouched(worker, capture, rows)
            original = V2.attach_worker

            def attach(actual, panel, account):
                original(actual, panel, account)
                attach_prepare(actual, eligible, policy, args.policy_sha256)
                frozen_draw = V2.RUN / 'runtime' / actual.pilot.OPERATOR
                if policy['mode'] == 'opaque':
                    attach_opaque(actual, policy, args.policy_sha256, capture, frozen_draw)

            V2.attach_worker = attach
            V2.run(capture)
            return

        V2.confirmed_prior_stop()
        state = controls.show(V2.UNIT)
        require((V2.RUN / 'stop').is_file() and state['ActiveState'] == 'inactive'
                and state['MainPID'] == state['ControlPID'] == '0'
                and state['TasksCurrent'] in ('', '0', '[not set]'), 'Drain the current worker first')
        rows = V1.untouched(worker, capture, prior['rows'])
        require(len(rows) == 131, 'Expected exactly 131 untouched E-0555 jobs')
        policy = bindings(controls, prior, args.mode)
        report = render(worker, 'check', rows, policy)
        policy.update(keys=sorted(rows), prompts=report.pop('prompts'))
        data = (json.dumps(policy, indent=2) + '\n').encode()
        digest = V1.sha(data)
        if args.action == 'snapshot':
            V3.LOCATIONS.write_once(POLICY, data)
            V3.LOCATIONS.write_once(POLICY.with_suffix('.env'), f'{V3.POLICY_VARIABLE}={digest}\n'.encode())
        print(json.dumps({**report, 'mode': args.mode, 'policy_sha256': digest}))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        if isinstance(error, subprocess.CalledProcessError) and error.stderr:
            print(error.stderr, file=sys.stderr)
        raise SystemExit(str(error))
