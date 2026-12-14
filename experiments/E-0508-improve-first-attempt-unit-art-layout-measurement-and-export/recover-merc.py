"""Apply bounded, provider-free recovery to the bound E-0508 merc service."""

import argparse
from contextlib import ExitStack, contextmanager
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
from importlib import import_module
import json
import os
from pathlib import Path
import re
import stat
import subprocess
from time import time

monitor = import_module('monitor-merc')
HERE = Path(__file__).resolve().parent
CAPTURE = (HERE / 'raw/fresh-production-v10/capture.json').resolve()
SHA = '02aa0850a4edc3c37c7f557bab927396a2fa3b8922c7f61109dc0f8df684e3a6'
HANDOVER_SHA = '889805627445d77f8f974a54ebe7fc454f88cb991446b35333439c46a747a370'
UNIT = 'airaider-e0508-merc-continuation-v10.service'
WORK = (HERE / 'raw/fresh-production-v5/work').resolve()
STATE = Path.home() / '.local/state/airaider/e0508-recovery.json'
MIN_STALE = 5 * 60
MIN_REPEAT = 2 * 60
START_COOLDOWN = 30 * 60
DAILY_CONFLICT = 'Daily image refusals did not agree on the official reset'
DAILY_WAIT = 'daily image quota wait'
RESET_MARGIN = 60
SOURCE_ERROR = re.compile(r'(merc/[a-z0-9-]+/[a-z0-9-]+)/(splash|sheet): subscription, filesystem or '
                          r'worker startup blocked; inspect retained worker log$')
LOCAL_SOURCE = re.compile(r'\b(?:source|draw|image) (?:request|outcome|refusal|generation|worker|launch)\b|\bmoderation\b', re.I)
GLOBAL_BLOCK = re.compile(r'\b(?:auth\w*|access|quota|limit|reset|disk|space|filesystem|integrity|hash\w*|changed|'
                          r'capture|runtime|dependencies|service|publication|checkpoint|vision|review)\b', re.I)
SOURCE_OUTCOME = re.compile(r'(splash|sheet)-outcome\.json$')
STARTABLE = {'running', 'starting'}
PROTECTED = {'operator stop', 'complete', 'subscription access wait', 'authentication wait', 'integrity wait',
             'daily image quota wait', 'weekly quota wait'}
PROPERTIES = ('Id', 'LoadState', 'UnitFileState', 'NeedDaemonReload', 'FragmentPath', 'DropInPaths', 'WorkingDirectory',
              'ExecStart', 'UnsetEnvironment', 'ActiveState', 'MainPID', 'ControlPID', 'TasksCurrent', 'ControlGroup',
              'InvocationID')


def report(action, reason, attempted=False):
    return {'action': action, 'reason': reason, 'attempted': attempted}


def save_state(path, value):
    monitor.write_state(path, value)
    with path.open('rb') as saved:
        os.fsync(saved.fileno())
    directory = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(directory)
    finally:
        os.close(directory)


def digest(path):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f'Expected regular file {path.name}')
    return sha256(path.read_bytes()).hexdigest()


def show(unit):
    result = subprocess.check_output(['systemctl', '--user', 'show', unit, *('-p' + field for field in PROPERTIES)],
                                     text=True, timeout=2)
    return dict(row.split('=', 1) for row in result.splitlines())


def verify_unit(unit, service, argv, definition, repo):
    fragment = Path(service['FragmentPath'])
    if (service.get('Id') != unit or service.get('LoadState') != 'loaded' or service.get('UnitFileState') != 'enabled'
            or service.get('NeedDaemonReload') != 'no' or service.get('DropInPaths')
            or service.get('WorkingDirectory') != str(repo) or f'argv[]={argv} ;' not in service.get('ExecStart', '')
            or fragment.is_symlink() or fragment.read_text() != definition):
        raise ValueError('Enabled service definition differs from the bound queue')


def verify_live(runtime, plan, service):
    argv = f'/usr/bin/python3 {runtime.SCRIPT} run {SHA}'
    verify_unit(UNIT, service, argv, runtime.run.service_definition(plan, SHA), HERE.parents[1])
    if set(service.get('UnsetEnvironment', '').split()) != {'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'}:
        raise ValueError('The loaded unit no longer excludes API credentials')


def bind(config, service):
    if (config.get('unit') != UNIT or config.get('capture_sha256') != SHA
            or Path(config.get('capture', '')).resolve() != CAPTURE or Path(config.get('work', '')).resolve() != WORK
            or digest(CAPTURE) != SHA or digest(CAPTURE.parent / 'handover.json') != HANDOVER_SHA):
        raise ValueError('Configuration differs from the authorized source recovery capture')
    plan = monitor.read(CAPTURE)
    repo = HERE.parents[1]
    for name, expected in {**plan['code_sha256'], **plan['publication_sha256']}.items():
        if digest(repo / name) != expected:
            raise ValueError(f'Bound queue code changed at {name}')
    runtime = import_module('durable-source-merc')
    runtime.configure()
    verify_live(runtime, plan, service)
    return runtime, plan


def protected(run, status, now):
    if os.path.lexists(run / 'stop') or status.get('state') == 'operator stop':
        return 'Operator stop is recorded.'
    if os.path.lexists(run / 'official-wait.json') or status.get('state') in ('daily image quota wait', 'weekly quota wait'):
        deadline = monitor.read(run / 'official-wait.json').get('after') or status.get('resumes_at')
        if type(deadline) not in (int, float):
            return 'Official quota wait has no readable resume deadline.'
        timing = 'past its' if now >= deadline else 'before its'
        return f'The official quota wait is {timing} resume deadline ({datetime.fromtimestamp(deadline, timezone.utc).isoformat()}).'
    if os.path.lexists(run / 'launch-wait.json'):
        return 'The controller has recorded a live access failure and owns its next probe.'
    if status.get('state') in PROTECTED:
        return f'The controller is in {status["state"]}.'
    return None


def drained(service):
    if (service.get('ActiveState') not in ('inactive', 'failed') or service.get('MainPID') != '0'
            or service.get('ControlPID') != '0' or service.get('TasksCurrent') not in ('', '0', '[not set]')):
        return False
    group = service.get('ControlGroup')
    if not group:
        return True
    events = Path('/sys/fs/cgroup') / group.lstrip('/') / 'cgroup.events'
    return not events.parent.exists() or 'populated 0' in events.read_text().splitlines()


@contextmanager
def locks(paths, *, allow_create=False):
    with ExitStack() as stack:
        for path in paths:
            flags = os.O_RDWR | os.O_NOFOLLOW | (os.O_CREAT if allow_create else 0)
            descriptor = os.open(path, flags, 0o600)
            stack.callback(os.close, descriptor)
            if not stat.S_ISREG(os.fstat(descriptor).st_mode):
                raise ValueError(f'Expected regular lock {path.name}')
            fcntl.flock(descriptor, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def pending(work, keys):
    published = {f'merc/{key}' for key in monitor.read(work / 'merc/publication.json').get('verified', [])}
    for key in keys:
        result = work / key / 'result.json'
        if not result.is_file():
            return True
        if key not in published and monitor.read(result).get('stage') in ('verified', 'splash', 'sheet'):
            return True
    return False


def daily_conflict(status):
    return status.get('state') == 'blocked on prerequisite' and status.get('error') == DAILY_CONFLICT


def daily_plan(proofs):
    refusals = [proof['refusal'] for proof in proofs.values()]
    resets = {refusal['resets_at'] for refusal in refusals}
    if len(resets) < 2 or len({refusal['session'] for refusal in refusals}) != len(refusals):
        raise ValueError('The saved returns do not prove distinct workers and conflicting daily resets')
    return {'state': DAILY_WAIT, 'after': max(resets) + RESET_MARGIN, 'carry': proofs}


def reconcile_daily(runtime, plan, service, slot_locks, now, dry_run):
    active = service.get('ActiveState') == 'active'
    if not active and not drained(service):
        return report('blocked', 'Wait for the current invocation to drain before reconciling the quotas.')
    gate = slot_locks if active else [runtime.trial.PRODUCTION / 'cohort.lock', *slot_locks]
    with locks(gate):
        current = show(UNIT)
        verify_live(runtime, plan, current)
        if ((active and (current.get('ActiveState') != 'active'
                         or current.get('InvocationID') != service.get('InvocationID')))
                or (not active and not drained(current))):
            return report('blocked', 'The queue invocation changed before the quota reconciliation.')
        status = monitor.read(runtime.RUN / 'status.json')
        if protected(runtime.RUN, status, now) or not daily_conflict(status):
            return report('blocked', 'The quota conflict is no longer the unprotected queue state.')
        payload = daily_plan(runtime.run.reset_queue(plan['keys']))
        latest = monitor.read(runtime.RUN / 'status.json')
        if protected(runtime.RUN, latest, now) or not daily_conflict(latest):
            return report('blocked', 'The queue state changed during daily quota verification.')
        deadline = datetime.fromtimestamp(payload['after'], timezone.utc).isoformat()
        reason = f'All daily refusals verified. The latest official reset plus one minute is {deadline}.'
        if dry_run:
            return report('would record quota wait', reason)
        save_state(runtime.RUN / 'official-wait.json', payload)
    return report('quota wait recorded', reason, True)


def quota_start_allowed(run, status):
    return (not os.path.lexists(run / 'stop') and not os.path.lexists(run / 'launch-wait.json')
            and (status.get('state') == DAILY_WAIT or daily_conflict(status)))


def matured_daily(runtime, plan, status, now):
    marker = runtime.RUN / 'official-wait.json'
    if not quota_start_allowed(runtime.RUN, status) or not marker.is_file():
        return None
    expected = digest(marker)
    wait = monitor.read(marker)
    if wait.get('state') != DAILY_WAIT or type(wait.get('after')) is not int or now < wait['after']:
        return None
    if len({proof['refusal']['resets_at'] for proof in wait['carry'].values()}) < 2:
        return None
    work = runtime.run.WORK
    archive = runtime.RUN / 'quota-history' / str(wait['after'])
    cache_roots = runtime.queue.CACHE_ROOTS
    proven = {}
    for key, proof in wait['carry'].items():
        if key not in plan['keys']:
            raise ValueError('Daily quota marker names a look outside the bound cohort')
        original, current = archive / key, work / key
        source = original if original.exists() else current
        if runtime.receipt.partial(source, key, cache_roots) != proof:
            raise ValueError('Daily quota carry evidence changed')
        if source == original and current.exists():
            inputs = runtime.receipt.prepared(current, key)
            if (inputs != proof['prepared_sha256'] or runtime.receipt.saved(current, proof['refusal']['role'])
                    or (current / f"{proof['refusal']['role']}-request.json").exists()
                    or any(runtime.receipt.completed(current, role, inputs) != sha
                           for role, sha in proof['completed_roles'].items())):
                raise ValueError('A partially carried daily quota look changed')
        proven[key] = proof
    if wait != daily_plan(proven) or digest(marker) != expected:
        raise ValueError('Daily quota marker does not prove its latest reset deadline')
    return expected


def start_allowed(runtime, status, now, daily_sha):
    if daily_sha is not None:
        return (quota_start_allowed(runtime.RUN, status)
                and digest(runtime.RUN / 'official-wait.json') == daily_sha)
    return status.get('state') in STARTABLE and not protected(runtime.RUN, status, now)


def newest_progress(runtime, plan):
    # The controller's durable paths are useful pointers. Claims and requests
    # alone never replenish the start budget.
    work = runtime.run.WORK
    latest = monitor.mtime(work / 'merc/publication.json')
    pointers = monitor.read(runtime.RUN / 'progress.json').get('latest', {})
    for kind, expected in (('source outcome', SOURCE_OUTCOME), ('vision receipt', re.compile(r'sprite-read\.json$')),
                           ('look outcome', re.compile(r'result\.json$'))):
        pointer = pointers.get(kind, {})
        key, name = pointer.get('look'), pointer.get('file', '')
        if key not in plan['keys'] or not expected.fullmatch(name):
            continue
        path = work / key / name
        receipt = monitor.read(path)
        if (not receipt or (kind == 'source outcome' and receipt.get('returncode') != 0)
                or (kind == 'look outcome' and receipt.get('stage') in (None, 'splash', 'sheet'))):
            continue
        latest = max(latest, min(pointer['epoch'], monitor.mtime(path)))
    return latest


def source_evidence(runtime, plan, key, role):
    work = runtime.run.WORK / key
    receipts = runtime.receipt
    if key not in plan['keys'] or work.resolve(strict=True) != work or any(receipts.exists(work / name) for name in (
            'result.json', 'pilot-result.json', *runtime.fresh.REVIEW_ATTEMPTS)):
        raise ValueError('The specific look already has an outcome or review evidence')
    for name in ('prepared.json', f'{role}-request.json', f'{role}-outcome.json'):
        digest(work / name)
    inputs = receipts.prepared(work, key)
    request, outcome = receipts.outcome(work, role, inputs)
    names = outcome['sha256']
    if (outcome['returncode'] not in (65, 76) or any(f'{role}{suffix}' in names
                                                   for suffix in ('.png', '.candidate.png', '.limit'))
            or not {f'{role}.attempt', f'{role}-worker.log', f'{role}-worker.txt'} <= names.keys()):
        raise ValueError('The saved outcome may contain source media, a quota refusal, or insufficient attempt evidence')
    log = (work / f'{role}-worker.log').read_text(errors='replace')
    text = (work / f'{role}-worker.txt').read_text(errors='replace')
    if (runtime.launch_failure(work, role, outcome) or not runtime.image_free_session(log, text)
            or 'error=image generation failed: http 429' in log):
        raise ValueError('The saved outcome may require access, quota or session reconciliation')
    proof = runtime.prove_moderation(work, role, request, outcome, log, text)
    if proof:
        return work, inputs, 'provider hold'
    attempted = receipts.epoch((work / f'{role}.attempt').read_text())
    started, ended = (receipts.epoch(row['at']) for row in (request, outcome))
    if (outcome['returncode'] == 76 and f'{role}.hold' not in names
            and started - 1 <= attempted <= ended <= started + 1201):
        return work, inputs, 'ambiguous source hold'
    raise ValueError('The failure does not prove a terminal per-look source hold')


def restart(runtime, plan, service, state, path, slot_locks, now, dry_run, daily_sha=None):
    if not drained(service):
        return report('blocked', 'The previous invocation has living processes or systemd is already restarting it.')
    if not pending(runtime.run.WORK, plan['keys']):
        return report('none', 'The queue has no unfinished or unpublished work.')
    anchor = newest_progress(runtime, plan)
    attempt = state.get('start', {})
    if (attempt and attempt.get('daily_sha') == daily_sha
            and (attempt['progress'] >= anchor or now - attempt['at'] < START_COOLDOWN)):
        return report('blocked', 'The last start has no newer durable progress or is within its cooldown.')
    with locks([runtime.trial.PRODUCTION / 'cohort.lock', *slot_locks]):
        current = monitor.read(runtime.RUN / 'status.json')
        candidate = show(UNIT)
        verify_live(runtime, plan, candidate)
        if not start_allowed(runtime, current, now, daily_sha) or not drained(candidate):
            return report('blocked', 'The queue state changed before the restart.')
        if daily_sha is not None and matured_daily(runtime, plan, current, now) != daily_sha:
            return report('blocked', 'The proven quota wait changed before the restart.')
        if dry_run:
            return report('would start', 'The exact enabled service is fully drained with unfinished work.')
        save_state(path, {**state, 'start': {'at': now, 'progress': anchor, 'daily_sha': daily_sha}})
    # The new controller must acquire these same locks. systemd serializes an
    # overlapping start of the exact same enabled unit.
    candidate = show(UNIT)
    verify_live(runtime, plan, candidate)
    current = monitor.read(runtime.RUN / 'status.json')
    if not start_allowed(runtime, current, now, daily_sha) or not drained(candidate):
        return report('blocked', 'The queue state changed before the restart request.')
    try:
        result = subprocess.run(['systemctl', '--user', 'start', '--no-block', UNIT], capture_output=True, timeout=2)
    except (OSError, subprocess.SubprocessError):
        return report('blocked', 'Could not confirm the reserved systemd start. Inspect the journal.', True)
    if result.returncode:
        return report('blocked', 'systemd rejected the reserved start. Observe the journal before trying again.', True)
    return report('start requested', 'Requested one start. Fresh durable activity will confirm recovery.', True)


def retry_target(runtime, status):
    if status.get('state') != 'blocked on prerequisite':
        return None
    error = status.get('error', '')
    historical = SOURCE_ERROR.fullmatch(error)
    if historical:
        return (*historical.groups(), True)
    if GLOBAL_BLOCK.search(error) or not LOCAL_SOURCE.search(error):
        return None
    # A source-local error can use the last outcome pointer even when its
    # wording carries no role. This route requires a proven moderation record.
    pointer = monitor.read(runtime.RUN / 'progress.json').get('latest', {}).get('source outcome', {})
    role = SOURCE_OUTCOME.fullmatch(pointer.get('file', ''))
    key = pointer.get('look')
    addressed = re.search(r'(merc/[a-z0-9-]+/[a-z0-9-]+)(?:/(splash|sheet))?', error)
    if key and role and (not addressed or addressed.group(1) == key and addressed.group(2) in (None, role.group(1))):
        return key, role.group(1), False
    return None


def retry(runtime, plan, service, status, state, path, slot_locks, now, dry_run):
    target = retry_target(runtime, status)
    if not target:
        if status.get('state') == 'running':
            return report('none', 'The live controller owns progress. No safely recoverable source retry was identified.')
        return report('blocked', f'The active queue is in {status.get("state", "an unknown state")} without a proven local remedy.')
    key, role, named_ambiguity = target
    work, _, expected = source_evidence(runtime, plan, key, role)
    if expected != 'provider hold' and not named_ambiguity:
        return report('blocked', 'The source-local retry has no independently proven moderation outcome.')
    outcome = digest(work / f'{role}-outcome.json')
    anchor = newest_progress(runtime, plan)
    error_sha = sha256(status['error'].encode()).hexdigest()
    retry = state.get('retry', {})
    if (retry.get('outcome') != outcome or retry.get('key') != key or retry.get('progress') != anchor
            or retry.get('error_sha256') != error_sha):
        note = {'outcome': outcome, 'key': key, 'role': role, 'progress': anchor,
                'first_seen': now, 'first_retry': status.get('at'), 'error_sha256': error_sha}
        if not dry_run:
            save_state(path, {**state, 'retry': note})
        return report('observing', f'Observed one proven saved failure for {key}/{role}. Waiting for a repeated retry.')
    if (now - retry['first_seen'] < MIN_REPEAT or now - anchor < MIN_STALE
            or status.get('at') == retry['first_retry'] or status.get('next_retry_epoch', 0) < now + 3):
        return report('observing', f'Awaiting repeated retry without newer durable progress for {key}/{role}.')
    with locks(slot_locks):
        current = monitor.read(runtime.RUN / 'status.json')
        candidate = show(UNIT)
        verify_live(runtime, plan, candidate)
        if (current != status or protected(runtime.RUN, current, now)
                or candidate.get('ActiveState') != 'active' or candidate.get('InvocationID') != service.get('InvocationID')
                or newest_progress(runtime, plan) != anchor
                or digest(work / f'{role}-outcome.json') != outcome):
            return report('blocked', 'Queue or receipt changed before quarantine.')
        work, inputs, expected = source_evidence(runtime, plan, key, role)
        if dry_run:
            return report('would quarantine', f'The saved {key}/{role} attempt proves a {expected}.')
        clock = time()
        if current['next_retry_epoch'] < clock + 2:
            return report('observing', 'The controller is due to retry. A later check can reassess the saved outcome.')
        result = runtime.classify(key, work, role, inputs)
        terminal = monitor.read(work / 'result.json')
        if result != expected or terminal.get('look') != key or terminal.get('stage') != expected:
            raise RuntimeError('The terminal stage differs from the verified receipt')
    return report('quarantined', f'{key}/{role} is recorded as a {expected}. Fresh activity will confirm recovery.', True)


def recover(config, path, now, dry_run=False):
    service = show(UNIT)
    runtime, plan = bind(config, service)
    state = monitor.read(path) if path.exists() else {}
    if state.get('capture_sha256') != SHA:
        state = {'capture_sha256': SHA}
    status = monitor.read(runtime.RUN / 'status.json')
    slot_locks = [runtime.pilot.SLOTS / f'slot-{slot}.lock' for slot in plan['slots']['merc']]
    protection = protected(runtime.RUN, status, now)
    if protection:
        if drained(service) and (daily_sha := matured_daily(runtime, plan, status, now)):
            return restart(runtime, plan, service, state, path, slot_locks, now, dry_run, daily_sha)
        return report('protected', protection)
    if daily_conflict(status):
        return reconcile_daily(runtime, plan, service, slot_locks, now, dry_run)
    if service['ActiveState'] in ('inactive', 'failed'):
        if status.get('state') not in STARTABLE:
            return report('blocked', f'The queue is inactive after {status.get("state", "an unknown state")}; inspect its last failure.')
        return restart(runtime, plan, service, state, path, slot_locks, now, dry_run)
    if service['ActiveState'] == 'active':
        return retry(runtime, plan, service, status, state, path, slot_locks, now, dry_run)
    return report('blocked', f'Systemd already reports {service["ActiveState"]}.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    try:
        STATE.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with locks([STATE.with_suffix('.lock')], allow_create=True):
            result = recover(monitor.read(args.config), STATE, time(), args.dry_run)
    except BlockingIOError:
        result = report('busy', 'A recovery check or worker still holds its lock.')
    except (OSError, ValueError, TypeError, KeyError, RuntimeError, subprocess.SubprocessError) as error:
        result = report('blocked', f'Recovery proof failed: {error}' if isinstance(error, ValueError)
                        else f'Recovery proof failed ({type(error).__name__}).')
    print(json.dumps(result), flush=True)


if __name__ == '__main__':
    main()
