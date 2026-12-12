"""Run the existing receipt-resuming merc queue with four exclusive workers."""

from concurrent.futures import ThreadPoolExecutor, wait
from contextlib import ExitStack
import fcntl
from importlib import import_module
import json
from pathlib import Path
import shutil
import subprocess
import sys
from time import sleep, time

run = import_module('continue-merc')
base, pilot, queue, trial = run.base, run.pilot, run.queue, run.trial
read, digest, hashes, once = run.read, run.digest, run.hashes, run.once
SCRIPT = Path(__file__).resolve()
PREVIOUS, PREVIOUS_UNIT = run.RUN, run.UNIT + '.service'
PREVIOUS_SHA = '3bd2c5b2a87104a4b34dc792ddde6c7e182a56f01c36f82c8ad4e2d3829aa2ab'
RUN = PREVIOUS.with_name('fresh-production-v6')
CAPTURE = RUN / 'capture.json'
RUNTIME = PREVIOUS / 'runtime'
UNIT = 'airaider-e0508-merc-continuation-v6'
SLOTS = (0, 1, 2, 3)
previous_check = run.check_plan


def shards(keys):
    return {slot: keys[index::len(SLOTS)] for index, slot in enumerate(SLOTS)}


def service_state(unit):
    output = subprocess.check_output(['systemctl', '--user', 'show', unit,
                                      '-p', 'ActiveState', '-p', 'UnitFileState'], text=True)
    return dict(row.split('=', 1) for row in output.splitlines())


def old_stopped():
    state = service_state(PREVIOUS_UNIT)
    if (state.get('ActiveState') != 'inactive' or state.get('UnitFileState') != 'disabled'
            or not (PREVIOUS / 'stop').is_file()):
        raise ValueError('The preceding two-worker service must be inactive, disabled and stopped')


def capture():
    plan = previous_check(PREVIOUS_SHA)
    pilot.stopped_units()
    path = str(SCRIPT.relative_to(pilot.REPO))
    if SCRIPT.read_bytes() != subprocess.check_output(['git', 'show', f'HEAD:{path}'], cwd=pilot.REPO):
        raise ValueError('Commit the scheduling policy before capture')
    if (service_state(PREVIOUS_UNIT).get('ActiveState') != 'active' or (PREVIOUS / 'stop').exists()
            or read(PREVIOUS / 'status.json', {}).get('state') != 'running'):
        raise ValueError('The two-worker queue is not running')
    RUN.mkdir(exist_ok=False)
    code = {**plan['code_sha256'], path: digest(SCRIPT)}
    once(CAPTURE, {**plan, 'slots': {'merc': list(SLOTS)}, 'code_sha256': code,
                   'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': trial.timestamp()})
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'cohort': len(plan['keys']),
                      'slots': list(SLOTS), 'reused_work': str(PREVIOUS / 'work')}), flush=True)


def check_plan(expected):
    plan = read(CAPTURE)
    previous = read(PREVIOUS / 'capture.json')
    if (digest(CAPTURE) != expected or digest(PREVIOUS / 'capture.json') != PREVIOUS_SHA
            or plan['previous_capture_sha256'] != PREVIOUS_SHA or plan['slots'] != {'merc': list(SLOTS)}
            or plan['keys'] != previous['keys'] or plan['kind'] != 'merc'
            or plan['source_sha256'] != previous['source_sha256']
            or hashes(RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(pilot.REPO, plan['code_sha256']) != plan['code_sha256']
            or hashes(pilot.REPO, plan['publication_sha256']) != plan['publication_sha256']
            or plan['renderer_index_sha256'] != base.render_hashes(('merc',))):
        raise ValueError('The four-worker capture or inherited frozen inputs changed')
    return plan


def handover(expected):
    plan = check_plan(expected)
    pilot.stopped_units()
    sealed = RUN / 'handover.json'
    if sealed.exists():
        old_stopped()
        if read(sealed)['capture_sha256'] != expected:
            raise ValueError('The handover refers to another capture')
        return
    stop = PREVIOUS / 'stop'
    if not stop.exists():
        once(stop, {'at': trial.timestamp(), 'reason': 'Drain two workers before the four-worker handover',
                    'next_capture_sha256': expected})
    elif read(stop).get('next_capture_sha256') != expected:
        raise ValueError('The preceding queue was stopped separately')
    deadline = time() + 25*60
    while service_state(PREVIOUS_UNIT).get('ActiveState') != 'inactive':
        if time() >= deadline:
            raise RuntimeError('The preceding unit has not drained')
        sleep(2)
    subprocess.run(['systemctl', '--user', 'disable', PREVIOUS_UNIT], check=True)
    old_stopped()
    with ExitStack() as stack:
        for lock in (trial.PRODUCTION / 'cohort.lock',
                     *(pilot.SLOTS / f'slot-{slot}.lock' for slot in SLOTS)):
            fcntl.flock(stack.enter_context(lock.open('a')), fcntl.LOCK_EX | fcntl.LOCK_NB)
        inventory = {}
        pending = 0
        for key in plan['keys']:
            work = PREVIOUS / 'work' / key
            if not work.exists():
                pending += 1
                continue
            files = ('result.json', 'sprite-review-request.json', 'sprite-read.json',
                     *(f'{role}-{name}.json' for role in run.receipt.ROLES for name in ('request', 'outcome')))
            inventory[key] = {name: digest(work / name) for name in files if (work / name).is_file()}
        quota = PREVIOUS / 'official-wait.json'
        if quota.exists():
            shutil.copyfile(quota, RUN / quota.name)
        once(sealed, {'at': trial.timestamp(), 'capture_sha256': expected, 'untouched': pending,
                      'previous_stop_sha256': digest(stop), 'previous_status': read(PREVIOUS / 'status.json'),
                      'official_wait_sha256': digest(quota) if quota.exists() else None, 'receipts': inventory})
    print(json.dumps({'handover_sha256': digest(sealed), 'untouched': pending,
                      'existing_work': len(inventory)}), flush=True)


def supervised_plan(expected):
    old_stopped()
    if read(RUN / 'handover.json')['capture_sha256'] != expected:
        raise ValueError('The validated handover is missing')
    return check_plan(expected)


def process(plan, meter):
    run.producer.RUN = base.RUN = RUN
    pilot.STOP = run.producer.STOP
    pilot.RUN = base.followup.RUN = run.WORK
    base.CAPTURE = CAPTURE
    pilot.RUNTIME = RUNTIME
    run.producer.run_phase = base.phase
    operator = (RUNTIME / pilot.OPERATOR).read_text()
    catalog = {'merc': read(pilot.REPO / pilot.tool_path('merc') / 'looks.json')}
    render = base.render_index(('merc',))
    remote = run.checkpoint.remote_registry(run.checkpoint.remote_tip())
    weekly = meter['resets_at']
    keys = plan['keys']
    minimum_space = run.producer.RESERVE + len(SLOTS) * run.producer.PAIR_BUDGET

    def check_space():
        if run.producer.free_space() < minimum_space:
            run.PAUSED.set()
            raise ValueError('Working disk reserve reached')

    check_space()
    base.publish(run.WORK, keys, remote, plan['code_sha256'], final=True)
    pending = [key for key in keys if not (run.WORK / key / 'result.json').exists()]
    run.PAUSED.clear()
    run.set_status('running', weekly=meter, slots=list(SLOTS))

    def worker(rows, slot):
        for key in rows:
            if run.paused(weekly):
                break
            check_space()
            stage = run.look(key, slot, plan, remote, catalog, render, operator, weekly)
            print(key, stage, flush=True)

    # Establish ordinary access serially before issuing concurrent requests after restarts.
    iterator = iter(pending)
    for key in iterator:
        if run.paused(weekly):
            break
        worker([key], SLOTS[0])
        if any((run.WORK / key / f'{role}-request.json').exists() for role in run.receipt.ROLES):
            break
    with ThreadPoolExecutor(max_workers=len(SLOTS)) as pool:
        jobs = {pool.submit(worker, rows, slot) for slot, rows in shards(list(iterator)).items() if rows}
        while jobs:
            done, jobs = wait(jobs, timeout=queue.CHECKPOINT_POLL)
            for job in done:
                try:
                    job.result()
                except BaseException:
                    run.PAUSED.set()
                    raise
            base.publish(run.WORK, keys, remote, plan['code_sha256'])
    base.publish(run.WORK, keys, remote, plan['code_sha256'], final=True)


def configure():
    run.RUN, run.CAPTURE, run.STATUS = RUN, CAPTURE, RUN / 'status.json'
    run.SCRIPT, run.UNIT = SCRIPT, UNIT
    run.check_plan, run.process = supervised_plan, process


def main():
    action = sys.argv[1]
    if action == 'capture':
        capture()
    else:
        expected = sys.argv[2] if action != 'status' else None
        if action == 'start':
            handover(expected)
        configure()
        return {'start': run.start, 'run': run.supervise, 'status': lambda _: run.status()}[action](expected)


if __name__ == '__main__':
    raise SystemExit(main())
