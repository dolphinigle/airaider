#!/usr/bin/env python3
"""Continue E-0505 with two merc slots and one reserved thrall slot."""

import argparse
import fcntl
from importlib import import_module
import json
from pathlib import Path
from time import time

legacy = import_module('merc-vignette')
queue, reader = legacy.queue, legacy.reader
read, digest, hashes, claim = legacy.read, legacy.digest, legacy.hashes, legacy.claim
SCRIPT = Path(__file__).resolve()
REPO = legacy.REPO
RUN = legacy.RUN.with_name('vignette-v2-fair')
CAPTURE = RUN / 'capture.json'
PRIOR_SHA = '5033ff7e40b7fa6da810fa42fbd7199faaa3a8d43dfe44a97fe776982a1610ad'
PRIOR_WINDOW = legacy.RUN / 'window-1'
PRIOR_UNIT = legacy.PREFIX + '1'
PREFIX = 'airaider-e0505-merc-vignette-v2-fair-w'


def drain():
    """Let the old service finish admitted roles and flush publication."""
    legacy.check_capture(PRIOR_SHA)
    state = queue.old_checkpoint.unit_state(PRIOR_UNIT + '.service')
    if state.get('ActiveState') != 'active' or (PRIOR_WINDOW / 'finished.json').exists():
        raise ValueError('The original E-0505 service is no longer running')
    if state.get('InvocationID') != read(PRIOR_WINDOW / 'started.json')['invocation']:
        raise ValueError('The original E-0505 invocation changed')
    claim(legacy.RUN / 'stop', {'at': queue.trial.timestamp(),
          'reason': 'Reserve one shared worker slot for thralls after in-flight merc work drains.'})


def classify(window, finished, directory):
    """Keep only never-started IDs and proven deferred work from the stopped run."""
    keys = window['keys']
    outcomes = finished['outcomes']
    attempted = {key for key in keys if reader.exists(directory / key)}
    if (finished['pending'] != keys or attempted != set(outcomes)
            or finished['counts']['unstarted'] != len(keys) - len(attempted)
            or not set(outcomes.values()) <= {'verified', 'sprite hold', 'source hold', 'existing art', 'deferred'}):
        raise ValueError('Previous claims are unresolved or differ from the terminal record')
    carry = {}
    for key in keys:
        if key in outcomes and read(directory / key / 'result.json')['stage'] != outcomes[key]:
            raise ValueError(f'{key}: prior result disagrees with the terminal record')
        if outcomes.get(key) == 'deferred':
            proof = reader.partial(directory / key, key, queue.CACHE_ROOTS)
            if proof['refusal'] is not None:
                raise ValueError(f'{key}: a daily refusal requires its own natural reset proof')
            carry[key] = {'window': 0, 'proof': proof}
    pending = list(carry) + [key for key in keys if key not in attempted]
    return pending, carry


def unit_state(unit):
    fields = queue.command('systemctl', '--user', 'show', unit, '-p', 'ActiveState', '-p', 'MainPID', '-p', 'SubState')
    return dict(line.split('=', 1) for line in fields.splitlines())


def prior_state():
    state = unit_state(PRIOR_UNIT + '.service')
    timer = unit_state(PRIOR_UNIT + '.timer')
    if (state.get('ActiveState') not in ('inactive', 'failed') or state.get('MainPID') != '0'
            or timer.get('SubState') == 'waiting'):
        raise ValueError('The original E-0505 window is still running or scheduled')
    original, _ = legacy.check_capture(PRIOR_SHA)
    window = read(PRIOR_WINDOW / 'window.json')
    finished = read(PRIOR_WINDOW / 'finished.json')
    started = read(PRIOR_WINDOW / 'started.json')
    stop = read(legacy.RUN / 'stop')
    if (window != queue.initial_window(original) or window['number'] != 1
            or finished['plan_sha256'] != PRIOR_SHA or started['plan_sha256'] != PRIOR_SHA
            or finished['invocation'] != started['invocation']
            or finished['window_sha256'] != digest(PRIOR_WINDOW / 'window.json')
            or finished['state'] != 'blocked' or finished['error'] != 'The operator stopped the continuation'
            or finished['next'] is not None or set(stop) != {'at', 'reason'}
            or reader.epoch(stop['at']) > reader.epoch(finished['at'])
            or any(legacy.RUN.glob('window-[2-9]'))):
        raise ValueError('Expected the terminal graceful stop from the first E-0505 daily window')
    queue.account_window(finished['quota_after'], original['weekly_resets_at'])
    evidence = hashes(legacy.RUN, ('stop', 'capture.json', 'window-1/window.json',
                                    'window-1/started.json', 'window-1/finished.json'))
    return original, window, finished, evidence


def capture():
    original, window, finished, evidence = prior_state()
    pending, carry = classify(window, finished, PRIOR_WINDOW)
    if not pending or (RUN / 'stop').exists():
        raise ValueError('No additional E-0505 work can be captured')
    meter = queue.read_snapshot()
    queue.account_window(meter, original['weekly_resets_at'])
    scheduled = int(time()) + 25
    if scheduled >= original['weekly_resets_at']:
        raise ValueError('The same weekly subscription window ends before this continuation')
    RUN.mkdir(parents=True, exist_ok=False)
    plan = {
        **original,
        'prior_window_sha256': evidence, 'first_earliest_epoch': scheduled, 'first_carry': carry,
        'preflight_quota': meter, 'pending': pending, 'worker_slots': [0, 1],
        'maximum_unique_image_roles': 2 * len(pending) - sum(
            len(row['proof']['completed_roles']) for row in carry.values()),
        'maximum_combined_luna_reads': len(pending),
        'reviewed_preparations': {key: original['reviewed_preparations'][key] for key in pending},
        'code_sha256': {**original['code_sha256'], str(SCRIPT.relative_to(REPO)): digest(SCRIPT)},
    }
    claim(CAPTURE, plan)
    return plan


def check_capture(plan_sha):
    plan = read(CAPTURE)
    original, _, finished, evidence = prior_state()
    if (digest(CAPTURE) != plan_sha or evidence != plan['prior_window_sha256']
            or hashes(REPO, plan['code_sha256']) != plan['code_sha256']
            or plan['snapshot_sha256'] != original['snapshot_sha256']
            or plan['worker_slots'] != [0, 1] or not set(plan['pending']) <= set(original['pending'])
            or len(plan['pending']) != len(set(plan['pending']))
            or set(plan['first_carry']) != {key for key, stage in finished['outcomes'].items() if stage == 'deferred'}
            or not plan['pending']):
        raise ValueError('The frozen fair continuation or previous evidence changed')
    queue.account_window(plan['preflight_quota'], plan['weekly_resets_at'])
    return plan, plan


base_initial = queue.initial_window


def initial_window(plan):
    if 'first_carry' not in plan:
        return base_initial(plan)
    return {'number': 1, 'reset': plan['first_daily_reset'], 'earliest': plan['first_earliest_epoch'],
            'keys': plan['pending'], 'carry': plan['first_carry']}


def prepare_look(key, work, carry, plan):
    if carry and carry['window'] == 0:
        inputs = reader.carry(PRIOR_WINDOW / key, work, key, carry['proof'], queue.CACHE_ROOTS)
        legacy.validate_prepared(key, work, inputs, plan['reviewed_preparations'][key])
        return inputs
    if reader.exists(PRIOR_WINDOW / key) and key not in plan['first_carry']:
        raise ValueError(f'{key}: prior production evidence needs reconciliation')
    return legacy.prepare_look(key, work, carry, plan)


def configure_queue():
    legacy.configure_queue()
    image_slot = legacy.image_slot
    legacy.image_slot = lambda: image_slot(size=2)
    queue.WORKERS = 2
    queue.RUN, queue.CAPTURE, queue.UNIT_PREFIX = RUN, CAPTURE, PREFIX
    queue.__file__ = str(SCRIPT)
    queue.check_capture, queue.prepare_look, queue.initial_window = check_capture, prepare_look, initial_window


def status():
    result = {}
    for directory in sorted(RUN.glob('window-*')):
        window = read(directory / 'window.json')
        finished = read(directory / 'finished.json', {})
        if finished:
            finished['pending'] = len(finished['pending'])
            if finished['next']:
                finished['next'] = {k: v for k, v in finished['next'].items() if k not in ('keys', 'carry')}
            finished.pop('outcomes')
        result[directory.name] = {
            'started': read(directory / 'started.json', {}), 'finished': finished,
            'files': queue.file_counts(directory, window),
            'publication': read(directory / 'publication.json', {}),
        }
    print(json.dumps(result, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('drain', 'prepare', 'arm', 'run', 'status'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('number', nargs='?', type=int)
    parser.add_argument('window_sha', nargs='?')
    args = parser.parse_args()
    try:
        if args.action == 'drain':
            drain()
            return 0
        if args.action == 'status':
            status()
            return 0
        with (queue.trial.PRODUCTION / 'cohort.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if args.action == 'prepare':
                plan = capture()
                print(json.dumps({'capture_sha256': digest(CAPTURE), 'pending': len(plan['pending']),
                                  'carried': len(plan['first_carry']), 'workers': plan['worker_slots'],
                                  'remaining_roles': plan['maximum_unique_image_roles']}))
                return 0
            configure_queue()
            if args.action == 'arm':
                plan, _ = check_capture(args.plan_sha)
                queue.arm(initial_window(plan), args.plan_sha)
                return 0
            return queue.run(args.plan_sha, args.number, args.window_sha)
    except queue.FAILURES as error:
        parser.exit(75, f'{error}\n')


if __name__ == '__main__':
    raise SystemExit(main())
