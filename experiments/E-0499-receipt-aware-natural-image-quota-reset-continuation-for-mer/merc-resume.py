#!/usr/bin/env python3
"""Finish the original E-0492 merc queue across at most four natural daily image windows."""

import argparse
from collections import Counter
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
from importlib import import_module
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
from time import monotonic, sleep, time

sys.dont_write_bytecode = True
import merc_quota as quota
import merc_receipts as receipt

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
V1 = (HERE / 'raw/merc-v1').resolve()
V1_CAPTURE = HERE / 'merc-cohort.json'
V1_CAPTURE_SHA = 'db3210868fa221e9271d36c3b662368568d28d38fde1244c902d6ea517c6e84f'
RUN = (HERE / 'raw/merc-v2').resolve()
CAPTURE = HERE / 'merc-rearm.json'
MAX_WINDOWS = 4
FIRST_START = int(receipt.epoch('2026-12-11T08:40:00+00:00'))
GRACE_SECONDS = 60
REARM_DELAY = 120
UNIT_PREFIX = 'airaider-e0499-merc-v2-w'
ORIGINAL_SHA = 'e45157fa7c9c6ab4f4b530932173824ffd46615851f53f04f8255c26b5fe9415'
ORIGINAL_WRAPPER_COMMIT = 'eeac1ce7b'
FIRST_RESET = 1796976515
BATCH = 16
PERIOD = 30 * 60
CHECKPOINT_POLL = 30

sys.path.insert(0, str(next(HERE.parent.glob('E-0492-*'))))
old_checkpoint = import_module('checkpoint-live')
art = old_checkpoint.art
trial = art.trial
producer = art.producer
publish = old_checkpoint.publish
checkpoint = publish.checkpoint
ORIGINAL = art.RUN
RUNTIME = art.RUNTIME
FROZEN_TOOLS = art.RUNTIME_TOOLS
LIVE_TOOLS = trial.TOOLS
ROLES = receipt.ROLES
once = trial.once
read = trial.read
digest = receipt.digest
hashes = receipt.hashes
WORKERS = art.WORKERS
FAILURES = (OSError, ValueError, KeyError, RuntimeError, TypeError, subprocess.SubprocessError)
ARCHIVES = (producer.RUN, trial.experiment('0483') / 'raw', trial.RUN,
            *(ORIGINAL.parent / name for name in ('combat-alpha-v1', 'combat-alpha-v2', 'contact-queue-v1',
                                                    'contact-queue-v2', 'recovery-v1', 'targeted-v1',
                                                    'targeted-contacts-v1')))
CODEX_HOME_PATH = Path(os.environ.get('CODEX_HOME', Path.home() / '.codex')).resolve()
CACHE_ROOTS = tuple(sorted({Path.home() / '.codex/generated_images', CODEX_HOME_PATH / 'generated_images'}))
UNDRAWN_FILES = {*receipt.PREPARED, 'prepare.log', 'draw.lock', 'process.lock'}


class DailyWindowBound(ValueError):
    """The remaining work reaches the daily continuation or weekly boundary."""


def command(*args):
    return subprocess.run(args, cwd=REPO, env=producer.ENV, text=True, capture_output=True,
                          check=True, timeout=60).stdout


def original_plan():
    path = ORIGINAL / 'plan.json'
    if digest(path) != ORIGINAL_SHA:
        raise ValueError('The original E-0492 allowlist changed')
    plan = read(path)
    cohort = plan['selected']
    if (len(cohort) != 2279 or len(set(cohort)) != len(cohort)
            or not all(re.fullmatch(r'[a-z]+-(?:man|woman)/[a-z0-9-]+', key) for key in cohort)
            or plan['workers'] != WORKERS or plan['draw_model'] != receipt.MODEL
            or plan['sprite_review_model'] != 'gpt-6-luna' or trial.PREPARED != receipt.PREPARED):
        raise ValueError('Unexpected original queue, models or preparation files')
    if hashes(RUNTIME, plan['snapshot_sha256']) != plan['snapshot_sha256']:
        raise ValueError('The frozen E-0492 renderer changed')
    return plan


def code_manifest(original):
    overnight_wrappers = {str(Path(module.__file__).relative_to(REPO)) for module in (art, old_checkpoint)}
    paths = [Path(module.__file__) for module in (trial, producer, publish, checkpoint)]
    paths.append(Path(old_checkpoint.unit_state.__code__.co_filename))
    local = hashes(REPO, sorted(overnight_wrappers | {str(path.relative_to(REPO)) for path in paths}))
    for name, sha in local.items():
        commit = ORIGINAL_WRAPPER_COMMIT if name in overnight_wrappers else original['checkout']
        committed = subprocess.check_output(['git', 'show', f'{commit}:{name}'], cwd=REPO)
        if sha256(committed).hexdigest() != sha:
            raise ValueError(f'Original E-0492 helper changed: {name}')
    tools = {name: sha for name, sha in original['snapshot_sha256'].items()
             if name.startswith('v6/tools/merc-looks/') and name.endswith('.py')}
    if hashes(REPO, tools) != tools:
        raise ValueError('The live installer or verification helpers differ from the frozen original')
    own = hashes(REPO, (str(path.relative_to(REPO)) for path in (
        Path(__file__).resolve(), Path(receipt.__file__), Path(quota.__file__))))
    return {**local, **tools, **own}


def quiet_archives(key):
    for root in ARCHIVES:
        directory = root / key
        if (receipt.exists(directory) and (directory.is_symlink() or not directory.is_dir()
                or any(path.name not in UNDRAWN_FILES or path.is_symlink()
                       for path in directory.iterdir()))):
            raise ValueError(f'{key}: a retained source, prior attempt or metadata hold exists in {root.name}')
    old = ARCHIVES[0] / key
    if any(old.parent.glob(f'{old.name}.attempt*')):
        raise ValueError(f'{key}: a retained broad-queue attempt exists')


def live_state():
    return read(art.REGISTRY), read(LIVE_TOOLS / 'looks.json')


def occupied(key, installed, catalog):
    prefix = producer.CANONICAL / key
    return (key in installed or key not in catalog or bool(catalog[key].get('legacyKey'))
            or any(receipt.exists(prefix.with_suffix(suffix)) for suffix in ('.fx.json', '.spec.json'))
            or any(prefix.parent.glob(f'{prefix.name}-*.webp')))


def previous_startup():
    """The same daily window can be launched again only after a zero-attempt startup failure."""
    if digest(V1_CAPTURE) != V1_CAPTURE_SHA:
        raise ValueError('The first continuation capture changed')
    original = read(V1_CAPTURE)
    directory = V1 / 'window-1'
    names = ('armed.json', 'started.json', 'window.json', 'finished.json', 'quota-before.json', 'quota-after.json')
    if {path.name for path in directory.iterdir()} != set(names):
        raise ValueError('The prior window has extra artifacts or missing startup receipts')
    window, started, finished = (read(directory / name) for name in ('window.json', 'started.json', 'finished.json'))
    if (window != initial_window(original) or started['window_sha256'] != digest(directory / 'window.json')
            or started['plan_sha256'] != V1_CAPTURE_SHA or finished['invocation'] != started['invocation']
            or finished['plan_sha256'] != V1_CAPTURE_SHA or finished['window_sha256'] != started['window_sha256']
            or finished['pending'] != window['keys'] or finished['counts'] != {'unstarted': len(window['keys'])}
            or finished['state'] != 'blocked'
            or finished['error'] != 'The captured weekly subscription allowance is unavailable or exhausted'
            or finished['outcomes'] or finished['files'] or finished['publication'] or finished['next']):
        raise ValueError('The prior window does not prove a zero-attempt startup block')
    for name in ('before', 'after'):
        meter = read(directory / f'quota-{name}.json')
        if meter != finished[f'quota_{name}'] or meter.get('error') != 'Quota snapshot unavailable (RuntimeError)':
            raise ValueError('The prior meter failure does not match its terminal receipt')
    return hashes(directory, names)


def read_snapshot():
    try:
        return quota.read_quota(producer.ENV)
    except quota.QuotaUnavailable as error:
        return {'observed_at': quota.timestamp(), 'state': error.state, 'error': str(error)}
    except (OSError, subprocess.SubprocessError) as error:
        return {'observed_at': quota.timestamp(), 'state': 'weekly meter unavailable',
                'error': f'App-server quota transport failed ({type(error).__name__})'}


def prepare_rearm():
    prior_attempt = previous_startup()
    old = read(V1_CAPTURE)
    original = original_plan()
    if hashes(ORIGINAL, old['original_receipts_sha256']) != old['original_receipts_sha256']:
        raise ValueError('The original production receipts differ from the first capture')
    code = code_manifest(original)
    observed = read_snapshot()
    quota.account_window(observed, old['weekly_resets_at'])
    earliest = int(time()) + REARM_DELAY
    if not FIRST_START < earliest < old['weekly_resets_at']:
        raise ValueError('The rearmed start is outside the original weekly window')
    return {'previous_capture_sha256': V1_CAPTURE_SHA, 'previous_startup_sha256': prior_attempt,
            'code_sha256': code, 'first_earliest_epoch': earliest,
            'weekly_resets_at': old['weekly_resets_at'], 'preflight_quota': observed,
            'evidence_roots': [f'raw/merc-v2/window-{window}' for window in range(1, MAX_WINDOWS + 1)]}


def combined_plan():
    return {**read(V1_CAPTURE), **read(CAPTURE)}


def check_capture(plan_sha):
    plan = combined_plan()
    original = original_plan()
    if (digest(CAPTURE) != plan_sha or plan['original_plan_sha256'] != ORIGINAL_SHA
            or plan['previous_capture_sha256'] != V1_CAPTURE_SHA
            or plan['previous_startup_sha256'] != previous_startup()
            or hashes(ORIGINAL, plan['original_receipts_sha256']) != plan['original_receipts_sha256']
            or hashes(REPO, plan['code_sha256']) != plan['code_sha256']
            or not set(plan['pending']) <= set(original['selected'])
            or len(plan['pending']) != len(set(plan['pending']))):
        raise ValueError('The captured queue, prior receipts or continuation code changed')
    quota.account_window(plan['preflight_quota'], plan['weekly_resets_at'])
    return plan, original


def folder(number):
    return RUN / f'window-{number}'


def initial_window(plan):
    return {'number': 1, 'reset': plan['first_daily_reset'], 'earliest': plan['first_earliest_epoch'],
            'keys': plan['pending'], 'carry': {key: {'window': 0, 'proof': proof}
                                               for key, proof in plan['original_refusals'].items()
                                               if key in plan['pending']}}


def next_window(previous, pending, carried, refusals, weekly_reset):
    """Only one advancing, explicit daily boundary can authorize another window."""
    number = previous['number'] + 1
    if not pending or not refusals:
        raise ValueError('No confirmed daily image refusal for pending work')
    resets = {proof['resets_at'] for proof in refusals}
    if len(resets) != 1:
        raise ValueError('In-flight daily image refusals reported different resets')
    reset = resets.pop()
    if (type(reset) is not int or reset <= previous['reset']
            or any(receipt.epoch(proof['observed_at']) < previous['earliest'] for proof in refusals)):
        raise ValueError('The provider did not advance to a new daily reset after the scheduled probe')
    earliest = reset + GRACE_SECONDS
    if number > MAX_WINDOWS or earliest >= weekly_reset:
        raise DailyWindowBound('The bounded daily continuation ends before this reset')
    return {'number': number, 'reset': reset, 'earliest': earliest, 'keys': pending, 'carry': carried}


claim = once


def arm(window, plan_sha):
    utc = datetime.fromtimestamp(window['earliest'], timezone.utc)
    name = UNIT_PREFIX + str(window['number'])
    directory = folder(window['number'])
    if (RUN / 'stop').exists() or (window['number'] == 1 and time() >= window['earliest']):
        raise ValueError('The operator stopped the queue or the initial one-shot start has passed')
    # A final media checkpoint may finish after the next daily boundary. Give the
    # service manager time to arm the same one-shot probe and record the actual time.
    scheduled_epoch = max(window['earliest'], int(time()) + 10)
    if scheduled_epoch >= read(CAPTURE)['weekly_resets_at']:
        raise DailyWindowBound('The weekly window ends before the next timer can fire')
    scheduled_utc = datetime.fromtimestamp(scheduled_epoch, timezone.utc)
    executable = shutil.which('codex')
    node = shutil.which('node')
    if not executable or not node or not shutil.which('rg'):
        raise ValueError('Codex, Node and ripgrep must be available in the service environment')
    config = Path(os.environ.get('XDG_CONFIG_HOME', Path.home() / '.config')) / 'systemd/user'
    config.mkdir(parents=True, exist_ok=True)
    service = config / f'{name}.service'
    timer = config / f'{name}.timer'
    if receipt.exists(service) or receipt.exists(timer):
        raise ValueError(f'{name}: the one-shot timer or service already exists')
    directory.mkdir(parents=True, exist_ok=False)
    claim(directory / 'window.json', window)
    sha = digest(directory / 'window.json')
    path = f'{Path(node).parent}:{Path(executable).parent}:/usr/local/bin:/usr/bin:/bin:{Path.home()}/.local/bin'
    with service.open('x') as out:
        out.write(f'''[Unit]
Description=E-0499 original merc queue, natural image window {window['number']}

[Service]
Type=exec
WorkingDirectory={REPO}
ExecStart=/usr/bin/python3 {Path(__file__).resolve()} run {plan_sha} {window['number']} {sha}
Environment="PATH={path}" "CODEX_BIN={executable}" "CODEX_HOME={CODEX_HOME_PATH}" "PYTHONDONTWRITEBYTECODE=1"
UnsetEnvironment=OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
Restart=no
KillMode=mixed
TimeoutStopSec=25min
''')
    with timer.open('x') as out:
        out.write(f'''[Unit]
Description=E-0499 natural daily image quota window {window['number']}

[Timer]
OnCalendar={scheduled_utc:%Y-%m-%d %H:%M:%S} UTC
AccuracySec=1s
Persistent=true
Unit={name}.service

[Install]
WantedBy=timers.target
''')
    command('systemctl', '--user', 'daemon-reload')
    command('systemctl', '--user', 'enable', '--now', timer.name)
    state = command('systemctl', '--user', 'show', timer.name, '-p', 'ActiveState', '-p', 'SubState',
                    '-p', 'NextElapseUSecRealtime')
    if 'ActiveState=active' not in state or 'SubState=waiting' not in state:
        raise RuntimeError(f'{name}: timer did not enter its one-shot waiting state')
    marker = {'timer': timer.name, 'service': service.name, 'earliest_utc': utc.isoformat(),
              'scheduled_utc': scheduled_utc.isoformat(), 'window_sha256': sha,
              'state': dict(line.split('=', 1) for line in state.splitlines())}
    claim(directory / 'armed.json', marker)
    print(json.dumps(marker), flush=True)


def check_window(plan, number, window_sha):
    if not 1 <= number <= MAX_WINDOWS:
        raise ValueError('Window number is outside authorization')
    path = folder(number) / 'window.json'
    window = read(path)
    armed = read(folder(number) / 'armed.json')
    if number == 1:
        expected = initial_window(plan)
    else:
        previous = read(folder(number - 1) / 'finished.json')
        expected = previous['next']
        if previous['state'] != 'daily quota wait':
            raise ValueError('Previous window did not authorize continuation')
    if (digest(path) != window_sha or armed['window_sha256'] != window_sha
            or armed['timer'] != f'{UNIT_PREFIX}{number}.timer' or window != expected or window['number'] != number
            or not window['keys'] or len(window['keys']) != len(set(window['keys']))
            or not set(window['carry']) <= set(window['keys']) <= set(plan['pending'])
            or not window['reset'] + GRACE_SECONDS <= window['earliest'] <= receipt.epoch(armed['scheduled_utc'])
            <= time() < plan['weekly_resets_at']
            or (RUN / 'stop').exists()):
        raise ValueError('Window, time or operator stop is outside the captured continuation')
    return window


def terminal(key, work, stage, **details):
    claim(work / 'result.json', {'look': key, 'stage': stage, **details})
    return stage


def stop_requested():
    if (RUN / 'stop').exists():
        producer.request_stop(None, None)
    return producer.STOP.is_set()


def available(key, remote):
    installed, catalog = live_state()
    return not occupied(key, {**installed, **remote}, catalog)


def prepare_look(key, work, carry, original):
    if carry:
        prior = ORIGINAL if carry['window'] == 0 else folder(carry['window'])
        return receipt.carry(prior / key, work, key, carry['proof'], CACHE_ROOTS)
    if receipt.exists(ORIGINAL / key):
        raise ValueError(f'{key}: an originally absent production directory now exists')
    quiet_archives(key)
    command = [RUNTIME / 'v5/node_modules/.bin/tsx', FROZEN_TOOLS / 'prepare.ts', key, work]
    code, output = producer.run_phase(work, 'prepare', command)
    if code:
        raise ValueError(f'{key}: frozen preparation failed: {output}')
    inputs = hashes(work, receipt.PREPARED)
    splash, sheet = [(work / f'{role}-prompt.txt').read_text().splitlines() for role in ROLES]
    if (inputs['template.png'] != original['snapshot_sha256'][str(art.TEMPLATE)]
            or not splash[-1].startswith('Background: fully transparent')
            or any(line.startswith('Ink and paint:') for line in splash)
            or sum(line.startswith('Ink and paint:') for line in sheet) != 1
            or '#FF00FF' not in sheet[-1] or not sheet[-1].startswith('Background:')
            or not any(line.startswith('Effects:') and 'Draw no spell, magic, glow' in line for line in sheet)):
        raise ValueError(f'{key}: original splash/sheet policy is absent')
    claim(work / 'prepared.json', {'look': key, 'prepared_sha256': inputs, 'prompt_words': {
        role: len((work / f'{role}-prompt.txt').read_text().split()) for role in ROLES}})
    return inputs


def look(key, directory, window, original, remote, operator, weekly_reset):
    if stop_requested():
        return 'unstarted'
    work = directory / key
    work.mkdir(parents=True, exist_ok=False)
    try:
        if not available(key, remote):
            return terminal(key, work, 'existing art')
        if producer.free_space() < producer.RESERVE + WORKERS * producer.PAIR_BUDGET:
            raise ValueError('Merc production disk reserve reached')
        carry = window['carry'].get(key)
        inputs = prepare_look(key, work, carry, original)
        preserved = {} if carry is None else carry['proof']['completed_roles']
        claim(work / 'claimed.json', {'look': key, 'at': trial.timestamp(), 'carry': carry})
        for role in ROLES:
            if role in preserved:
                continue
            if stop_requested():
                return terminal(key, work, 'deferred')
            if not available(key, remote):
                return terminal(key, work, 'existing art')
            if time() >= weekly_reset:
                raise ValueError('The captured weekly subscription window ended')
            if any(receipt.exists(work / name) for name in receipt.role_files(role)):
                raise ValueError(f'{key}/{role}: evidence already exists before the single draw')
            references = receipt.refs(work, role)
            claim(work / f'{role}-request.json', {'at': trial.timestamp(), 'model': receipt.MODEL,
                  'transparent': role == 'splash', 'prompt_sha256': inputs[f'{role}-prompt.txt'],
                  'references_in_order': references})
            code, _ = producer.run_phase(work, 'draw', ['bash', '-c', operator, RUNTIME / art.OPERATOR, work, role])
            claim(work / f'{role}-outcome.json', {'at': trial.timestamp(), 'returncode': code,
                  'sha256': hashes(work, receipt.saved(work, role))})
            if receipt.prepared(work, key) != inputs or receipt.refs(work, role) != references:
                raise ValueError(f'{key}/{role}: image inputs changed during drawing')
            if code == 75:
                producer.STOP.set()
                terminal(key, work, role, returncode=75, reason=receipt.QUOTA_REASON)
                receipt.partial(work, key, CACHE_ROOTS)
                return 'daily refusal'
            if code == 65 and any(receipt.exists(work / f'{role}{suffix}') for suffix in ('.hold', '.candidate.png')):
                return terminal(key, work, 'source hold', role=role, returncode=code)
            if code:
                raise ValueError(f'{key}/{role}: unresolved first draw, exit {code}')
            receipt.completed(work, role, inputs)
        if stop_requested():
            return terminal(key, work, 'deferred')
        if time() >= weekly_reset:
            raise ValueError('The captured weekly subscription window ended')
        claim(work / 'sprite-review-request.json', {'model': 'gpt-6-luna', 'effort': 'medium',
              'at': trial.timestamp(), 'sources_sha256': hashes(work, ('splash.png', 'sheet.png'))})
        code, output = producer.run_phase(work, 'sprite-review',
                                          [producer.PYTHON, FROZEN_TOOLS / 'sprite_review.py', work])
        if code == os.EX_DATAERR and not producer.PROVIDER_LIMIT.search(output):
            return terminal(key, work, 'sprite hold', returncode=code)
        if code:
            raise ValueError(f'{key}: combined sprite review needs reconciliation, exit {code}')
        trial.verified_delivery(key, work)
        return terminal(key, work, 'verified')
    except FAILURES as error:
        producer.STOP.set()
        claim(work / 'blocked.json', {'at': trial.timestamp(), 'error': str(error)})
        return 'blocked'


def check_publication(directory, keys, remote, code_sha256, final=False):
    """Revalidate exact deliveries before passing them to the media-first installer."""
    staged = read(directory / 'publication-registry.json', {})
    current = read(directory / 'publication.json', {})
    approved = old_checkpoint.candidates(set(keys), staged)
    for key in list(approved.keys() - staged.keys()):
        if not available(key, remote):
            work = directory / key
            if not (work / 'superseded.json').is_file():
                claim(work / 'superseded.json', {'at': trial.timestamp(), 'reason': 'existing art has priority'})
            approved.pop(key)
    waiting = approved.keys() - set(current.get('verified', []))
    if waiting and (final or not current or len(waiting) >= BATCH
                    or time() >= receipt.epoch(current['at']) + PERIOD):
        if hashes(REPO, code_sha256) != code_sha256:
            raise ValueError('The live installer or checkpoint code changed before publication')
        for attempt in range(3 if final else 1):
            try:
                return publish.publish(approved)
            except checkpoint.MediaPublicationPending:
                if not final:
                    return current
                if attempt == 2:
                    raise
                sleep(10)
    return current


def drive(directory, window, original, remote, weekly_reset, code_sha256):
    keys = iter(window['keys'])
    operator = (RUNTIME / art.OPERATOR).read_text()
    outcomes = {}

    def worker(key):
        return look(key, directory, window, original, remote, operator, weekly_reset)

    def record(key, outcome):
        if outcome != 'unstarted':
            outcomes[key] = outcome
            print(key, outcome, flush=True)
        if outcome == 'verified':
            check_publication(directory, window['keys'], remote, code_sha256)

    # Only the first ordinary image-bearing look runs until daily availability is proven.
    # A skipped or already-complete carry does not prove the image backend is available.
    for key in keys:
        if stop_requested():
            break
        record(key, worker(key))
        carried = window['carry'].get(key, {}).get('proof', {}).get('completed_roles', {})
        if any(role not in carried and (directory / key / f'{role}-request.json').is_file() for role in ROLES):
            break
    if not stop_requested():
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = {pool.submit(worker, key): key for key in keys}
            deadline = monotonic() + CHECKPOINT_POLL
            try:
                while futures:
                    done, _ = wait(futures, timeout=max(0, deadline - monotonic()), return_when=FIRST_COMPLETED)
                    for finished in done:
                        record(futures.pop(finished), finished.result())
                    if monotonic() >= deadline:
                        check_publication(directory, window['keys'], remote, code_sha256)
                        deadline = monotonic() + CHECKPOINT_POLL
            except BaseException:
                producer.STOP.set()
                raise
    return outcomes


def pending_for_next(window, outcomes):
    remaining = [key for key in window['keys'] if outcomes.get(key) in (None, 'deferred', 'daily refusal')]
    carried = {}
    refusal_keys = []
    for key in remaining:
        if key in outcomes:
            proof = receipt.partial(folder(window['number']) / key, key, CACHE_ROOTS)
            carried[key] = {'window': window['number'], 'proof': proof}
            if proof['refusal'] is not None:
                refusal_keys.append(key)
        elif key in window['carry']:
            carried[key] = window['carry'][key]
    # Lead with one proven refused role. The other in-flight refusals wait behind it.
    return refusal_keys + [key for key in remaining if key not in refusal_keys], carried, [
        carried[key]['proof']['refusal'] for key in refusal_keys]


account_window = quota.account_window


def file_counts(directory, window):
    counts = Counter()
    for key in window['keys']:
        work = directory / key
        if not work.is_dir():
            continue
        counts['claims'] += int((work / 'claimed.json').is_file())
        counts['combined_luna_receipts'] += int((work / 'sprite-read.json').is_file())
        preserved = window['carry'].get(key, {}).get('proof', {}).get('completed_roles', {})
        for role in ROLES:
            if role in preserved:
                counts['preserved_native_roles'] += int((work / f'{role}.png').is_file())
                continue
            counts['new_role_requests'] += int((work / f'{role}-request.json').is_file())
            counts['new_native_roles'] += int((work / f'{role}.png').is_file())
            counts['new_candidate_holds'] += int((work / f'{role}.candidate.png').is_file())
    return dict(counts)


def run(plan_sha, number, window_sha):
    plan, original = check_capture(plan_sha)
    window = check_window(plan, number, window_sha)
    directory = folder(number)
    invocation = os.environ['INVOCATION_ID']
    claim(directory / 'started.json', {'at': trial.timestamp(), 'invocation': invocation,
                                      'plan_sha256': plan_sha, 'window_sha256': window_sha})
    producer.RUN = trial.RUN = art.RUN = directory
    producer.ENV['PYTHONDONTWRITEBYTECODE'] = '1'
    signal.signal(signal.SIGINT, producer.request_stop)
    signal.signal(signal.SIGTERM, producer.request_stop)
    next_step = None
    problem = None
    outcomes = {}
    pending = list(window['keys'])
    publication = {}
    state = 'blocked'
    before = read_snapshot()
    claim(directory / 'quota-before.json', before)
    began = monotonic()
    try:
        weekly_reset = plan['weekly_resets_at']
        account_window(before, weekly_reset)
        remote = checkpoint.remote_registry(checkpoint.remote_tip())
        try:
            outcomes = drive(directory, window, original, remote, weekly_reset, plan['code_sha256'])
        finally:
            publication = check_publication(directory, window['keys'], remote, plan['code_sha256'], final=True)
        if producer.STOP_REQUESTED.is_set() or (RUN / 'stop').exists():
            raise ValueError('The operator stopped the continuation')
        if 'blocked' in outcomes.values():
            raise ValueError('An unresolved draw, review or source hold blocked the window')
        pending, carry, refusals = pending_for_next(window, outcomes)
        if pending:
            next_step = next_window(window, pending, carry, refusals, weekly_reset)
            state = 'daily quota wait'
        else:
            state = 'queue complete'
    except DailyWindowBound as error:
        state, problem = 'daily continuation bound reached', str(error)
    except quota.QuotaError as error:
        state, problem = error.state, str(error)
    except FAILURES as error:
        problem = str(error)
    if not outcomes:
        for key in window['keys']:
            work = directory / key
            result = read(work / 'result.json', {})
            if (work / 'blocked.json').is_file() or (work.is_dir() and not result):
                outcomes[key] = 'blocked'
            elif result:
                stage = result['stage']
                outcomes[key] = 'daily refusal' if stage in ROLES else stage
    after = read_snapshot()
    claim(directory / 'quota-after.json', after)
    if next_step is not None:
        try:
            account_window(after, plan['weekly_resets_at'])
            check_capture(plan_sha)
        except quota.QuotaError as error:
            next_step, state, problem = None, error.state, str(error)
        except FAILURES as error:
            next_step, state, problem = None, 'blocked', str(error)
    counts = Counter(outcomes.values())
    counts['unstarted'] = len(window['keys']) - len(outcomes)
    summary = {'at': trial.timestamp(), 'invocation': invocation, 'elapsed_seconds': round(monotonic() - began, 1),
               'plan_sha256': plan_sha, 'window_sha256': window_sha, 'state': state, 'error': problem,
               'counts': dict(counts), 'files': file_counts(directory, window), 'pending': pending,
               'outcomes': outcomes, 'publication': publication, 'quota_before': before,
               'quota_after': after, 'next': next_step}
    claim(directory / 'finished.json', summary)
    print(json.dumps({k: v for k, v in summary.items() if k not in ('outcomes', 'next', 'publication', 'pending')}), flush=True)
    if next_step is not None:
        try:
            arm(next_step, plan_sha)
        except FAILURES as error:
            claim(directory / 'schedule-error.json', {'at': trial.timestamp(), 'error': str(error)})
            raise
    return 0 if state in ('queue complete', 'daily quota wait', 'daily continuation bound reached') else 75


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'arm', 'run', 'status', 'quota'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('number', nargs='?', type=int)
    parser.add_argument('window_sha', nargs='?')
    args = parser.parse_args()
    try:
        if args.action == 'quota':
            observed = read_snapshot()
            print(json.dumps(observed, indent=2))
            return 0 if 'error' not in observed else 75
        if args.action == 'status':
            plan = read(V1_CAPTURE)
            windows = {f'window-{n}': {name: read(folder(n) / f'{name}.json', {})
                                      for name in ('armed', 'started', 'finished', 'schedule-error')}
                       for n in range(1, MAX_WINDOWS + 1) if folder(n).is_dir()}
            for state in windows.values():
                if state['finished']:
                    state['finished'].pop('outcomes')
                    state['finished']['pending'] = len(state['finished']['pending'])
                    following = state['finished'].get('next')
                    if following:
                        state['finished']['next'] = {k: v for k, v in following.items() if k not in ('keys', 'carry')}
                        state['finished']['next']['pending'] = len(following['keys'])
            for name, state in windows.items():
                if state['started'] and not state['finished']:
                    directory = RUN / name
                    state['live'] = {'files': file_counts(directory, read(directory / 'window.json')),
                                     'publication': read(directory / 'publication.json', {})}
            prior = read(V1 / 'window-1/finished.json', {})
            if prior:
                prior = {key: prior[key] for key in ('at', 'invocation', 'state', 'error', 'counts', 'files')}
            print(json.dumps({'pending_at_capture': len(plan['pending']), 'previous_startup': prior,
                              'windows': windows}, indent=2))
            return 0
        with (trial.PRODUCTION / 'cohort.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if not (trial.PRODUCTION / 'pause').is_file() or old_checkpoint.unit_state(old_checkpoint.UNIT).get(
                    'ActiveState') not in ('inactive', 'failed'):
                raise ValueError('The original broad queue and overnight service must stay stopped')
            if old_checkpoint.unit_state('airaider-e0499-merc-w1.service').get('ActiveState') not in ('inactive', 'failed'):
                raise ValueError('The first continuation startup service is still active')
            if args.action == 'prepare':
                plan = prepare_rearm()
                claim(CAPTURE, plan)
                original = read(V1_CAPTURE)
                print(json.dumps({'plan_sha256': digest(CAPTURE), 'pending': len(original['pending']),
                                  'roles': original['maximum_unique_image_roles'], 'first': plan['first_earliest_epoch'],
                                  'preflight_quota': plan['preflight_quota']}))
                return 0
            if args.action == 'arm':
                plan, _ = check_capture(args.plan_sha)
                arm(initial_window(plan), args.plan_sha)
                return 0
            return run(args.plan_sha, args.number, args.window_sha)
    except FAILURES as error:
        parser.exit(75, f'{error}\n')


if __name__ == '__main__':
    raise SystemExit(main())
