#!/usr/bin/env python3
"""Run the untouched merc IDs on the reviewed E-0501 renderer."""

import argparse
from contextlib import contextmanager
import fcntl
from importlib import import_module
import json
from pathlib import Path
import shutil
import sys
from time import sleep, time

sys.dont_write_bytecode = True
SCRIPT = Path(__file__).resolve()
HERE = SCRIPT.parent
REPO = HERE.parents[1]


def experiment(number):
    return next(HERE.parent.glob(f'E-{number}-*'))


PREVIOUS = experiment('0499')
sys.path.insert(0, str(PREVIOUS))
queue = import_module('merc-resume')
reader = queue.receipt
art = queue.art
read, digest, hashes, claim = queue.read, queue.digest, queue.hashes, queue.claim
RUN = (HERE / 'raw/vignette-v1').resolve()
RUNTIME = RUN / 'runtime'
CAPTURE = RUN / 'capture.json'
PREFIX = 'airaider-e0505-merc-vignette-v1-w'
OLD_WINDOW = (PREVIOUS / 'raw/merc-v2/window-1').resolve()
OLD_TERMINAL_SHA = 'c554a321abe3d54c87f9d341c1334b9394c775b88735d23aea95bf90c04f7735'
OLD_REARM_SHA = 'b9660d4941076fa27d74ab96b02fcab1ba8c27c139da8bdeebde9bd6d15903e7'
REVIEWED = experiment('0501') / 'raw/render-v5/index.json'
REVIEWED_SHA = '6ac367467ba6007b487be7bed397b6d8563ef933d902d2c173c0446549c6ae7a'
PILOT = experiment('0502') / 'raw/vignette-pilot-v1/fencing'
PILOT_ID = 'catkin-man/two-handed-graceful-6'
PILOT_SHA = 'f8da93b34b28caa0df805d0ee80f480ba84132ac3801867fabb07c8047182b5c6a531109d377bf6e'
# Hash of the accepted fencing PNG, distinct from the E-0502 pilot plan.
PILOT_SHA = 'f8da93b34b28caa0df805d0ee80f480ba84132ac3801867fabb07c8047182b5b'
SLOTS = Path.home() / 'airaider-data/art-image-slots'
original_prepare = queue.prepare_look
original_look = queue.look


def previous_evidence():
    paths = [OLD_WINDOW / 'finished.json', OLD_WINDOW.parent / 'stop', PREVIOUS / 'merc-cohort.json',
             PREVIOUS / 'merc-rearm.json', *(PILOT / name for name in
             ('spec.json', 'concept.json', 'splash-prompt.txt', 'splash-request.json', 'splash-outcome.json',
              'splash.png', 'combined-review.json'))]
    actual = hashes(REPO, (str(path.relative_to(REPO)) for path in paths if path.is_relative_to(REPO)))
    actual.update(hashes(Path('/'), (str(path) for path in paths if not path.is_relative_to(REPO))))
    expected = {OLD_WINDOW / 'finished.json': OLD_TERMINAL_SHA,
                PREVIOUS / 'merc-cohort.json': queue.V1_CAPTURE_SHA,
                PREVIOUS / 'merc-rearm.json': OLD_REARM_SHA, PILOT / 'splash.png': PILOT_SHA}
    for path, sha in expected.items():
        if digest(path) != sha:
            raise ValueError(f'Retained production or pilot evidence changed: {path}')
    old = read(OLD_WINDOW / 'finished.json')
    if (old['next'] is not None or old['counts']['unstarted'] != 1691
            or read(PILOT / 'concept.json')['id'] != PILOT_ID
            or read(PILOT / 'splash-outcome.json')['sha256']['splash.png'] != PILOT_SHA):
        raise ValueError('Prior terminal or pilot is outside the authorized inventory')
    return actual


def check_stopped():
    for unit in (queue.old_checkpoint.UNIT, 'airaider-e0499-merc-w1.service',
                 'airaider-e0499-merc-v2-w1.service'):
        if queue.old_checkpoint.unit_state(unit).get('ActiveState') not in ('inactive', 'failed'):
            raise ValueError(f'{unit} is still running')
    if not (queue.trial.PRODUCTION / 'pause').is_file() or not (OLD_WINDOW.parent / 'stop').is_file():
        raise ValueError('The earlier queues must stay stopped')


def untouched(remote):
    old = read(OLD_WINDOW / 'finished.json')
    pending = read(PREVIOUS / 'merc-cohort.json')['pending']
    attempted = {key for key in pending if reader.exists(OLD_WINDOW / key)}
    if old['pending'] != pending or attempted != set(old['outcomes']) or len(attempted) != 55:
        raise ValueError('Previous claim directories disagree with the terminal receipt')
    historical = [key for key in pending if key not in attempted]
    if len(historical) != 1691 or len(set(historical)) != 1691 or PILOT_ID not in historical:
        raise ValueError('Expected 1,690 untouched looks and the retained E-0502 fencing splash')
    installed, catalog = queue.live_state()
    registered = {**installed, **remote}
    for key in historical:
        if (reader.exists(queue.ORIGINAL / key) or reader.exists(queue.V1 / 'window-1' / key)
                or queue.occupied(key, registered, catalog)):
            raise ValueError(f'{key}: previous production, installed row or media overlaps')
        queue.quiet_archives(key)
        if not catalog[key]['vignette'].strip() or not catalog[key]['action'].strip():
            raise ValueError(f'{key}: reviewed concept needs both vignette and pose')
    return [key for key in historical if key != PILOT_ID]


def capture():
    check_stopped()
    prior = previous_evidence()
    previous_capture = read(PREVIOUS / 'merc-cohort.json')
    verified = queue.code_manifest(queue.original_plan())
    expected = read(PREVIOUS / 'merc-rearm.json')['code_sha256']
    if verified != expected or digest(REVIEWED) != REVIEWED_SHA:
        raise ValueError('The previous controller or independent renderer audit changed')
    code = {**verified, str(SCRIPT.relative_to(REPO)): digest(SCRIPT)}
    remote = queue.checkpoint.remote_registry(queue.checkpoint.remote_tip())
    keys = untouched(remote)
    reviewed = {row['id']: row for row in read(REVIEWED) if row['kind'] == 'merc'}
    reviewed = {key: reviewed[key] for key in keys}
    meter = queue.read_snapshot()
    queue.account_window(meter, previous_capture['weekly_resets_at'])
    RUN.mkdir(parents=True, exist_ok=False)
    art.RUNTIME = RUNTIME
    snapshot = art.snapshot()
    if snapshot['v6/tools/merc-looks/looks.json'] != '11dd96a5fa0e670d4c63338d2586d6528b2a40c50c9b86bb83d9fdae9156829e':
        raise ValueError('The frozen merc catalog differs from the reviewed catalog')
    shutil.copyfile(REVIEWED, RUN / 'reviewed-render-index.json')
    plan = {
        'checkout': queue.command('git', 'rev-parse', 'HEAD').strip(),
        'prior_evidence_sha256': prior, 'pending': keys, 'original_refusals': {},
        'retained_pilot': PILOT_ID, 'maximum_unique_image_roles': len(keys) * 2,
        'maximum_combined_luna_reads': len(keys), 'reviewed_preparations': reviewed,
        'reviewed_index_sha256': REVIEWED_SHA, 'snapshot_sha256': snapshot, 'code_sha256': code,
        'first_daily_reset': previous_capture['first_daily_reset'], 'first_earliest_epoch': int(time()) + 120,
        'weekly_resets_at': previous_capture['weekly_resets_at'], 'preflight_quota': meter,
    }
    claim(CAPTURE, plan)
    return plan


def check_capture(plan_sha):
    plan = read(CAPTURE)
    if (digest(CAPTURE) != plan_sha or previous_evidence() != plan['prior_evidence_sha256']
            or digest(RUN / 'reviewed-render-index.json') != plan['reviewed_index_sha256']
            or hashes(RUNTIME, plan['snapshot_sha256']) != plan['snapshot_sha256']
            or hashes(REPO, plan['code_sha256']) != plan['code_sha256']
            or len(plan['pending']) != len(set(plan['pending'])) or len(plan['pending']) != 1690
            or PILOT_ID in plan['pending'] or plan['maximum_unique_image_roles'] != 3380
            or plan['maximum_combined_luna_reads'] != 1690
            or set(plan['pending']) != set(plan['reviewed_preparations'])):
        raise ValueError('The frozen vignette capture or its retained evidence changed')
    queue.account_window(plan['preflight_quota'], plan['weekly_resets_at'])
    return plan, plan


def validate_prepared(key, work, inputs, expected):
    spec = read(work / 'spec.json')
    concept = read(work / 'concept.json')
    vignette = concept['vignette']
    pose = spec['poses']['splash']
    if (concept['id'] != key or not vignette.strip() or spec['vignette'] != vignette.strip()
            or not pose.strip() or pose != concept['action'] or vignette in pose
            or inputs['spec.json'] != expected['specSha256']
            or inputs['concept.json'] != expected['conceptSha256']
            or inputs['splash-prompt.txt'] != expected['splashSha256']
            or inputs['sheet-prompt.txt'] != expected['sheetSha256']):
        raise ValueError(f'{key}: prepared pose, vignette or prompt differs from the reviewed version')


def prepare_look(key, work, carry, plan):
    if reader.exists(OLD_WINDOW / key) or key == PILOT_ID:
        raise ValueError(f'{key}: prior art evidence cannot enter the first-attempt queue')
    inputs = original_prepare(key, work, carry, plan)
    validate_prepared(key, work, inputs, plan['reviewed_preparations'][key])
    return inputs


@contextmanager
def image_slot(size=3):
    SLOTS.mkdir(parents=True, exist_ok=True)
    while not queue.stop_requested():
        for number in range(size):
            with (SLOTS / f'slot-{number}.lock').open('a') as lock:
                try:
                    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    continue
                yield True
                return
        sleep(0.5)
    yield False


def look(key, directory, window, plan, remote, operator, weekly_reset):
    with image_slot() as slot:
        if not slot:
            return 'unstarted'
        result = original_look(key, directory, window, plan, remote, operator, weekly_reset)
        if result in ('source hold', 'blocked'):
            for role in queue.ROLES:
                work = directory / key
                log = work / f'{role}-worker.log'
                if log.is_file() and 'moderation_blocked' in log.read_text(errors='replace'):
                    queue.producer.STOP.set()
                    claim(work / 'provider-moderation-hold.json',
                          {'role': role, 'worker_log_sha256': digest(log), 'at': queue.trial.timestamp()})
                    return 'blocked'
        return result


def configure_queue():
    # Reuse the tested receipt, finite-timer and media-first code with new input roots.
    queue.RUN, queue.RUNTIME, queue.CAPTURE = RUN, RUNTIME, CAPTURE
    queue.FROZEN_TOOLS = RUNTIME / 'v6/tools/merc-looks'
    queue.UNIT_PREFIX = PREFIX
    queue.check_capture, queue.prepare_look, queue.look = check_capture, prepare_look, look
    queue.__file__ = str(SCRIPT)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'arm', 'run', 'status'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('number', nargs='?', type=int)
    parser.add_argument('window_sha', nargs='?')
    args = parser.parse_args()
    if args.action == 'status':
        windows = {}
        for directory in sorted(RUN.glob('window-*')):
            window = read(directory / 'window.json')
            windows[directory.name] = {name: read(directory / f'{name}.json', {})
                                       for name in ('armed', 'started', 'finished')}
            finished = windows[directory.name]['finished']
            windows[directory.name]['files'] = queue.file_counts(directory, window)
            if finished:
                finished.pop('outcomes')
                finished['pending'] = len(finished['pending'])
                if finished['next']:
                    finished['next'] = {k: v for k, v in finished['next'].items() if k not in ('keys', 'carry')}
        print(json.dumps({'captured': len(read(CAPTURE).get('pending', [])), 'windows': windows}, indent=2))
        return 0
    try:
        with (queue.trial.PRODUCTION / 'cohort.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            check_stopped()
            if args.action == 'prepare':
                plan = capture()
                print(json.dumps({'plan_sha256': digest(CAPTURE), 'pending': len(plan['pending']),
                                  'roles': plan['maximum_unique_image_roles'], 'preflight': plan['preflight_quota']}))
                return 0
            configure_queue()
            if args.action == 'arm':
                plan, _ = check_capture(args.plan_sha)
                queue.arm(queue.initial_window(plan), args.plan_sha)
                return 0
            return queue.run(args.plan_sha, args.number, args.window_sha)
    except queue.FAILURES as error:
        parser.exit(75, f'{error}\n')


if __name__ == '__main__':
    raise SystemExit(main())
