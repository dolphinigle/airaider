#!/usr/bin/env python3
"""Run the deferred E-0536 queue only after the bound thrall handoff."""

import argparse
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from contextlib import contextmanager
import fcntl
from hashlib import sha256
from importlib import util
import json
import os
from pathlib import Path
import re
import shutil
import signal
import socket
import subprocess
import sys
from tempfile import NamedTemporaryFile, TemporaryDirectory
from threading import Event, Thread
from time import time


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/recovery-v1').resolve()
UNIT = 'airaider-e0536-recovery.service'
THRALL_UNIT = 'airaider-e0508-thrall-production-v2.service'
THRALL_CAPTURE = '51562b27e7c6f244b5cd5276f730dc2091026b051927d1f4479dfe9c5101b5db'
THRALL_TOTAL = 1439
SLOTS = (0, 1, 2, 3)
RESERVE = 2 * 1024**3 + len(SLOTS) * 8 * 1024**2
STALL = 45 * 60
BATCH = 12
LOOK = re.compile(r'(?:merc|thrall)/[a-z0-9-]+/[a-z0-9-]+')
HASH = re.compile(r'[a-f0-9]{64}')
COMMIT = re.compile(r'[a-f0-9]{40}')
QUIET = ('quota wait', 'disk wait', 'prerequisite wait', 'access wait', 'complete', 'stopped')


def exp(number):
    return next((REPO / 'experiments').glob(f'E-{number}-*'))


THRALL = (exp('0508') / 'raw/fresh-thrall-production-v2').resolve()
COHORT_LOCK = exp('0450') / 'raw/draws/cohort.lock'


def load(name, path):
    spec = util.spec_from_file_location(name, path)
    module = util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def read(path):
    try:
        return json.loads(path.read_bytes())
    except FileNotFoundError:
        return None


def mtime(path):
    try:
        return path.stat().st_mtime
    except FileNotFoundError:
        return 0


def digest(path):
    with path.open('rb') as source:
        return sha256(source.read()).hexdigest()


def write(path, value):
    with NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as output:
        staged = Path(output.name)
        try:
            json.dump(value, output, indent=2)
            output.write('\n')
            output.flush()
            os.fsync(output.fileno())
        except BaseException:
            staged.unlink(missing_ok=True)
            raise
    try:
        staged.replace(path)
    finally:
        staged.unlink(missing_ok=True)


@contextmanager
def lock(path):
    with path.open('a') as owner:
        fcntl.flock(owner, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def show(unit):
    fields = ('LoadState', 'ActiveState', 'MainPID', 'ControlPID', 'TasksCurrent', 'ControlGroup', 'ExecStart')
    reply = subprocess.check_output(['systemctl', '--user', 'show', unit, *('-p' + field for field in fields)],
                                    text=True, timeout=8)
    return dict(line.split('=', 1) for line in reply.splitlines())


def drained(service):
    if (service.get('LoadState') != 'loaded' or service.get('ActiveState') != 'inactive'
            or service.get('MainPID') != '0' or service.get('ControlPID') != '0'
            or service.get('TasksCurrent') not in ('', '0', '[not set]')
            or THRALL_CAPTURE not in service.get('ExecStart', '').split()):
        return False
    group = service.get('ControlGroup')
    if group:
        events = Path('/sys/fs/cgroup') / group.lstrip('/') / 'cgroup.events'
        if events.parent.exists() and 'populated 0' not in events.read_text().splitlines():
            return False
    return True


def handoff(thrall=None, now=None):
    thrall = THRALL if thrall is None else thrall
    now = time() if now is None else now
    capture = thrall / 'capture.json'
    data = capture.read_bytes()
    if sha256(data).hexdigest() != THRALL_CAPTURE:
        raise ValueError('The thrall capture differs from the authorized predecessor')
    plan = json.loads(data)
    keys = set(plan['keys'])
    work = thrall / 'work'
    if (plan['kind'] != 'thrall' or plan['pilot'] is not False or plan['unit'] != THRALL_UNIT
            or Path(plan['work']) != work or len(keys) != THRALL_TOTAL or len(plan['keys']) != len(keys)
            or any(not LOOK.fullmatch(key) or not key.startswith('thrall/') for key in keys)):
        raise ValueError('The predecessor does not bind the complete thrall cohort')
    final_path, installed_path = thrall / 'finished.json', work / 'installation.json'
    final = read(final_path)
    if final is None:
        return None
    results = final['results']
    verified = {key.removeprefix('thrall/') for key, row in results.items() if row['stage'] == 'verified'}
    if (final['capture_sha256'] != THRALL_CAPTURE or final['state'] != 'complete' or set(results) != keys
            or final['cohort'] != THRALL_TOTAL or final['finished'] != THRALL_TOTAL
            or final['passed'] != len(verified) or final['published'] != len(verified)
            or any(not terminal(row['stage']) for row in results.values())):
        raise ValueError('The predecessor final receipt does not prove every terminal thrall result')
    installed = read(installed_path)
    if installed is None:
        return None
    index = read(work / 'verified-index.json') or {}
    if set(index) != verified:
        raise ValueError('The predecessor archive index differs from the verified thrall cohort')
    auditor = load('e0536_predecessor_audit', exp('0530') / 'audit_thralls.py')
    audit_sha, excluded = auditor.inspect(work, THRALL_CAPTURE, plan['keys'], index)
    published = installed['verified']
    eligible = verified - excluded.keys()
    if (installed['capture_sha256'] != THRALL_CAPTURE or len(published) != len(set(published))
            or not set(published) <= eligible or installed.get('audit_sha256') != audit_sha
            or set(installed.get('excluded', [])) != excluded.keys()
            or not all(COMMIT.fullmatch(installed[f'{field}_commit']) for field in ('media', 'registry'))):
        raise ValueError('The predecessor installation receipt conflicts with eligible thrall art')
    official = read(thrall / 'official-wait.json')
    if official is not None and (type(official.get('after')) is not int or now < official['after']):
        return None
    if (thrall / 'stop').exists() or set(published) != eligible or not drained(show(THRALL_UNIT)):
        return None
    for key, expected in results.items():
        result = read(work / key / 'result.json') or {}
        if result.get('look') != key or result.get('stage') != expected['stage']:
            raise ValueError('An original thrall terminal result differs from the sealed final receipt')
    return {'capture_sha256': THRALL_CAPTURE, 'final_sha256': digest(final_path),
            'installation_sha256': digest(installed_path), 'runtime': plan['runtime'],
            'source_sha256': plan['source_sha256'], 'code_sha256': plan['code_sha256'],
            'service_environment': plan['service_environment']}


def terminal(stage):
    return stage in ('verified', 'existing art') or isinstance(stage, str) and stage.endswith('hold')


def checked_jobs(rows):
    keys = set()
    for job in rows:
        key, source = job['key'], Path(job['source'])
        if (not LOOK.fullmatch(key) or key in keys or not source.is_absolute() or not source.is_dir()
                or type(job['priority']) is not int or job['priority'] not in (0, 1, 2)
                or not HASH.fullmatch(job['sha256']) or not isinstance(job['stage'], str)):
            raise ValueError('Invalid or duplicate recovery job')
        keys.add(key)
    return sorted(({**job, 'source': str(Path(job['source']).resolve())} for job in rows),
                  key=lambda row: (row['priority'], row['key']))


def manifest(rows):
    return {str(name): digest(REPO / name) for name in rows}


def validate_runtime(runtime, files):
    if any(digest(runtime / name) != expected for name, expected in files.items()):
        raise ValueError('The sealed recovery runtime changed')


def capture(handoff_proof):
    path = RUN / 'capture.json'
    seal = RUN / 'capture-seal.json'
    prior = read(path)
    if prior is not None:
        binding = read(seal)
        if (binding != {'sha256': digest(path)} or prior['handoff'] != handoff_proof
                or prior['slots'] != list(SLOTS) or prior['code_sha256'] != manifest(prior['code_sha256'])
                or checked_jobs(prior['jobs']) != prior['jobs']):
            raise ValueError('The sealed recovery capture, predecessor or controller helpers changed')
        validate_runtime(RUN / 'runtime', handoff_proof['source_sha256'])
        return prior
    controls = set(handoff_proof['code_sha256']) | {
        str(path.relative_to(REPO)) for path in (HERE / 'controller.py', HERE / 'inventory.py',
        HERE / 'worker.py', HERE / 'review_evidence.py', HERE / 'publish.py', exp('0499') / 'merc_quota.py',
        exp('0530') / 'audit_thralls.py', exp('0530') / 'install_thralls.py', exp('0508') / 'thrall-rollout.py')}
    code = manifest(sorted(controls))
    inventory = load('e0536_inventory', HERE / 'inventory.py')
    jobs = checked_jobs(inventory.jobs())
    parent = Path(handoff_proof['runtime'])
    runtime = RUN / 'runtime'
    if not runtime.exists():
        with TemporaryDirectory(prefix='.recovery-runtime-', dir=RUN) as temp:
            staged = Path(temp) / 'runtime'
            shutil.copytree(parent, staged, symlinks=True, ignore=shutil.ignore_patterns('__pycache__'))
            validate_runtime(staged, handoff_proof['source_sha256'])
            staged.rename(runtime)
    validate_runtime(runtime, handoff_proof['source_sha256'])
    if code != manifest(code):
        raise ValueError('Recovery control code changed during capture')
    policy = {'handoff': handoff_proof, 'code_sha256': code, 'jobs': jobs, 'slots': list(SLOTS)}
    with TemporaryDirectory(prefix='.recovery-policy-', dir=RUN) as temp:
        staged = Path(temp) / 'capture.json'
        write(staged, policy)
        # Commit the seal first. A crash can then safely reconstruct its exact plan.
        expected = {'sha256': digest(staged)}
        if seal.exists() and read(seal) != expected:
            raise ValueError('A partially captured recovery policy differs from its seal')
        write(seal, expected)
        staged.replace(path)
    return read(path)


def snapshot(plan, work):
    counts = {'total': len(plan['jobs']), 'finished': 0, 'verified': 0, 'held': 0, 'published': 0}
    publication = work / 'installation.json'
    installed = read(publication)
    if installed is not None and (installed.get('verified') != sorted(installed.get('entries', {}))
            or not all(COMMIT.fullmatch(installed.get(f'{field}_commit', '')) for field in ('media', 'registry'))):
        raise ValueError('The cumulative recovery installation receipt is incomplete')
    published = set((installed or {}).get('verified', []))
    counts['published'] = len(published)
    latest = mtime(publication)
    verified = set()
    waiting = []
    for job in plan['jobs']:
        key = job['key']
        directory = work / key
        if not directory.is_dir():
            continue
        result = directory / 'result.json'
        evidence = read(result) or {}
        stage = evidence.get('stage')
        if terminal(stage):
            if evidence.get('look') != key or evidence.get('original_result_sha256') != job['sha256']:
                raise ValueError('A terminal recovery receipt does not match its captured job')
            counts['finished'] += 1
            counts['verified'] += stage == 'verified'
            counts['held'] += stage.endswith('hold')
            if stage == 'verified':
                verified.add(key)
            if stage == 'source quota hold':
                reset = evidence.get('resets_at')
                role = evidence.get('role')
                if (type(reset) is not int or role not in ('splash', 'sheet')
                        or evidence.get('outcome_sha256') != digest(directory / f'{role}-outcome.json')):
                    raise ValueError('A daily quota hold lacks its bound official reset receipt')
                waiting.append((reset + 60, key))
            latest = max(latest, mtime(result))
            continue
        review = directory / 'sprite-read.json'
        latest = max(latest, mtime(review))
        for role in ('splash', 'sheet'):
            outcome = directory / f'{role}-outcome.json'
            if (read(outcome) or {}).get('returncode') == 0:
                latest = max(latest, mtime(outcome))
    if not published <= verified:
        raise ValueError('Recovery publication receipt contains an unverified job')
    daily, key = max(waiting, default=(0, None))
    return {**counts, 'remaining': counts['total'] - counts['finished'], 'latest_receipt_epoch': latest,
            'pending_publication': sorted(verified - published), 'daily_wait_until': daily,
            'daily_hold_key': key}


def available_space():
    return shutil.disk_usage(RUN).free >= RESERVE


def running_status(state, **values):
    write(RUN / 'status.json', {'state': state, 'at_epoch': time(), **values})


def notify(message):
    address = os.environ.get('NOTIFY_SOCKET')
    if address:
        destination = '\0' + address[1:] if address.startswith('@') else address
        with socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM) as client:
            client.sendto(message.encode(), destination)


def protected_wait(status, now):
    state = status.get('state')
    if state in ('complete', 'stopped'):
        return True
    deadline = status.get('reset_epoch' if state == 'quota wait' else 'retry_epoch')
    return state in QUIET and type(deadline) in (int, float) and now <= deadline + 60


def watch(plan, work, stop, started):
    last_scan = started
    while not stop.wait(20):
        now = time()
        quiet = protected_wait(read(RUN / 'status.json') or {}, now)
        try:
            progress = snapshot(plan, work)
            last_scan = time()
        except (OSError, ValueError, KeyError, TypeError):
            if not quiet and now - last_scan >= STALL:
                notify('WATCHDOG=trigger')
                return
            notify('WATCHDOG=1')
            continue
        if (not quiet and now - max(started, progress['latest_receipt_epoch']) >= STALL
                and (progress['remaining'] or progress['pending_publication'])):
            notify('WATCHDOG=trigger')
            return
        notify('WATCHDOG=1')


def official_wait(progress, now, confirm=None):
    path = RUN / 'official-wait.json'
    record = read(path)
    if record and type(record.get('after')) is not int:
        raise ValueError('The official recovery wait is missing its reset epoch')
    if (progress['daily_wait_until'] > now and confirm is not None
            and confirm(progress['daily_hold_key']) + 60 != progress['daily_wait_until']):
        raise ValueError('The saved daily quota wait differs from its structured provider receipt')
    if progress['daily_wait_until'] > max(now, (record or {}).get('after', 0)):
        record = {'state': 'daily image quota wait', 'after': progress['daily_wait_until']}
        write(path, record)
    if record and record['after'] > now:
        return record
    if record:
        path.unlink(missing_ok=True)
    return None


def meter():
    quota = load('e0536_merc_quota', exp('0499') / 'merc_quota.py')
    env = {name: value for name, value in os.environ.items() if name not in (
        'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID')}
    try:
        observed = quota.read_quota(env)
        reset = observed['resets_at']
        if type(reset) is not int or reset <= time() or type(observed.get('ordinary_usage_allowed')) is not bool:
            raise quota.QuotaUnavailable('The official weekly allowance is not current')
        quota.account_window(observed, reset)
    except quota.QuotaExhausted:
        record = {'state': 'weekly quota wait', 'after': reset + 60}
        write(RUN / 'official-wait.json', record)
        return None
    except (quota.QuotaError, OSError, subprocess.SubprocessError):
        return None
    return observed


def one_job(worker, job, work, slot, weekly, paused):
    destination = work / job['key']
    if destination.resolve() != destination:
        raise ValueError('Recovery writes require their own unlinked work directory')
    result = destination / 'result.json'
    if result.exists():
        return
    source = Path(job['source']) / 'result.json'
    if not source.is_file() or digest(source) != job['sha256']:
        destination.mkdir(parents=True, exist_ok=True)
        write(result, {'look': job['key'], 'stage': 'recovery input hold',
                       'original_result_sha256': job['sha256'],
                       'reason': 'The original result receipt no longer matches the captured recovery job.'})
        return
    outcome = worker.process(job, destination, slot, weekly)
    if outcome['stage'] == 'source quota hold':
        paused.set()
    if outcome['stage'] != 'waiting' and (read(result) or {}).get('stage') != outcome['stage']:
        raise ValueError('The worker did not save its reported terminal result')


def publish_pending(publisher, work, progress, *, flush=False, stopped=lambda: False):
    pending = progress['pending_publication']
    if not pending or not flush and len(pending) < BATCH:
        return
    for index in range(0, len(pending), BATCH):
        if stopped():
            return
        batch = pending[index:index + BATCH]
        outcome = publisher.publish(work, batch)
        if outcome != read(work / 'installation.json') or not set(batch) <= set(outcome.get('verified', [])):
            raise ValueError('The publisher did not retain its game installation receipt')


def drive(plan, work, worker, publisher, stopping, paused):
    delay = 60
    weekly = None
    meter_at = 0

    def stopped():
        return stopping.is_set() or (RUN / 'stop').exists()

    def should_pause():
        return stopped() or paused.is_set() or not available_space() or weekly is not None and time() >= weekly

    worker.configure(RUN / 'runtime', should_pause)
    while not stopped():
        try:
            progress = snapshot(plan, work)
            if not available_space():
                running_status('disk wait', retry_epoch=time() + delay)
                stopping.wait(delay)
                continue
            publish_pending(publisher, work, progress, flush=True, stopped=stopped)
            if stopped():
                break
            if not progress['remaining']:
                final = snapshot(plan, work)
                write(RUN / 'finished.json', {'capture_sha256': digest(RUN / 'capture.json'), **final})
                running_status('complete')
                return
            waiting = official_wait(progress, time(), lambda key: worker.quota_reset(work / key))
            if waiting:
                running_status('quota wait', reset_epoch=waiting['after'], reason=waiting['state'])
                stopping.wait(min(delay, max(0, waiting['after'] - time())))
                continue
            access = worker.source_access_wait()
            if access:
                running_status('access wait', retry_epoch=time() + delay, reason=access['cause'])
                stopping.wait(delay)
                continue
            if progress['daily_wait_until'] and time() >= progress['daily_wait_until']:
                worker.clear_source_pause()
            if weekly is None or time() >= weekly or time() - meter_at >= 3600:
                observed = meter()
                if observed is None:
                    waiting = read(RUN / 'official-wait.json')
                    if waiting:
                        running_status('quota wait', reset_epoch=waiting['after'], reason=waiting['state'])
                    else:
                        running_status('access wait', retry_epoch=time() + delay)
                    stopping.wait(delay)
                    continue
                weekly, meter_at = observed['resets_at'], time()
            jobs = [job for job in plan['jobs'] if not (work / job['key'] / 'result.json').exists()]
            if not jobs:
                raise ValueError('One or more recovery result files lack a terminal stage')
            paused.clear()
            running_status('running', reset_epoch=weekly)
            group = [job for job in jobs if job['priority'] == jobs[0]['priority']]

            def shard(rows, slot):
                for job in rows:
                    if should_pause():
                        return
                    one_job(worker, job, work, slot, weekly, paused)

            with ThreadPoolExecutor(max_workers=len(SLOTS)) as pool:
                active = {pool.submit(shard, group[slot::len(SLOTS)], slot) for slot in SLOTS if group[slot::len(SLOTS)]}
                try:
                    while active:
                        done, active = wait(active, timeout=30, return_when=FIRST_COMPLETED)
                        for task in done:
                            task.result()
                        if not stopped():
                            publish_pending(publisher, work, snapshot(plan, work), stopped=stopped)
                except BaseException:
                    paused.set()
                    raise
            after = snapshot(plan, work)
            if (after['latest_receipt_epoch'] == progress['latest_receipt_epoch']
                    and after['finished'] == progress['finished'] and not stopped()):
                running_status('prerequisite wait', retry_epoch=time() + delay,
                               reason='Waiting for recovery workers to become eligible again.')
                stopping.wait(delay)
        except (ValueError, KeyError, TypeError) as error:
            running_status('prerequisite wait', retry_epoch=time() + delay, reason=str(error))
            stopping.wait(delay)
    running_status('stopped')


def supervise():
    stopped, paused, monitor_stop = Event(), Event(), Event()

    def deliberate_stop(_signum, _frame):
        stopped.set()
        RUN.mkdir(parents=True, exist_ok=True)
        write(RUN / 'stop', {'at_epoch': time(), 'reason': 'operator stop'})

    signal.signal(signal.SIGTERM, deliberate_stop)
    signal.signal(signal.SIGINT, deliberate_stop)
    if (RUN / 'stop').exists() or (RUN / 'finished.json').exists() or not handoff():
        return
    with lock(COHORT_LOCK):
        approval = handoff()
        if not approval or stopped.is_set() or (RUN / 'stop').exists():
            return
        RUN.mkdir(parents=True, exist_ok=True)
        while not available_space():
            running_status('disk wait', retry_epoch=time() + 60)
            notify('WATCHDOG=1')
            if stopped.wait(60) or (RUN / 'stop').exists():
                return
        plan = capture(approval)
        if stopped.is_set() or (RUN / 'stop').exists():
            return
        for name in ('PATH', 'CODEX_BIN', 'CODEX_HOME', 'PYTHONDONTWRITEBYTECODE'):
            os.environ[name] = approval['service_environment'][name]
        work = RUN / 'work'
        work.mkdir(exist_ok=True)
        worker = load('e0536_worker', HERE / 'worker.py')
        publisher = load('e0536_publisher', HERE / 'publish.py')
        running_status('starting')
        heartbeat = Thread(target=watch, args=(plan, work, monitor_stop, time()), daemon=True)
        heartbeat.start()
        try:
            drive(plan, work, worker, publisher, stopped, paused)
        finally:
            monitor_stop.set()
            heartbeat.join()


def gate():
    if (RUN / 'stop').exists() or (RUN / 'finished.json').exists() or not (THRALL / 'finished.json').is_file():
        return
    service = show(UNIT)
    if service.get('LoadState') != 'loaded' or service.get('ActiveState') != 'inactive':
        return
    if not handoff():
        return
    expected = ('/usr/bin/python3', '-B', str(HERE / 'controller.py'), 'run')
    if ' '.join(expected) not in service.get('ExecStart', ''):
        raise ValueError('The recovery service does not run the reviewed controller')
    subprocess.run(['systemctl', '--user', 'start', '--no-block', UNIT], check=True, timeout=8)
    print('Requested the E-0536 recovery service after the verified thrall handoff.', flush=True)


def report(*, persist=False):
    plan = read(RUN / 'capture.json')
    if plan is None:
        return {'state': (read(RUN / 'status.json') or {}).get('state', 'waiting for thrall handoff')}
    current = snapshot(plan, RUN / 'work')
    status = read(RUN / 'status.json') or {}
    state = 'stopped' if (RUN / 'stop').exists() else status.get('state', 'starting')
    now = time()
    data = {**current, 'state': state, 'checked_epoch': now, 'reset_epoch': status.get('reset_epoch'),
            'reason': status.get('reason'), 'capture_sha256': digest(RUN / 'capture.json')}
    if persist:
        path = RUN / 'hourly.json'
        past = read(path) or {}
        if past.get('capture_sha256') != data['capture_sha256']:
            past = {}
        fields = ('finished', 'verified', 'held', 'published', 'remaining')
        data['delta'] = {key: data[key] - past[key] for key in fields if key in past}
        data['receipt_advanced'] = data['latest_receipt_epoch'] > past.get('latest_receipt_epoch', 0)
        if current['remaining'] or current['pending_publication']:
            data['service'] = show(UNIT).get('ActiveState')
            age = now - max(mtime(RUN / 'capture.json'), current['latest_receipt_epoch'])
            active_issue = state not in QUIET and (data['service'] != 'active' or age >= STALL)
            wait_issue = (state in ('disk wait', 'prerequisite wait', 'access wait') and age >= 3600
                          or state == 'quota wait' and now >= (data['reset_epoch'] or now) + 300)
            data['overdue'] = active_issue or wait_issue
        write(path, data)
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('gate', 'run', 'status', 'hourly'))
    action = parser.parse_args().action
    if action in ('status', 'hourly'):
        data = report(persist=action == 'hourly')
        if action != 'hourly' or data['state'] != 'waiting for thrall handoff':
            print(json.dumps(data, separators=(',', ':')))
    else:
        {'gate': gate, 'run': supervise}[action]()


if __name__ == '__main__':
    main()
