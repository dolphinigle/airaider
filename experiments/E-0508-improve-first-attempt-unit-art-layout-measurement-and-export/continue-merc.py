"""Supervise the admitted merc continuation from durable source and review receipts."""

import argparse
from concurrent.futures import ThreadPoolExecutor, wait
import fcntl
from importlib import import_module
from hashlib import sha256
import json
import os
import re
from pathlib import Path
import shutil
import signal
import subprocess
import sys
from threading import Event
from time import sleep, time
from tempfile import TemporaryDirectory

base = import_module('fresh-production')
refusal = import_module('source-refusal')
pilot, receipt, queue = base.pilot, base.receipt, base.queue
producer, trial, checkpoint = base.producer, base.trial, base.checkpoint
read, hashes, digest, once = base.read, base.hashes, base.digest, base.once
SCRIPT = Path(__file__).resolve()
OLD = base.RUN
PRIOR = OLD / 'window-1'
RUN = OLD.with_name('fresh-production-v5')
CAPTURE = RUN / 'capture.json'
WORK = RUN / 'work'
STATUS = RUN / 'status.json'
UNIT = 'airaider-e0508-merc-continuation-v5'
HELD = 'merc/orc-woman/firearm-2'
PAIR = 'merc/northerner-woman/draconic-2'
OLD_PLAN_SHA = 'eaefe67515774b8820cda4be5a9113f62270c451c61098b5ea00c2462e90835b'
OLD_END_SHA = '60b864c9b393558943c7e09af6487f6849fccd262e7fda7e9e9e8ee07fc09500'
CONTROL = (SCRIPT, Path(refusal.__file__), base.SCRIPT, base.QUEUE_SOURCE, Path(receipt.__file__),
           Path(queue.quota.__file__))
PAUSED = Event()
EXECUTABLES = ('bash', 'python3', 'node', 'codex', 'realpath', 'flock', 'grep', 'tail', 'mv', 'cp',
               'cat', 'date', 'git', 'cc')


def archived():
    plan = read(OLD / 'capture.json')
    end = read(PRIOR / 'finished.json')
    if (digest(OLD / 'capture.json') != OLD_PLAN_SHA or digest(PRIOR / 'finished.json') != OLD_END_SHA
            or plan['kind'] != 'merc' or end['next'] is not None or len(end['outcomes']) != 9
            or end['outcomes'][HELD] != 'blocked' or end['outcomes'][PAIR] != 'deferred'):
        raise ValueError('The previous merc capture or terminal changed')
    pending = [key for key in plan['pending'] if key not in end['outcomes']]
    if len(pending) != 1574 or any(receipt.exists(PRIOR / key) for key in pending):
        raise ValueError('The untouched merc inventory changed')
    proof = refusal.moderation(PRIOR / HELD, 'sheet', receipt.prepared(PRIOR / HELD, HELD))
    carry = receipt.partial(PRIOR / PAIR, PAIR, queue.CACHE_ROOTS)
    if proof is None or set(carry['completed_roles']) != set(receipt.ROLES) or carry['refusal'] is not None:
        raise ValueError('The prior moderation or untouched combined-read evidence differs')
    return plan, pending, proof, carry


def service_environment():
    executable, node = (shutil.which(program) for program in ('codex', 'node'))
    if not executable or not node:
        raise ValueError('Node and the subscription CLI are required')
    path = f'{Path(node).parent}:{Path(executable).parent}:/usr/local/bin:/usr/bin:/bin:{Path.home()}/.local/bin'
    return {'PATH': path, 'CODEX_HOME': str(queue.CODEX_HOME_PATH), 'CODEX_BIN': executable,
            'PYTHONDONTWRITEBYTECODE': '1'}


def dependency_preflight():
    found = {program: shutil.which(program) for program in EXECUTABLES}
    if any(not path for path in found.values()):
        raise ValueError(f'Missing service executable: {found}')
    import PIL
    import numpy
    import scipy
    for program in ('node', 'codex', 'grep', 'git', 'cc'):
        subprocess.run([found[program], '--version'], check=True, stdout=subprocess.DEVNULL)
    subprocess.run([OLD / 'runtime/v5/node_modules/.bin/tsx', '--version'], check=True, stdout=subprocess.DEVNULL)
    print(json.dumps({'executables': found, 'python_modules': [PIL.__name__, numpy.__name__, scipy.__name__]}))


def systemd_options(env):
    return ['systemd-run', '--user', f'--working-directory={pilot.REPO}',
            '--property=UnsetEnvironment=OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID',
            *(f'--setenv={key}={value}' for key, value in env.items())]


def weekly_window(observed):
    reset = observed.get('resets_at')
    if type(reset) is not int or reset <= time():
        raise queue.quota.QuotaUnavailable(observed.get('error', 'No current official weekly reset was observed'))
    if type(observed.get('ordinary_usage_allowed')) is not bool:
        raise queue.quota.QuotaUnavailable('The weekly subscription access state was unavailable')
    queue.account_window(observed, reset)


def capture(review_commit):
    prior, pending, moderation, carry = archived()
    pilot.stopped_units()
    if queue.old_checkpoint.unit_state(base.PREFIX + '1.service').get('ActiveState') not in ('inactive', 'failed'):
        raise ValueError('The previous merc service is still active')
    old_timer = subprocess.check_output(['systemctl', '--user', 'show', base.PREFIX+'1.timer',
                                         '-p', 'NextElapseUSecRealtime', '--value'], text=True).strip()
    if old_timer and old_timer != 'n/a':
        raise ValueError('The previous merc timer still has a scheduled firing')
    if not (OLD / 'stop').exists():
        once(OLD / 'stop', {'at': trial.timestamp(), 'reason': 'Preserve v4, resume eligible looks in v5.'})
    subprocess.run(['systemctl', '--user', 'disable', '--now', base.PREFIX+'1.timer'], check=True)
    env = service_environment()
    checked = subprocess.run([*systemd_options(env), '--wait', '--pipe', '--quiet', '/usr/bin/python3',
                             str(SCRIPT), 'dependencies'], check=True, capture_output=True, text=True)
    dependencies = json.loads(checked.stdout.splitlines()[-1])
    plan, pilot_evidence = base.prepared_pilot()
    source, publication, overrides = base.runtime_revision(plan, review_commit)
    op = str(pilot.OPERATOR)
    operator = (pilot.REPO / op).read_bytes()
    if operator != subprocess.check_output(['git', 'show', f'HEAD:{op}'], cwd=pilot.REPO):
        raise ValueError('Commit the corrected draw operator before capture')
    source[op] = sha256(operator).hexdigest()
    overrides[op] = operator
    meter = queue.read_snapshot()
    try:
        weekly_window(meter)
    except (queue.quota.QuotaExhausted, queue.quota.QuotaUsageBlocked):
        # Capture is image-free. The supervisor waits on provider access before any draw.
        pass
    installed = {**checkpoint.remote_registry(checkpoint.remote_tip()), **read(pilot.REPO / checkpoint.REGISTRY)}
    media_tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=checkpoint.ASSET_REPO)
    media_paths = checkpoint.git('ls-tree', '-r', '--name-only', media_tip, '--', 'v6/merc-looks',
                                 cwd=checkpoint.ASSET_REPO).splitlines()
    catalog = {'merc': read(pilot.REPO / pilot.tool_path('merc') / 'looks.json')}
    keys, occupied = [], []
    for key in [PAIR, *pending]:
        relative = 'v6/merc-looks/' + key.split('/', 1)[1]
        external = any(path.startswith((relative+'.', relative+'-', relative+'/')) for path in media_paths)
        (keys if not external and base.available(key, installed, catalog) else occupied).append(key)
    RUN.mkdir(parents=True, exist_ok=False)
    base.RUN = RUN
    base.freeze_runtime(source, overrides)
    code = hashes(pilot.REPO, [str(path.relative_to(pilot.REPO)) for path in CONTROL])
    plan = {'kind': 'merc', 'slots': {'merc': [0, 1]}, 'keys': keys, 'occupied': occupied, 'carry': carry,
            'moderation': moderation, 'prior_terminal_sha256': OLD_END_SHA, 'pilot_evidence': pilot_evidence,
            'source_sha256': source, 'publication_sha256': publication, 'code_sha256': code,
            'renderer_index_sha256': base.render_hashes(('merc',)), 'preflight_quota': meter,
            'prior_weekly_resets_at': prior['weekly_resets_at'],
            'service_environment': env, 'dependencies': dependencies, 'review_commit': review_commit,
            'new_source_ceiling': 2 * sum(key != PAIR for key in keys)}
    once(CAPTURE, plan)
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'pending': len(keys), 'occupied': occupied,
                      'maximum_source_roles': plan['new_source_ceiling'], 'weekly': meter}), flush=True)


def check_plan(expected):
    _, untouched, moderation, carry = archived()
    plan = read(CAPTURE)
    keys = plan['keys'] + plan['occupied']
    if (digest(CAPTURE) != expected or set(keys) != {PAIR, *untouched} or len(keys) != len(set(keys))
            or plan['kind'] != 'merc' or plan['slots'] != {'merc': [0, 1]}
            or plan['moderation'] != moderation or plan['carry'] != carry
            or plan['renderer_index_sha256'] != base.render_hashes(('merc',))
            or hashes(RUN / 'runtime', plan['source_sha256']) != plan['source_sha256']
            or hashes(pilot.REPO, plan['code_sha256']) != plan['code_sha256']
            or hashes(pilot.REPO, plan['publication_sha256']) != plan['publication_sha256']):
        raise ValueError('Captured source, procedure or cohort changed')
    return plan


def set_status(state, **values):
    producer.marker(STATUS, {'state': state, 'at': trial.timestamp(), **values})


def move_carry(source, destination, key, proof):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='.carry-', dir=destination.parent) as scratch:
        staged = Path(scratch) / 'look'
        staged.mkdir()
        receipt.carry(source, staged, key, proof, queue.CACHE_ROOTS)
        staged.rename(destination)


def classify(key, work, role, inputs):
    request, outcome = receipt.outcome(work, role, inputs)
    code = outcome['returncode']
    if code == 0:
        receipt.completed(work, role, inputs)
        return None
    mark = refusal.moderation(work, role, inputs)
    if mark:
        return queue.terminal(key, work, 'provider hold', evidence=mark)
    if code == 75:
        try:
            # Validate the structured refusal without installing a terminal claim until proven.
            log = (work / f'{role}-worker.log').read_text()
            receipt.reset_from_tool(log, receipt.epoch(request['at']), receipt.epoch(outcome['at']))
        except (OSError, KeyError, ValueError, TypeError):
            pass
        else:
            queue.terminal(key, work, role, returncode=75, reason=receipt.QUOTA_REASON)
            PAUSED.set()
            return 'daily refusal'
    if code == 65 and (work / f'{role}.candidate.png').is_file():
        return queue.terminal(key, work, 'source hold', role=role)
    log = (work / f'{role}-worker.log').read_text(errors='replace')
    if not receipt.SESSION.search(log) or re.search(
            r'http 401\b|status(?: code)?[\s:=]+401\b|authentication failed|not logged in|No space left on device|command not found',
            log, flags=re.I):
        raise ValueError(f'{key}/{role}: subscription, filesystem or worker startup blocked; inspect retained worker log')
    return queue.terminal(key, work, 'ambiguous source hold', role=role, returncode=code)


def draw_once(key, work, role, operator, inputs):
    refs = receipt.refs(work, role)
    once(work / f'{role}-request.json', {'at': trial.timestamp(), 'model': receipt.MODEL,
         'transparent': role == 'splash', 'prompt_sha256': inputs[f'{role}-prompt.txt'],
         'references_in_order': refs})
    code, _ = producer.run_phase(work, 'draw', ['bash', '-c', operator, pilot.RUNTIME / pilot.OPERATOR, work, role])
    once(work / f'{role}-outcome.json', {'at': trial.timestamp(), 'returncode': code,
         'sha256': hashes(work, receipt.saved(work, role))})
    if receipt.prepared(work, key) != inputs or receipt.refs(work, role) != refs:
        raise ValueError('The source preparation changed during its request')
    return classify(key, work, role, inputs)


def role_step(key, work, role, operator, inputs):
    outcome = work / f'{role}-outcome.json'
    request = work / f'{role}-request.json'
    if outcome.is_file():
        return classify(key, work, role, inputs)
    if receipt.exists(request) or any(receipt.exists(work / name) for name in receipt.role_files(role)):
        return queue.terminal(key, work, 'ambiguous source hold', role=role)
    return draw_once(key, work, role, operator, inputs)


def operator_stop():
    if (RUN / 'stop').exists():
        producer.request_stop(None, None)
    return producer.STOP_REQUESTED.is_set()


def request_stop(sig, frame):
    producer.request_stop(sig, frame)
    if not (RUN / 'stop').exists():
        once(RUN / 'stop', {'at': trial.timestamp(), 'reason': 'Explicit service stop'})


def paused(weekly):
    return operator_stop() or PAUSED.is_set() or time() >= weekly


def look(key, slot, plan, remote, catalog, render, operator, weekly):
    work = WORK / key
    existing = read(work / 'result.json', {})
    if existing:
        return existing['stage']
    if paused(weekly):
        return 'waiting'
    with (pilot.SLOTS / f'slot-{slot}.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if not work.exists():
            if not base.available(key, {**remote, **read(pilot.REPO / checkpoint.REGISTRY)}, catalog):
                work.mkdir(parents=True)
                return queue.terminal(key, work, 'existing art')
            if key == PAIR:
                move_carry(PRIOR / key, work, key, plan['carry'])
            else:
                base.prepare(key, work, None, render)
        try:
            if not (work / 'claimed.json').exists():
                once(work / 'claimed.json', {'look': key, 'at': trial.timestamp(), 'slot': slot})
            inputs = receipt.prepared(work, key)
            for role in receipt.ROLES:
                if paused(weekly):
                    return 'waiting'
                outcome = role_step(key, work, role, operator, inputs)
                if outcome:
                    return outcome
            if paused(weekly):
                return 'waiting'
            prepared_result = read(work / 'pilot-result.json', {})
            if prepared_result:
                stage = prepared_result['stage']
                if stage == 'verified':
                    trial.verified_delivery(key.split('/', 1)[1], work)
                return queue.terminal(key, work, stage if stage != 'deferred' else 'ambiguous review hold')
            if any(receipt.exists(work / name) for name in (
                    'sprite-review-request.json', 'sprite-read.json', 'sprite-read-inflight.json')):
                try:
                    trial.verified_delivery(key.split('/', 1)[1], work)
                except queue.FAILURES:
                    return queue.terminal(key, work, 'ambiguous review hold')
                return queue.terminal(key, work, 'verified')
            if not (work / 'native-edge-policy.json').exists():
                base.bind_native_edge_policy(work, inputs)
            stage = pilot.review(work, 'merc')
            return queue.terminal(key, work, stage if stage != 'deferred' else 'ambiguous review hold')
        except RuntimeError as error:
            request = work / 'sprite-review-request.json'
            if request.is_file() and not (work / 'result.json').exists():
                if producer.PROVIDER_LIMIT.search(str(error)):
                    # A weekly or authentication failure may need account reconciliation.
                    raise
                return queue.terminal(key, work, 'ambiguous review hold', error=str(error)[-600:])
            raise


def reset_queue(keys):
    result = {}
    for key in keys:
        work = WORK / key
        stage = read(work / 'result.json', {}).get('stage')
        if stage in receipt.ROLES:
            proof = receipt.partial(work, key, queue.CACHE_ROOTS)
            result[key] = proof
    return result


def carry_after_reset():
    marker = RUN / 'official-wait.json'
    if not marker.exists():
        return True
    wait_state = read(marker)
    if time() < wait_state['after']:
        set_status(wait_state['state'], resumes_at=wait_state['after'])
        sleep(max(0, min(60, wait_state['after'] - time())))
        return False
    for key, proof in wait_state.get('carry', {}).items():
        prior = RUN / 'quota-history' / str(wait_state['after']) / key
        current = WORK / key
        if not prior.exists():
            if receipt.partial(current, key, queue.CACHE_ROOTS) != proof:
                raise ValueError('Quota-refused source evidence changed')
            prior.parent.mkdir(parents=True, exist_ok=True)
            current.rename(prior)
        if not current.exists():
            move_carry(prior, current, key, proof)
        elif receipt.prepared(current, key) != proof['prepared_sha256']:
            raise ValueError('A carried quota look changed during its recovery')
    marker.unlink()
    return True


def wait_for_weekly():
    observed = queue.read_snapshot()
    try:
        weekly_window(observed)
    except queue.quota.QuotaExhausted:
        producer.marker(RUN / 'official-wait.json',
                        {'state': 'weekly quota wait', 'after': observed['resets_at']+60})
        return None
    return observed


def process(plan, meter):
    producer.RUN = base.RUN = RUN
    pilot.STOP = producer.STOP
    pilot.RUN = base.followup.RUN = WORK
    base.CAPTURE = CAPTURE
    pilot.RUNTIME = RUN / 'runtime'
    producer.run_phase = base.phase
    operator = (pilot.RUNTIME / pilot.OPERATOR).read_text()
    catalog = {'merc': read(pilot.REPO / pilot.tool_path('merc') / 'looks.json')}
    render = base.render_index(('merc',))
    remote = checkpoint.remote_registry(checkpoint.remote_tip())
    weekly = meter['resets_at']
    keys = plan['keys']
    if producer.free_space() < producer.RESERVE + 2 * producer.PAIR_BUDGET:
        raise ValueError('Working disk reserve reached')
    base.publish(WORK, keys, remote, plan['code_sha256'], final=True)
    pending = [key for key in keys if not (WORK / key / 'result.json').exists()]
    PAUSED.clear()
    set_status('running', weekly=meter)
    def worker(rows, slot):
        for key in rows:
            if paused(weekly):
                break
            if producer.free_space() < producer.RESERVE + 2 * producer.PAIR_BUDGET:
                PAUSED.set()
                raise ValueError('Working disk reserve reached')
            stage = look(key, slot, plan, remote, catalog, render, operator, weekly)
            print(key, stage, flush=True)

    # A single ordinary image-bearing look establishes each restart or reset window.
    iterator = iter(pending)
    for key in iterator:
        worker([key], 0)
        if any((WORK / key / f'{role}-request.json').exists() for role in receipt.ROLES) and key != PAIR:
            break
    with ThreadPoolExecutor(max_workers=2) as pool:
        remaining = list(iterator)
        jobs = {pool.submit(worker, remaining[slot::2], slot) for slot in (0, 1)}
        while jobs:
            done, jobs = wait(jobs, timeout=queue.CHECKPOINT_POLL)
            for job in done:
                try:
                    job.result()
                except BaseException:
                    PAUSED.set()
                    raise
            base.publish(WORK, keys, remote, plan['code_sha256'])
    base.publish(WORK, keys, remote, plan['code_sha256'], final=True)


def wait_recheck(state, error, seconds=60):
    retry = time() + seconds
    set_status(state, error=str(error), next_retry_epoch=retry)
    while time() < retry and not operator_stop():
        sleep(max(0, min(5, retry-time())))


def supervise(expected):
    WORK.mkdir(exist_ok=True)
    pilot.SLOTS.mkdir(parents=True, exist_ok=True)
    with (trial.PRODUCTION / 'cohort.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        invocation = os.environ.get('INVOCATION_ID', str(os.getpid()))
        (RUN / 'invocations').mkdir(exist_ok=True)
        once(RUN / 'invocations' / f'{invocation}.json', {'at': trial.timestamp(), 'plan_sha256': expected})
        signal.signal(signal.SIGTERM, request_stop)
        signal.signal(signal.SIGINT, request_stop)
        while not operator_stop():
            try:
                plan = check_plan(expected)
                refusals = reset_queue(plan['keys'])
                if refusals and not (RUN / 'official-wait.json').exists():
                    resets = {proof['refusal']['resets_at'] for proof in refusals.values()}
                    if len(resets) != 1:
                        raise ValueError('Daily image refusals did not agree on the official reset')
                    producer.marker(RUN / 'official-wait.json', {'state': 'daily image quota wait',
                        'after': resets.pop()+60, 'carry': refusals})
                if not carry_after_reset():
                    continue
                meter = wait_for_weekly()
                if meter is None:
                    continue
                process(plan, meter)
                if all((WORK / key / 'result.json').exists() for key in plan['keys']) and not reset_queue(plan['keys']):
                    set_status('complete')
                    return 0
            except queue.quota.QuotaUsageBlocked as error:
                wait_recheck('subscription access wait', error)
            except (ValueError, KeyError) as error:
                wait_recheck('blocked on prerequisite', error)
            except (OSError, RuntimeError, subprocess.SubprocessError) as error:
                set_status('process restart wait', error=str(error), next_retry_epoch=time()+60)
                raise
        set_status('operator stop')
        return 0


def status():
    plan = read(CAPTURE, {})
    counts, requests, natives, reviews, latest = {}, 0, 0, 0, {}
    for key in plan.get('keys', []):
        work = WORK / key
        stage = read(work / 'result.json', {}).get('stage', 'in progress' if work.exists() else 'untouched')
        if stage in receipt.ROLES:
            stage = 'daily quota wait'
        counts[stage] = counts.get(stage, 0) + 1
        requests += sum((work / f'{role}-request.json').exists() for role in receipt.ROLES)
        natives += sum((work / f'{role}.png').exists() for role in receipt.ROLES)
        reviews += (work / 'sprite-read.json').exists()
        for role in receipt.ROLES:
            for name, filename in (('request', f'{role}-request.json'), ('admission', f'{role}-outcome.json')):
                record = read(work / filename, {})
                if record.get('at') and (name == 'request' or record['returncode'] == 0):
                    if record['at'] > latest.get(name, {}).get('at', ''):
                        latest[name] = {'at': record['at'], 'look': key, 'role': role}
        if (work / 'result.json').is_file():
            at = (work / 'result.json').stat().st_mtime
            if at > latest.get('look_completion', {}).get('epoch', 0):
                latest['look_completion'] = {'epoch': at, 'look': key, 'stage': stage}
    service = subprocess.run(['systemctl', '--user', 'show', UNIT+'.service', '-p', 'ActiveState',
                              '-p', 'SubState', '-p', 'MainPID', '-p', 'NRestarts', '-p', 'Result'],
                             capture_output=True, text=True).stdout
    print(json.dumps({'capture': digest(CAPTURE) if CAPTURE.exists() else None, 'counts': counts,
                      'source_requests_including_carried': requests, 'native_roles': natives, 'combined_reads': reviews,
                      'status': read(STATUS, {}), 'latest': latest,
                      'service': dict(line.split('=', 1) for line in service.splitlines())},
                     indent=2))



def service_definition(plan, expected):
    env = ' '.join(f'"{key}={value}"' for key, value in plan['service_environment'].items())
    return f"""[Unit]
Description=E-0508 receipt-resuming merc generation
StartLimitIntervalSec=0

[Service]
Type=exec
WorkingDirectory={pilot.REPO}
ExecStart=/usr/bin/python3 {SCRIPT} run {expected}
Environment={env}
UnsetEnvironment=OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
Restart=on-failure
RestartSec=60s
KillMode=mixed
TimeoutStopSec=25min

[Install]
WantedBy=default.target
"""


def start(expected):
    plan = check_plan(expected)
    if (RUN / 'stop').exists() or read(STATUS, {}).get('state') == 'complete':
        raise ValueError('This capture is stopped or complete')
    unit = service_definition(plan, expected)
    path = Path(os.environ.get('XDG_CONFIG_HOME', Path.home() / '.config')) / 'systemd/user' / (UNIT + '.service')
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        if path.read_text() != unit:
            raise ValueError('The durable service name already refers to a different capture')
    else:
        with path.open('x') as out:
            out.write(unit)
    subprocess.run(['systemctl', '--user', 'daemon-reload'], check=True)
    state = queue.old_checkpoint.unit_state(UNIT + '.service').get('ActiveState')
    if state == 'failed':
        subprocess.run(['systemctl', '--user', 'reset-failed', UNIT + '.service'], check=True)
    subprocess.run(['systemctl', '--user', 'enable', '--now', UNIT + '.service'], check=True)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('dependencies', 'capture', 'start', 'run', 'status'))
    parser.add_argument('value', nargs='?')
    args = parser.parse_args()
    if args.action == 'dependencies':
        dependency_preflight()
    elif args.action == 'capture':
        capture(args.value)
    elif args.action == 'start':
        start(args.value)
    elif args.action == 'run':
        return supervise(args.value)
    else:
        status()
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
