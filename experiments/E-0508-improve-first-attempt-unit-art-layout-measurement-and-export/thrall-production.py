#!/usr/bin/env python3
"""Run the frozen eight-set thrall pilot and an explicitly approved successor."""

import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
import fcntl
from importlib import import_module
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from time import time

import pilot

durable = import_module('durable-source-merc')
base, run, progress = import_module('fresh-production'), durable.run, durable.progress
queue, receipt, trial, producer, checkpoint = run.queue, run.receipt, run.trial, run.producer, run.checkpoint
read, digest, hashes, once = pilot.read, pilot.digest, pilot.hashes, pilot.once
SCRIPT = Path(__file__).resolve()
PILOT_RUN = (pilot.HERE / 'raw/fresh-thrall-pilot-v1').resolve()
BULK_RUN = PILOT_RUN.with_name('fresh-thrall-production-v1')
MERC_UNIT = durable.UNIT + '.service'
PILOT_UNIT = 'airaider-e0508-thrall-pilot-v1'
THRALL = pilot.tool_path('thrall')
PROFILE = 'obvious-defects-v1'
SLOTS = (0, 1, 2, 3)
PILOT_KEYS = tuple(f'thrall/{key}' for key in (
    'catkin-woman/thrall-cooking-5',
    'dragonkin-man/thrall-crafting-2',
    'orc-woman/thrall-artistry-3',
    'easterner-man/thrall-tailoring-3',
    'elf-woman/thrall-mining-3',
    'westerner-man/thrall-doctor-4',
    'wolfkin-woman/thrall-alchemy-5',
    'southerner-man/thrall-smithing-4',
))
CODE = (SCRIPT, *run.CONTROL, Path(durable.__file__), Path(progress.__file__),
        Path(durable.policy.__file__), Path(durable.prior.__file__),
        Path(durable.fresh.__file__), *(pilot.REPO / path for path in pilot.publication_code()),
        Path(queue.quota.__file__), Path(base.media.__file__))
ORIGINAL_RESET_QUEUE = run.reset_queue
WORKER_KEYS = ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID')


def configure(directory, unit, bounded):
    global RUN, WORK, RUNTIME, CAPTURE, UNIT, BOUNDED
    RUN, WORK, RUNTIME = directory, directory / 'work', directory / 'runtime'
    CAPTURE, UNIT, BOUNDED = directory / 'capture.json', unit, bounded
    run.RUN, run.WORK, run.STATUS, run.UNIT, run.SCRIPT = RUN, WORK, RUN / 'status.json', UNIT, SCRIPT
    run.check_plan, run.process, run.reset_queue = check_plan, process, reset_queue
    run.classify, run.draw_once, run.wait_for_weekly = classify, durable.draw, durable.weekly
    run.service_definition = service_definition
    durable.RUN, progress.RUN, producer.RUN = RUN, RUN, RUN
    pilot.RUN, pilot.RUNTIME = RUN, RUNTIME
    progress.CAPTURE, progress.explicit_wait = CAPTURE, durable.explicit_wait
    # Pay attention to missing infrastructure before any part of a new look is requested.
    producer.ENV.update(OPENBLAS_NUM_THREADS='1', OMP_NUM_THREADS='1')


def catalog():
    return read(RUNTIME / THRALL / 'looks.json')


def prior_attempt_index(keys):
    vignette = read(pilot.experiment('0502') / 'pilot-completion.json')
    attempted = {f'thrall/{row["look"]}' for row in vignette['cases'].values() if '/thrall-' in row['look']}
    evidence = ('splash.png', 'sheet.png', 'splash.attempt', 'sheet.attempt', 'splash-worker.log',
                'sheet-worker.log', 'splash-request.json', 'sheet-request.json', 'sprite-read.json')
    for number in ('0497', '0506', '0508'):
        raw = (pilot.experiment(number) / 'raw').resolve()
        patterns = ('*', '*/thrall', '*/work/thrall', '*/window-*/thrall', '*/quota-history/*/thrall')
        for pattern in patterns:
            for root in raw.glob(pattern):
                if root.name.startswith(('layout-', 'thrall-gear-')):
                    continue  # Render-only studies never used an image worker.
                for key in keys:
                    work = root / bare(key)
                    if work.is_dir() and any(receipt.exists(work / name) for name in evidence):
                        attempted.add(key)
    return attempted


def roster(approval=None):
    candidates = base.untouched(('thrall',), read(base.RECONCILED_PLAN)['looks'])['thrall']
    if BOUNDED:
        keys = list(PILOT_KEYS)
        overlap = (set(keys) - set(candidates)) | (set(keys) & prior_attempt_index(keys))
        if overlap:
            raise ValueError(f'Prospective pilot looks overlap earlier evidence: {sorted(overlap)}')
    else:
        pilot_capture = PILOT_RUN / 'capture.json'
        result = read(PILOT_RUN / 'finished.json')
        if (result['capture_sha256'] != digest(pilot_capture)
                or result['finished'] != 8 or result['published'] != result['passed']
                or not result['passed'] or approval != digest(PILOT_RUN / 'finished.json')):
            raise ValueError('Bulk capture requires the approved completed pilot receipt')
        retired = set(PILOT_KEYS) | prior_attempt_index(candidates)
        keys = [key for key in candidates if key not in retired]
    pilot.check_untouched({'thrall': [{'id': bare(key)} for key in keys]})
    return keys


def bare(key):
    return key.removeprefix('thrall/')


def unit_state(unit):
    result = pilot.command('systemctl', '--user', 'show', unit, '-p', 'ActiveState',
                           '-p', 'MainPID', '-p', 'ControlPID', capture_output=True, timeout=15)
    return dict(line.split('=', 1) for line in result.stdout.splitlines())


def assert_drained():
    pilot.stopped_units()
    notes = read(PILOT_RUN.with_name('fresh-production-v10') / 'status.json', {})
    state = unit_state(MERC_UNIT)
    if notes.get('state') != 'complete' or state.get('ActiveState') not in ('inactive', 'failed') or any(
            state.get(prop) != '0' for prop in ('MainPID', 'ControlPID')):
        raise ValueError('The previous merc queue has not drained')
    if not BOUNDED:
        state = unit_state(PILOT_UNIT + '.service')
        if state.get('ActiveState') not in ('inactive', 'failed') or any(
                state.get(prop) != '0' for prop in ('MainPID', 'ControlPID')):
            raise ValueError('The eight-set thrall pilot has not drained')
    for lock in (trial.PRODUCTION / 'cohort.lock', *(pilot.SLOTS / f'slot-{n}.lock' for n in SLOTS)):
        with lock.open('a') as handle:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)


def prepare(key, directory):
    pilot.command(RUNTIME / 'v5/node_modules/.bin/tsx', RUNTIME / THRALL / 'prepare.ts',
                  bare(key), directory, '--inset-thrall-gear', capture_output=True)
    marker = directory / 'prepared.json'
    manifest = read(marker)
    inputs = hashes(directory, receipt.PREPARED)
    concept, spec = (read(directory / name) for name in ('concept.json', 'spec.json'))
    if (manifest['renderer'] != 'thrall-gear-v1' or manifest['sha256'] != inputs
            or concept['id'] != bare(key) or spec['_offlineArtLayout'] != pilot.LAYOUT
            or not spec['vignette'].strip() or spec['vignette'] != concept['vignette'].strip()
            or spec['vignette'] in spec['poses']['splash']):
        raise ValueError(f'{key}: prepared layout, prompts or vignette changed')
    producer.marker(marker, {**manifest, 'look': key, 'prepared_sha256': inputs})
    return {**inputs, marker.name: digest(marker)}


def capture(approval=None):
    assert_drained()
    keys = roster(approval)
    manifest = pilot.freeze()
    control = hashes(pilot.REPO, {str(file.relative_to(pilot.REPO)) for file in CODE})
    prepared = {key: prepare(key, RUN / 'prepared' / key) for key in keys} if BOUNDED else {}
    plan = {'kind': 'thrall', 'pilot': BOUNDED, 'keys': keys, 'slots': list(SLOTS),
            'prepared': prepared, 'source_sha256': manifest, 'code_sha256': control,
            'runtime': str(RUNTIME), 'work': str(WORK), 'unit': UNIT + '.service',
            'service_environment': run.service_environment(), 'review_profile': PROFILE,
            'native_edge_policy': base.EDGE_POLICY, 'maximum_source_calls': len(keys) * 2 if BOUNDED else None,
            'maximum_luna_reads': len(keys), 'catalog_sha256': digest(RUNTIME / THRALL / 'looks.json'),
            'pilot_approval': approval, 'captured_at': trial.timestamp(),
            'source_revision': pilot.command('git', 'rev-parse', 'HEAD', capture_output=True).stdout.strip()}
    snapshot = RUN / SCRIPT.name
    shutil.copyfile(SCRIPT, snapshot)
    if digest(snapshot) != control[str(SCRIPT.relative_to(pilot.REPO))]:
        raise ValueError('The controller changed while capturing')
    once(CAPTURE, plan)
    print(digest(CAPTURE), flush=True)


def check_plan(expected):
    error = 'Captured source, procedure or cohort changed'
    if digest(CAPTURE) != expected:
        raise ValueError(error)
    plan = read(CAPTURE)
    if (plan['pilot'] is not BOUNDED or plan['review_profile'] != PROFILE or plan['slots'] != list(SLOTS)
            or plan['runtime'] != str(RUNTIME) or plan['work'] != str(WORK) or plan['unit'] != UNIT + '.service'
            or not BOUNDED and plan['pilot_approval'] != digest(PILOT_RUN / 'finished.json')
            or BOUNDED and (tuple(plan['keys']) != PILOT_KEYS or plan['maximum_source_calls'] != 16)
            or hashes(pilot.REPO, plan['code_sha256']) != plan['code_sha256']
            or hashes(RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or any(hashes(RUN / 'prepared' / key, files) != files for key, files in plan['prepared'].items())):
        raise ValueError(error)
    return plan


def stage(key, work, plan):
    work.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='.prepare-', dir=work.parent) as scratch:
        destination = Path(scratch) / 'look'
        if key in plan['prepared']:
            shutil.copytree(RUN / 'prepared' / key, destination)
            expected = plan['prepared'][key]
        else:
            expected = prepare(key, destination)
        if hashes(destination, expected) != expected:
            raise ValueError(f'{key}: prepared source differs from the frozen input manifest')
        destination.rename(work)


def classify(key, work, role, inputs):
    request, outcome = receipt.outcome(work, role, inputs)
    if BOUNDED and outcome['returncode'] == 75:
        log = (work / f'{role}-worker.log').read_text()
        report = (work / f'{role}-worker.txt').read_text()
        if durable.proven_daily_wait(work, role, request, outcome, log, report):
            attempted = receipt.epoch((work / f'{role}.limit').read_text())
            reset, _, _ = receipt.reset_from_tool(log, max(receipt.epoch(request['at']), attempted),
                                                  receipt.epoch(outcome['at']))
            run.PAUSED.set()
            return queue.terminal(key, work, 'source quota hold', role=role, resets_at=reset,
                                  outcome_sha256=digest(work / f'{role}-outcome.json'))
    return durable.classify(key, work, role, inputs)


def reset_queue(keys):
    proofs = ORIGINAL_RESET_QUEUE(keys)
    resets = [proof['refusal']['resets_at'] for proof in proofs.values()]
    if BOUNDED:
        for key in keys:
            work = WORK / key
            result = read(work / 'result.json', {})
            if result.get('stage') == 'source quota hold':
                role = result['role']
                request, outcome = receipt.outcome(work, role, receipt.prepared(work, key))
                log = (work / f'{role}-worker.log').read_text()
                report = (work / f'{role}-worker.txt').read_text()
                if (result['outcome_sha256'] != digest(work / f'{role}-outcome.json')
                        or not durable.proven_daily_wait(work, role, request, outcome, log, report)):
                    raise ValueError(f'{key}: saved daily refusal proof changed')
                attempted = receipt.epoch((work / f'{role}.limit').read_text())
                reset, _, _ = receipt.reset_from_tool(log, max(receipt.epoch(request['at']), attempted),
                                                      receipt.epoch(outcome['at']))
                if result['resets_at'] != reset:
                    raise ValueError(f'{key}: saved daily reset changed')
                if reset + 60 > time():
                    resets.append(reset)
    marker = RUN / 'official-wait.json'
    if resets and not marker.exists():
        producer.marker(marker, {'state': 'daily image quota wait', 'after': max(resets) + 60, 'carry': proofs})
    return proofs


def verify(work):
    command = [sys.executable, RUNTIME / THRALL / 'thrall_review.py', 'verify', work]
    return subprocess.run(command, cwd=RUNTIME, env=producer.ENV, text=True, capture_output=True, timeout=60)


def check_review_gate(work):
    from PIL import Image
    base.verify_native_edge_policy(work)
    code = read(work / 'sprite-prepared.json')
    order = code['image_order']
    visual = base.grounded.IMAGE
    if (code['review_profile'] != PROFILE or code['response_format'] != 'obvious-findings-v1'
            or code['view_format'] != 'cropped-attack-v1' or code['visual_view'] != base.grounded.VIEW
            or order[0] != visual or set(order) != set(code['images']) or len(order) not in (5, 6)
            or 'sprite-fx-attack.jpg' not in order or 'game-strip.jpg' in order
            or hashes(work, order) != code['images']
            or digest(work / base.grounded.LAYOUT) != code['visual_layout_sha256']):
        raise ValueError('Prepared review differs from the frozen combined visual check')
    with Image.open(work / visual) as image:
        if image.format != 'PNG' or image.width * image.height > 1_150_000:
            raise ValueError('Combined review visual has an unsupported format or pixel count')
    return code


def review(key, work, inputs, weekly):
    request = work / 'sprite-review-request.json'
    native = work / 'native-edge-policy.json'
    if request.exists() or any(receipt.exists(work / name) for name in (
            'sprite-read.json', 'sprite-read-inflight.json', 'review.json', 'sprite-review.log')):
        proof = verify(work)
        if proof.returncode == 0:
            return queue.terminal(key, work, 'verified')
        stage = 'sprite hold' if (work / 'sprite-read.json').is_file() else 'ambiguous review hold'
        return queue.terminal(key, work, stage, reason=proof.stderr[-400:].strip())
    if not native.exists():
        base.bind_native_edge_policy(work, inputs)
    if receipt.exists(work / 'thrall-code-evidence.json'):
        check_review_gate(work)
    else:
        command = [sys.executable, RUNTIME / THRALL / 'thrall_review.py']
        profile = ['--review-profile', PROFILE]
        code, log = producer.run_phase(work, 'sprite-code', [*command, 'prepare', work, *profile])
        if code == 65:
            return queue.terminal(key, work, 'native hold', reason=log[-400:].strip())
        if code:
            raise ValueError(f'{key}: local review preparation failed ({code})')
        check_review_gate(work)
    if run.paused(weekly):
        return 'waiting'
    once(request, {'at': trial.timestamp(), 'model': 'gpt-6-luna', 'effort': 'medium',
                   'review_profile': PROFILE, 'code_evidence_sha256': digest(work / 'sprite-prepared.json')})
    code, log = producer.run_phase(work, 'sprite-review', [sys.executable,
        RUNTIME / THRALL / 'thrall_review.py', 'read', work, '--review-profile', PROFILE])
    if code == 0:
        proof = verify(work)
        if proof.returncode != 0:
            return queue.terminal(key, work, 'sprite hold', reason=proof.stderr[-400:].strip())
        return queue.terminal(key, work, 'verified')
    stage = 'sprite hold' if (work / 'sprite-read.json').is_file() else 'ambiguous review hold'
    return queue.terminal(key, work, stage, reason=log[-400:].strip())


def look(key, slot, plan, rows, operator, weekly):
    work = WORK / key
    with (pilot.SLOTS / f'slot-{slot}.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if run.paused(weekly):
            return 'waiting'
        if not work.exists():
            if not base.available(key, {}, {'thrall': rows}):
                work.mkdir(parents=True)
                return queue.terminal(key, work, 'existing art')
            stage(key, work, plan)
        if not (work / 'claimed.json').exists():
            once(work / 'claimed.json', {'look': key, 'at': trial.timestamp(), 'slot': slot})
        inputs = receipt.prepared(work, key)
        if key in plan['prepared'] and hashes(work, plan['prepared'][key]) != plan['prepared'][key]:
            raise ValueError(f'{key}: admitted preparation differs from the pilot capture')
        for role in receipt.ROLES:
            if run.paused(weekly):
                return 'waiting'
            result = run.role_step(key, work, role, operator, inputs)
            if result:
                return result
        return review(key, work, inputs, weekly)


def publish(keys):
    index = WORK / 'verified-index.json'
    authoritative = RUN / 'verified-index.json'
    completed = read(authoritative, {})
    if read(index, {}) != completed:
        producer.marker(index, completed)
        producer.marker(WORK / 'publication.json', {'at': trial.timestamp(), 'thrall': list(completed)})
    for key in keys:
        work = WORK / key
        if bare(key) in completed or read(work / 'result.json', {}).get('stage') != 'verified':
            continue
        inputs = receipt.prepared(work, key)
        for role in receipt.ROLES:
            receipt.completed(work, role, inputs)
        # The shared publisher verifies and pushes all 21 exports before indexing them.
        base.media.publish(RUN, bare(key), work, producer, checkpoint)
        producer.marker(index, read(authoritative))
        producer.marker(WORK / 'publication.json', {'at': trial.timestamp(),
                        'thrall': list(read(index))})


def process(plan, meter):
    missing = [program for program in run.EXECUTABLES if not shutil.which(program)]
    if missing or not (RUNTIME / 'v5/node_modules/.bin/tsx').is_file():
        raise ValueError(f'Live worker dependencies unavailable: {missing or ["tsx"]}')
    weekly = meter['resets_at']
    keys = plan['keys']
    operator = (RUNTIME / pilot.OPERATOR).read_text()
    rows = catalog()
    minimum = producer.RESERVE + len(SLOTS) * producer.PAIR_BUDGET
    run.PAUSED.clear()
    run.set_status('running', weekly=meter, slots=list(SLOTS))
    publish(keys)

    def worker(slot, shard):
        for key in shard:
            if run.paused(weekly):
                return
            if producer.free_space() < minimum:
                run.PAUSED.set()
                raise ValueError('Working disk reserve reached')
            print(key, look(key, slot, plan, rows, operator, weekly), flush=True)

    # Preserve deterministic slot ownership even after a crash or a protected quota wait.
    pending = [[key for key in keys[slot::len(SLOTS)] if not (WORK / key / 'result.json').exists()]
               for slot in SLOTS]
    with ThreadPoolExecutor(max_workers=len(SLOTS)) as pool:
        jobs = {pool.submit(worker, slot, pending[slot]) for slot in SLOTS if pending[slot]}
        try:
            while jobs:
                done, jobs = wait(jobs, timeout=queue.CHECKPOINT_POLL, return_when=FIRST_COMPLETED)
                for job in done:
                    job.result()
                publish(keys)
        except BaseException:
            run.PAUSED.set()
            raise
    publish(keys)


def status(plan=None):
    plan = plan or read(CAPTURE)
    indexes = read(WORK / 'verified-index.json', {})
    results = {}
    for key in plan['keys']:
        work = WORK / key
        result = read(work / 'result.json', {})
        results[key] = {'stage': result.get('stage', 'pending'), 'reason': result.get('reason'),
                        'image_requests': sum((work / f'{role}-request.json').is_file() for role in receipt.ROLES),
                        'luna_requests': int((work / 'sprite-review-request.json').is_file()),
                        'published': bare(key) in indexes}
    return {'capture_sha256': digest(CAPTURE), 'unit': UNIT + '.service',
            **read(run.STATUS, {}), 'cohort': len(results),
            'finished': sum(row['stage'] not in (*receipt.ROLES, 'pending') for row in results.values()),
            'passed': sum(row['stage'] == 'verified' for row in results.values()),
            'held': sum(row['stage'].endswith('hold') for row in results.values()),
            'published': len(indexes), 'source_requests': sum(row['image_requests'] for row in results.values()),
            'luna_requests': sum(row['luna_requests'] for row in results.values()), 'results': results}


def service_definition(plan, expected):
    unit = progress.service_definition(plan, expected).replace('merc generation', 'thrall generation')
    if not BOUNDED:
        unit = unit.replace(f'run {expected}', f'--bulk run {expected}')
    return unit


def preflight(expected):
    plan = check_plan(expected)
    if any(os.environ.get(key) for key in WORKER_KEYS):
        raise ValueError('A paid key or nested thread is present in the service environment')
    run.dependency_preflight()
    meter = queue.read_snapshot()
    try:
        run.weekly_window(meter)
    except queue.quota.QuotaExhausted:
        pass  # The service will preserve the official wait without a draw.
    print(json.dumps({'quota': meter, 'validated_keys': len(plan['keys']),
                      'review_profile': PROFILE, 'paid_variables': 'unset'}))


def start(expected):
    assert_drained()
    plan = check_plan(expected)
    proof = RUN / 'preflight.json'
    if not proof.is_file():
        result = subprocess.run([*run.systemd_options(plan['service_environment']), '--pipe', '--wait',
            '--collect', '--quiet', '--property=RuntimeMaxSec=90s', '/usr/bin/python3', str(SCRIPT),
            *([] if BOUNDED else ['--bulk']), 'preflight', expected], capture_output=True, text=True, check=True)
        lines = [json.loads(line) for line in result.stdout.splitlines()]
        once(proof, {'capture_sha256': expected, 'checks': lines, 'at': trial.timestamp()})
    elif read(proof)['capture_sha256'] != expected:
        raise ValueError('The worker preflight is bound to a different capture')
    with TemporaryDirectory() as scratch:
        unit = Path(scratch) / (UNIT + '.service')
        unit.write_text(service_definition(plan, expected))
        subprocess.run(['systemd-analyze', '--user', 'verify', unit], check=True)
    run.start(expected)


def supervise(expected):
    check_plan(expected)
    code = progress.supervise(expected)
    if read(run.STATUS, {}).get('state') == 'complete':
        result = status()
        if (result['finished'] != result['cohort'] or result['published'] != result['passed']
                or BOUNDED and (result['source_requests'] > 16 or result['luna_requests'] > 8)):
            raise ValueError('Completion, publication or request budget requires reconciliation')
        if not (RUN / 'finished.json').exists():
            once(RUN / 'finished.json', {'at': trial.timestamp(), **result})
    return code


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bulk', action='store_true')
    parser.add_argument('action', choices=('capture', 'preflight', 'start', 'run', 'status'))
    parser.add_argument('sha256', nargs='?')
    args = parser.parse_args()
    configure(BULK_RUN if args.bulk else PILOT_RUN,
              'airaider-e0508-thrall-production-v1' if args.bulk else PILOT_UNIT, not args.bulk)
    if args.action == 'capture':
        if args.bulk and not args.sha256:
            parser.error('Provide the coordinator-approved pilot result sha256')
        return capture(args.sha256)
    if args.action == 'status':
        print(json.dumps(status(), indent=2))
        return 0
    if not args.sha256:
        parser.error('Provide the exact capture sha256')
    return {'preflight': preflight, 'start': start, 'run': supervise}[args.action](args.sha256)


if __name__ == '__main__':
    raise SystemExit(main())
