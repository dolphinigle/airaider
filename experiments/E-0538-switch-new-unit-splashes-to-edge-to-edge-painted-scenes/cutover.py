#!/usr/bin/env python3
"""Seal the drained v1 work and continue the exact thrall cohort under D-1273."""

import argparse
from contextlib import ExitStack, contextmanager
from hashlib import sha256
from importlib import import_module
import fcntl
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import NamedTemporaryFile, TemporaryDirectory

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
E0508 = next(HERE.parent.glob('E-0508-*'))
E0530 = next(HERE.parent.glob('E-0530-*'))
E0450 = next(HERE.parent.glob('E-0450-*'))
V1 = (E0508 / 'raw/fresh-thrall-production-v1').resolve()
V2 = V1.with_name('fresh-thrall-production-v2')
V1_UNIT = 'airaider-e0508-thrall-production-v1.service'
V2_UNIT = 'airaider-e0508-thrall-production-v2.service'
V1_SHA = '905dcb747cfbaa7dc76ac50f27845d331cec03f91d775bc038c31e9ff2ec11d4'
COUNT = 1439
MARKER = 'opaque-panel-v1'
ROLE_NAMES = ('splash', 'sheet')
ROLE_EVIDENCE = {f'{role}{ending}' for role in ROLE_NAMES for ending in (
    '-request.json', '-outcome.json', '.attempt', '.png', '.candidate.png', '.hold', '.limit', '-worker.log', '-worker.txt')}
REVIEW_EVIDENCE = {'sprite-review-request.json', 'sprite-read.json', 'sprite-read-inflight.json', 'sprite-review.log'}
INPUTS = {'spec.json', 'concept.json', 'prepared.json', 'template.png', 'splash-prompt.txt', 'sheet-prompt.txt'}
NOT_TERMINAL = set(ROLE_NAMES) | {'deferred', 'pending', 'waiting'}
REQUIRED_OVERLAYS = {
    'v5/src/unitart/build.ts', 'v5/src/unitart/prompts.ts', 'v5/server/unitart/cut.py',
    'v5/server/unitart/setref.py', 'v5/server/unitart/splash_panel.py',
    'v6/tools/merc-looks/prepare.ts', 'v6/tools/merc-looks/cut.py',
    'v6/tools/merc-looks/install.py', 'v6/tools/merc-looks/alpha_export.py',
    'v6/tools/thrall-looks/prepare.ts', str((E0450 / 'draw-pair.sh').relative_to(REPO)),
}


def read(path):
    try:
        return json.loads(path.read_bytes())
    except FileNotFoundError:
        return None


def digest(path):
    with path.open('rb') as source:
        return sha256(source.read()).hexdigest()


def write(path, value):
    with NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as output:
        staged = Path(output.name)
        try:
            json.dump(value, output, indent=2, sort_keys=True)
            output.write('\n')
            output.flush()
            os.fsync(output.fileno())
        except BaseException:
            staged.unlink(missing_ok=True)
            raise
    try:
        os.link(staged, path)
    finally:
        staged.unlink(missing_ok=True)


def show(unit):
    fields = ('ActiveState', 'UnitFileState', 'MainPID', 'ControlPID', 'TasksCurrent', 'ExecStart')
    data = subprocess.check_output(['systemctl', '--user', 'show', unit, *('-p' + field for field in fields)],
                                   text=True, timeout=8)
    return dict(line.split('=', 1) for line in data.splitlines())


def predecessor(require_disabled=False):
    if digest(V1 / 'capture.json') != V1_SHA:
        raise ValueError('The predecessor thrall capture changed')
    plan = read(V1 / 'capture.json')
    status = read(V1 / 'status.json') or {}
    state = show(V1_UNIT)
    if (plan['unit'] != V1_UNIT or len(plan['keys']) != COUNT or len(set(plan['keys'])) != COUNT
            or plan['work'] != str(V1 / 'work') or plan['runtime'] != str(V1 / 'runtime')
            or not (V1 / 'stop').is_file() or status.get('state') != 'operator stop'
            or state.get('ActiveState') != 'inactive' or state.get('MainPID') != '0' or state.get('ControlPID') != '0'
            or state.get('TasksCurrent') not in ('', '0', '[not set]')
            or V1_SHA not in state.get('ExecStart', '').split()
            or require_disabled and state.get('UnitFileState') != 'disabled'):
        raise ValueError('The exact predecessor must drain to its recorded operator stop before handover')
    return plan


@contextmanager
def handoff_locks():
    exclusive = (E0450 / 'raw/draws/cohort.lock', Path.home() / '.local/state/airaider/e0530-thrall-publisher.lock',
                 Path.home() / 'airaider-data/e0450-checkpoints/watch.lock')
    with ExitStack() as stack:
        for path in exclusive:
            handle = stack.enter_context(path.open('a'))
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def classify(directory):
    if not directory.is_dir():
        return 'untouched', None
    result = read(directory / 'result.json')
    if result:
        stage = result['stage']
        if stage in NOT_TERMINAL:
            raise ValueError(f'{directory}: unexpected nonterminal result must be reconciled')
        return 'terminal', stage
    if any(os.path.lexists(directory / name) for name in ROLE_EVIDENCE | REVIEW_EVIDENCE):
        return 'admitted', None
    return 'untouched', None


def transfer(directory, target, *, immutable):
    for path in directory.rglob('*'):
        if path.is_symlink() or not (path.is_file() or path.is_dir()):
            raise ValueError(f'{path}: handoff expects regular evidence paths')
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(directory, target, copy_function=os.link if immutable else shutil.copy2)
    proofs = {}
    for source in directory.rglob('*'):
        if source.is_dir():
            continue
        local = target / source.relative_to(directory)
        if immutable:
            if not local.samefile(source):
                raise ValueError(f'{source}: immutable receipt link differs')
            if source.suffix != '.json':
                continue
        original = digest(source)
        if not immutable and digest(local) != original:
            raise ValueError(f'{source}: copied admission evidence differs')
        proofs[str(source.relative_to(directory))] = original
    return proofs


def seal():
    if (V2 / 'handover.json').is_file():
        return read(V2 / 'handover.json')
    if V2.exists():
        raise ValueError('The successor directory already contains unsealed evidence')
    with handoff_locks():
        plan = predecessor()
        with TemporaryDirectory(prefix='.thrall-v2-', dir=V2.parent) as staged:
            root = Path(staged) / 'run'
            work = root / 'work'
            work.mkdir(parents=True)
            (root / 'predecessor').mkdir()
            results = {}
            for key in plan['keys']:
                if not key.startswith('thrall/') or len(key.split('/')) != 3 or any(
                        part in ('', '.', '..') for part in key.split('/')):
                    raise ValueError('Unsafe look path in predecessor cohort')
                old = V1 / 'work' / key
                kind, stage = classify(old)
                if kind != 'untouched':
                    results[key] = {'kind': kind, 'stage': stage, 'sha256': transfer(
                        old, work / key, immutable=kind == 'terminal')}
            source_files = {}
            for name in ('capture.json', 'stop', 'status.json', 'official-wait.json', 'launch-wait.json',
                         'verified-index.json', 'work/verified-index.json', 'work/publication.json',
                         'work/installation.json', 'work/installation-exclusions.json'):
                path = V1 / name
                if not path.is_file():
                    continue
                destination = root / 'predecessor' / name
                destination.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(path, destination)
                if digest(path) != digest(destination):
                    raise ValueError(f'{name}: changed while taking the sealed handover')
                source_files[name] = digest(path)
            index = read(root / 'predecessor/verified-index.json') or {}
            known = {key.removeprefix('thrall/') for key, outcome in results.items()
                     if outcome['stage'] == 'verified'}
            install = read(root / 'predecessor/work/installation.json')
            if not set(index) <= known or install and (install['capture_sha256'] != V1_SHA
                    or not set(install['verified']) <= set(index)):
                raise ValueError('The predecessor publication receipts do not match carried verified work')
            for name in ('official-wait.json', 'launch-wait.json', 'verified-index.json'):
                if name in source_files:
                    shutil.copy2(root / 'predecessor' / name, root / name)
            write(work / 'verified-index.json', index)
            proof = {'predecessor_sha256': V1_SHA, 'keys': plan['keys'], 'carried': results,
                     'predecessor_files': source_files, 'installed': len(install['verified']) if install else 0,
                     'archived': len(index), 'untouched': len(plan['keys']) - len(results)}
            write(root / 'handover.json', proof)
            root.rename(V2)
    return proof


def seal_summary(proof):
    return {'predecessor_sha256': proof['predecessor_sha256'],
            'terminal': sum(row['kind'] == 'terminal' for row in proof['carried'].values()),
            'admitted': sum(row['kind'] == 'admitted' for row in proof['carried'].values()),
            'untouched': proof['untouched'], 'archived': proof['archived'], 'installed': proof['installed']}


def validate_carried(work, key, row):
    names = row['sha256']
    if row['kind'] == 'terminal':
        required = {'result.json'}
    else:
        required = set(names) & (ROLE_EVIDENCE | REVIEW_EVIDENCE | INPUTS)
    for name in required:
        path = work / key / name
        if path.is_symlink() or not path.is_file() or digest(path) != names[name]:
            raise ValueError(f'{key}: missing or changed carried evidence {name}')


def committed(revision, name):
    return subprocess.check_output(['git', 'show', f'{revision}:{name}'], cwd=REPO, timeout=20)


def valid_overlay(name):
    source = Path(name)
    top = ('v5/src/unitart/', 'v5/server/unitart/', 'v6/tools/merc-looks/', 'v6/tools/thrall-looks/')
    return (str(source) == name and '..' not in source.parts and not source.is_absolute()
            and (name == str((E0450 / 'draw-pair.sh').relative_to(REPO))
                 or name.startswith(top) and source.suffix in ('.ts', '.py', '.mts', '.mjs', '.sh')))


def promote_installation(expected, proof):
    work = V2 / 'work'
    old = V2 / 'predecessor/work'
    install = read(old / 'installation.json')
    audit = read(old / 'installation-exclusions.json')
    audit_sha = None
    if audit is not None:
        if audit.get('capture_sha256') != V1_SHA:
            raise ValueError('The old export audit does not bind to the drained capture')
        audit_path = work / 'installation-exclusions.json'
        desired = {**audit, 'capture_sha256': expected}
        if not audit_path.exists():
            if (V2 / 'invocations').exists():
                raise ValueError('The inherited exclusion audit vanished after launch')
            write(audit_path, desired)
        elif read(audit_path) != desired:
            raise ValueError('The inherited exclusion audit changed during capture')
        audit_sha = digest(audit_path)
    if install is None:
        return
    if install.get('audit_sha256') != proof['predecessor_files'].get('work/installation-exclusions.json'):
        raise ValueError('The old game installation does not bind to its preserved export audit')
    path = work / 'installation.json'
    current = read(path)
    if current is None:
        if (V2 / 'invocations').exists():
            raise ValueError('The inherited game installation vanished after launch')
        write(path, {**install, 'capture_sha256': expected, 'audit_sha256': audit_sha,
                     'predecessor_installation_sha256': proof['predecessor_files']['work/installation.json']})
    elif (current['capture_sha256'] != expected or not set(install['verified']) <= set(current['verified'])):
        raise ValueError('The new publication receipt lost an already installed predecessor look')


def capture(revision, overlays):
    import re
    if not re.fullmatch(r'[0-9a-f]{40}', revision) or not overlays or any(not valid_overlay(path) for path in overlays):
        raise ValueError('Provide an exact committed revision and explicit D-1273 helper source paths')
    if missing := REQUIRED_OVERLAYS - set(overlays):
        raise ValueError('Missing required D-1273 runtime sources: ' + ', '.join(sorted(missing)))
    proof = seal()
    with handoff_locks():
        prior = predecessor()
        if proof['keys'] != prior['keys']:
            raise ValueError('The sealed v1 inventory differs from the captured cohort')
        for key, row in proof['carried'].items():
            validate_carried(V2 / 'work', key, row)
        old_runtime = Path(prior['runtime'])
        runtime = V2 / 'runtime'
        source = dict(prior['source_sha256'])
        payload = {name: committed(revision, name) for name in sorted(set(overlays))}
        source.update({name: sha256(data).hexdigest() for name, data in payload.items()})
        if not runtime.exists():
            with TemporaryDirectory(prefix='.full-runtime-', dir=V2) as directory:
                staged = Path(directory) / 'runtime'
                shutil.copytree(old_runtime, staged, symlinks=True, ignore=shutil.ignore_patterns('__pycache__'))
                for name, data in payload.items():
                    target = staged / name
                    if target.is_symlink() or target.resolve() != target:
                        raise ValueError(f'{name}: the runtime overlay must never write through a link')
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(data)
                if any(digest(staged / name) != expected for name, expected in source.items()):
                    raise ValueError('The new runtime differs from the exact old runtime plus approved overlays')
                staged.rename(runtime)
        if any(digest(runtime / name) != expected for name, expected in source.items()):
            raise ValueError('The successor runtime inputs changed')
        names = set(prior['code_sha256']) | {str(Path(__file__).resolve().relative_to(REPO))}
        controls = {name: digest(REPO / name) for name in sorted(names)}
        if any(sha256(committed(revision, name)).hexdigest() != expected for name, expected in controls.items()):
            raise ValueError('Commit the exact live controller and helpers in the approved revision before capture')
        plan = {**prior, 'unit': V2_UNIT, 'runtime': str(runtime), 'work': str(V2 / 'work'),
                'source_sha256': source, 'code_sha256': controls, 'source_revision': revision,
                'predecessor_capture_sha256': V1_SHA, 'handover_sha256': digest(V2 / 'handover.json'),
                'splash_delivery': MARKER, 'overlay': sorted(payload)}
        target = V2 / 'capture.json'
        if not target.exists():
            write(target, plan)
        elif read(target) != plan:
            raise ValueError('A different successor capture already exists')
        expected = digest(target)
        promote_installation(expected, proof)
    return {'capture_sha256': expected, **seal_summary(proof)}


def configure():
    sys.path.insert(0, str(E0508))
    rollout = import_module('thrall-rollout')
    runner = rollout.runner
    original_check, original_prepare, original_assert = runner.check_plan, runner.prepare, runner.assert_drained
    original_look = runner.look
    runner.SCRIPT = Path(__file__).resolve()
    runner.configure(V2, V2_UNIT.removesuffix('.service'), False)
    runner.run.SCRIPT = runner.SCRIPT
    runner.check_review_gate, runner.review = rollout.guarded_gate, rollout.guarded_review
    runner.run.classify, runner.run.reset_queue = rollout.classify, rollout.reset_queue
    carried_by_key = {}

    def checked(expected):
        nonlocal carried_by_key
        plan = original_check(expected)
        proof = read(V2 / 'handover.json')
        if (plan['predecessor_capture_sha256'] != V1_SHA or plan['handover_sha256'] != digest(V2 / 'handover.json')
                or plan['keys'] != proof['keys'] or len(plan['keys']) != COUNT or plan['splash_delivery'] != MARKER):
            raise ValueError('The successor is not bound to the complete sealed thrall work')
        carried_by_key = proof['carried']
        for key, row in carried_by_key.items():
            validate_carried(V2 / 'work', key, row)
        return plan

    def prepared(key, directory):
        result = original_prepare(key, directory)
        if read(directory / 'spec.json').get('_offlineSplashDelivery') != MARKER:
            raise ValueError(f'{key}: a fresh look must request the full painted splash')
        return result

    def stopped_old():
        predecessor(require_disabled=True)
        original_assert()

    def look(key, slot, plan, rows, operator, weekly):
        carried = carried_by_key.get(key)
        if carried:
            validate_carried(V2 / 'work', key, carried)
        return original_look(key, slot, plan, rows, operator, weekly)

    runner.check_plan = runner.run.check_plan = checked
    runner.prepare = prepared
    runner.look = look
    runner.assert_drained = stopped_old
    return runner


def rebind(expected):
    if digest(V2 / 'capture.json') != expected:
        raise ValueError('The monitor and publisher must bind to the exact successor capture')
    plan = read(V2 / 'capture.json')
    unit = show(V2_UNIT)
    if unit.get('ActiveState') not in ('active', 'activating') or expected not in unit.get('ExecStart', '').split():
        raise ValueError('Start the verified successor before rebinding its monitor and publisher')
    path = Path.home() / '.config/airaider/e0530-thrall-monitor.json'
    prior = read(path)
    if prior.get('capture_sha256') == expected:
        return
    if prior.get('capture_sha256') != V1_SHA:
        raise ValueError('The active monitor configuration does not bind to the drained v1 capture')
    lock = Path.home() / '.local/state/airaider/e0530-thrall-publisher.lock'
    with lock.open('a') as handle:
        fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if read(path) != prior:
            raise ValueError('The monitor configuration changed during rebind')
        backup = V2 / 'predecessor/monitor-config.json'
        if not backup.exists():
            write(backup, prior)
        elif read(backup) != prior:
            raise ValueError('The previous monitor configuration differs from its handover backup')
        replacement = {**prior, 'capture': str(V2 / 'capture.json'), 'capture_sha256': expected,
                       'installation': str(Path(plan['work']) / 'installation.json')}
        with TemporaryDirectory(prefix='.thrall-monitor-', dir=path.parent) as staging:
            staged = Path(staging) / path.name
            write(staged, replacement)
            staged.replace(path)


def verify(expected, runner):
    predecessor()
    plan = runner.check_plan(expected)
    proof = read(V2 / 'handover.json')
    fresh = next((key for key in plan['keys'] if key not in proof['carried']), None)
    if fresh is None:
        raise ValueError('Expected an untouched thrall look for offline renderer preflight')
    with TemporaryDirectory(prefix='.painted-preview-', dir=V2) as scratch:
        path = Path(scratch) / 'look'
        runner.prepare(fresh, path)
        prepared = read(path / 'spec.json')
    return {'capture_sha256': expected, 'mode': prepared['_offlineSplashDelivery'], 'preview_look': fresh,
            **seal_summary(proof)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bulk', action='store_true', help=argparse.SUPPRESS)
    parser.add_argument('action', choices=('seal', 'capture', 'verify', 'preflight', 'start', 'run', 'status', 'rebind'))
    parser.add_argument('value', nargs='?')
    parser.add_argument('overlays', nargs='*')
    args = parser.parse_args()
    if args.action == 'seal':
        print(json.dumps(seal_summary(seal()), indent=2))
        return
    if args.action == 'capture':
        print(json.dumps(capture(args.value or '', args.overlays), indent=2))
        return
    if args.action == 'rebind':
        rebind(args.value)
        return
    runner = configure()
    if args.action == 'status':
        print(json.dumps(runner.status(), indent=2))
        return
    if not args.value:
        parser.error('Provide the exact successor capture SHA-256')
    if args.action == 'verify':
        print(json.dumps(verify(args.value, runner), indent=2))
        return
    if args.action == 'run':
        predecessor(require_disabled=True)
    return {'preflight': runner.preflight, 'start': runner.start, 'run': runner.supervise}[args.action](args.value)


if __name__ == '__main__':
    raise SystemExit(main())
