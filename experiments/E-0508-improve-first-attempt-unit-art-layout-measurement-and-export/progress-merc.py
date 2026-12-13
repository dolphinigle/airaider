"""Supervise the four-worker merc queue by actual receipt progress."""

import argparse
from contextlib import ExitStack, redirect_stdout
import fcntl
from io import StringIO
from importlib import import_module
import json
import os
from pathlib import Path
import shutil
import socket
import subprocess
import sys
from threading import Event, Thread
from time import monotonic, sleep, time
from types import SimpleNamespace

policy = import_module('parallel-merc')
run, pilot, trial = policy.run, policy.pilot, policy.trial
read, digest, once = policy.read, policy.digest, policy.once
SCRIPT = Path(__file__).resolve()
PREVIOUS, PREVIOUS_UNIT = policy.RUN, policy.UNIT + '.service'
PREVIOUS_SHA = '8d7d152cc777f25d510f9aac34afa6b026816106a4c91d6afcd80c290a7d7756'
RUN = PREVIOUS.with_name('fresh-production-v7')
CAPTURE = RUN / 'capture.json'
UNIT = 'airaider-e0508-merc-continuation-v7'
SLOTS = (0, 1, 2, 3)
PROGRESS_TIMEOUT = 22 * 60
PROGRESS_POLL = 20
PHASE = policy.base.phase
SERVICE_DEFINITION = run.service_definition
PUBLISH = policy.base.publish
CHECKPOINT_COMMAND = run.checkpoint.run


def capture():
    parent = policy.check_plan(PREVIOUS_SHA)
    pilot.stopped_units()
    path = str(SCRIPT.relative_to(pilot.REPO))
    if SCRIPT.read_bytes() != subprocess.check_output(['git', 'show', f'HEAD:{path}'], cwd=pilot.REPO):
        raise ValueError('Commit the progress recovery policy before capture')
    if (policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'active'
            or (PREVIOUS / 'stop').exists()):
        raise ValueError('The preceding four-worker queue is not available for handover')
    RUN.mkdir(exist_ok=False)
    plan = {**parent, 'slots': {'merc': list(SLOTS)}, 'code_sha256': {**parent['code_sha256'], path: digest(SCRIPT)},
            'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': trial.timestamp()}
    once(CAPTURE, plan)
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'cohort': len(plan['keys']),
                      'slots': list(SLOTS), 'reused_work': str(run.WORK)}), flush=True)


def old_stopped():
    state = policy.service_state(PREVIOUS_UNIT)
    if (state.get('ActiveState') != 'inactive' or state.get('UnitFileState') != 'disabled'
            or read(PREVIOUS / 'stop', {}).get('next_capture_sha256') != digest(CAPTURE)):
        raise ValueError('The four-worker service has not retired to this capture')


def handover(expected):
    plan = policy.check_plan(expected)
    pilot.stopped_units()
    sealed = RUN / 'handover.json'
    if sealed.exists():
        old_stopped()
        if read(sealed)['capture_sha256'] != expected:
            raise ValueError('The handover refers to another capture')
        return
    stop = PREVIOUS / 'stop'
    if not stop.exists():
        once(stop, {'at': trial.timestamp(), 'reason': 'Preserve current receipts for the progress recovery handover',
                    'next_capture_sha256': expected})
    elif read(stop).get('next_capture_sha256') != expected:
        raise ValueError('The preceding queue was separately stopped')
    deadline = time() + 25*60
    while policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'inactive':
        if time() >= deadline:
            raise RuntimeError('The four-worker service has not drained')
        sleep(2)
    subprocess.run(['systemctl', '--user', 'disable', PREVIOUS_UNIT], check=True)
    old_stopped()
    with ExitStack() as stack:
        for lock in (trial.PRODUCTION / 'cohort.lock',
                     *(pilot.SLOTS / f'slot-{slot}.lock' for slot in SLOTS)):
            fcntl.flock(stack.enter_context(lock.open('a')), fcntl.LOCK_EX | fcntl.LOCK_NB)
        inventory = {}
        for key in plan['keys']:
            work = run.WORK / key
            if not work.exists():
                continue
            names = ('result.json', 'sprite-review-request.json', 'sprite-read.json',
                     *(f'{role}-{name}.json' for role in run.receipt.ROLES for name in ('request', 'outcome')))
            inventory[key] = {name: digest(work / name) for name in names if (work / name).is_file()}
        pending = len(plan['keys']) - len(inventory)
        quota = PREVIOUS / 'official-wait.json'
        if quota.exists():
            shutil.copyfile(quota, RUN / quota.name)
        once(sealed, {'at': trial.timestamp(), 'capture_sha256': expected, 'untouched': pending,
                      'previous_stop_sha256': digest(stop), 'previous_status': read(PREVIOUS / 'status.json'),
                      'official_wait_sha256': digest(quota) if quota.exists() else None, 'receipts': inventory})
    print(json.dumps({'handover_sha256': digest(sealed), 'untouched': pending,
                      'existing_work': len(inventory)}), flush=True)


def code_check(runtime, work):
    # Run the unchanged frozen code gate with its alpha exception classified.
    sys.path.insert(0, str(runtime / pilot.tool_path('merc')))
    import alpha_export
    import sprite_review

    canonicalize = alpha_export.canonicalize_alpha

    def validate_alpha(prefix):
        target = prefix.parent / 'u-splash.webp'
        with alpha_export.Image.open(target) as image:
            low, high = image.getchannel('A').getextrema()
        if (low, high) != (0, 254):
            raise alpha_export.CutoutAlphaError(
                f'Splash crop alpha range {low}..{high} fails its delivery gate'
            )
        try:
            return canonicalize(prefix)
        except ValueError as error:
            if str(error) != 'Derived export does not match the exact left crop of the native splash':
                raise
            raise alpha_export.CutoutAlphaError(str(error)) from error

    alpha_export.canonicalize_alpha = validate_alpha
    try:
        return sprite_review.run(work, True)
    except (sprite_review.ReviewHold, alpha_export.CutoutAlphaError) as error:
        print(str(error), file=sys.stderr)
        return os.EX_DATAERR


def phase(work, name, command):
    if name == 'sprite-code':
        command = [sys.executable, SCRIPT, 'code-check', policy.RUNTIME, work]
    return PHASE(work, name, command)


def checkpoint_command(*args, timeout=300, **kwargs):
    return CHECKPOINT_COMMAND(*args, timeout=600 if timeout is None else timeout, **kwargs)


def publication_lock(lock, flags):
    deadline = monotonic() + 120
    while True:
        try:
            return fcntl.flock(lock, flags | fcntl.LOCK_NB)
        except BlockingIOError:
            if monotonic() >= deadline:
                raise RuntimeError('Media checkpoint lock was busy for two minutes') from None
            sleep(1)


def publish(*args, **kwargs):
    try:
        return PUBLISH(*args, **kwargs)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError):
        # Drain active worker phases before the supervisor retries publication.
        run.PAUSED.set()
        raise


ACTIVITY = {
    'claimed.json': 'claim',
    'splash-request.json': 'source request', 'sheet-request.json': 'source request',
    'splash-outcome.json': 'source outcome', 'sheet-outcome.json': 'source outcome',
    'sprite-review-request.json': 'vision request', 'sprite-read.json': 'vision receipt',
    'result.json': 'look outcome',
}


def progress(keys):
    latest = {}
    for key in keys:
        directory = run.WORK / key
        if not directory.is_dir():
            continue
        for item, kind in ACTIVITY.items():
            path = directory / item
            try:
                at = path.stat().st_mtime
            except FileNotFoundError:
                continue
            if at > latest.get(kind, {}).get('epoch', 0):
                latest[kind] = {'epoch': at, 'look': key, 'file': item}
    publication = run.WORK / 'publication.json'
    if publication.is_file():
        latest['publication'] = {'epoch': publication.stat().st_mtime, 'file': publication.name}
    return latest


def stale_deadline(latest, started):
    return max([started, *(value['epoch'] for value in latest.values())]) + PROGRESS_TIMEOUT


def explicit_wait(state, now):
    if state.get('state') in ('daily image quota wait', 'weekly quota wait'):
        return state.get('resumes_at', 0) + 60 >= now
    if state.get('next_retry_epoch', 0) + 60 < now:
        return False
    if state.get('state') == 'subscription access wait':
        return True
    error = state.get('error', '')
    return state.get('state') == 'blocked on prerequisite' and error.startswith((
        'Working disk reserve reached', 'Captured source, procedure or cohort changed',
        'The four-worker capture or inherited frozen inputs changed',
        'Media checkpoint procedure changed', 'The validated handover is missing',
    ))


def notify(text):
    address = os.environ.get('NOTIFY_SOCKET')
    if address:
        if address.startswith('@'):
            address = chr(0) + address[1:]
        with socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM) as sock:
            sock.sendto(text.encode(), address)


def watch(keys, stopped):
    started = time()
    while not stopped.wait(PROGRESS_POLL):
        if run.operator_stop():
            return
        now = time()
        state = read(run.STATUS, {})
        latest = progress(keys)
        deadline = stale_deadline(latest, started)
        waiting = explicit_wait(state, now)
        run.producer.marker(RUN / 'progress.json', {'observed_epoch': now, 'latest': latest,
                                                   'stall_deadline_epoch': deadline,
                                                   'stalled': now >= deadline,
                                                   'explicit_wait': waiting})
        if now >= deadline and not waiting:
            run.set_status('progress restart wait',
                           error='No new claim, request, receipt or publication within the progress bound.'
                                 + (f" Last blocker: {state['error']}" if state.get('error') else ''),
                           next_retry_epoch=now+60)
            notify('WATCHDOG=trigger')
            return
        notify('WATCHDOG=1')


def service_definition(plan, expected):
    unit = SERVICE_DEFINITION(plan, expected)
    return unit.replace('Type=exec\n', 'Type=exec\nWatchdogSec=25min\nLimitCORE=0\n', 1)


def supervise(expected):
    plan = read(CAPTURE)
    stopped = Event()
    watcher = Thread(target=watch, args=(plan['keys'], stopped), daemon=True)
    watcher.start()
    try:
        return run.supervise(expected)
    finally:
        stopped.set()
        watcher.join()


def status():
    output = StringIO()
    with redirect_stdout(output):
        run.status()
    status_data = json.loads(output.getvalue())
    status_data['progress'] = read(RUN / 'progress.json', {})
    print(json.dumps(status_data, indent=2))


def configure():
    policy.PREVIOUS, policy.PREVIOUS_UNIT, policy.PREVIOUS_SHA = PREVIOUS, PREVIOUS_UNIT, PREVIOUS_SHA
    policy.RUN, policy.CAPTURE, policy.UNIT = RUN, CAPTURE, UNIT
    policy.SCRIPT, policy.SLOTS, policy.old_stopped = SCRIPT, SLOTS, old_stopped
    policy.base.phase = phase
    policy.base.publish = publish
    run.checkpoint.run = checkpoint_command
    run.queue.publish.fcntl = SimpleNamespace(flock=publication_lock, LOCK_EX=fcntl.LOCK_EX)
    policy.configure()
    run.service_definition = service_definition


def main():
    if len(sys.argv) == 4 and sys.argv[1] == 'code-check':
        return code_check(Path(sys.argv[2]), Path(sys.argv[3]))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('capture', 'start', 'run', 'status'))
    parser.add_argument('capture_sha256', nargs='?')
    args = parser.parse_args()
    if args.action == 'capture':
        return capture()
    configure()
    if args.action == 'status':
        return status()
    if not args.capture_sha256:
        parser.error('start and run require the exact capture hash')
    if args.action == 'start':
        handover(args.capture_sha256)
        return run.start(args.capture_sha256)
    return supervise(args.capture_sha256)


if __name__ == '__main__':
    raise SystemExit(main())
