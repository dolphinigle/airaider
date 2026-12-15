"""Process one expressly approved recovery look in a separate work directory."""

import argparse
import fcntl
import json
from review_evidence import completed_read
from importlib import import_module
import math
import os
from pathlib import Path
import re
import shutil
import sys
from tempfile import TemporaryDirectory
from threading import Event, Lock
from time import time

HERE = Path(__file__).resolve().parent
E0508 = next(HERE.parent.glob('E-0508-*'))
sys.path.insert(0, str(E0508))
core = import_module('thrall-production')
rollout = import_module('thrall-rollout')
base, run, pilot = core.base, core.run, core.pilot
receipt, trial, producer = core.receipt, core.trial, core.producer
read, digest, once = core.read, core.digest, core.once
PROFILE = core.PROFILE
KEY = re.compile(r'(merc|thrall)/[a-z0-9-]+/[a-z0-9-]+')
HELD = {'native hold', 'sprite hold', 'source hold', 'provider hold', 'source quota hold',
        'ambiguous source hold', 'ambiguous review hold', 'retained key hold'}
REVIEW_MARKERS = ('sprite-review-request.json', 'sprite-read-inflight.json', 'sprite-read.json',
                  'review.json', 'sprite-review.log')
REPLAY_FILE = re.compile(r'(?:u-[a-z0-9-]+(?:\.source-alpha254)?\.webp|sprite-[a-z0-9-]+\.(?:jpg|png|json|txt)|'
                         r'idle-ruler\.jpg|standing-ruler\.jpg|game-strip\.jpg|u\.fx\.json|report\.json|'
                         r'review\.json|splash-alpha-254\.json|thrall-code-evidence\.json|native-edge-policy\.json)')
ENV_KEYS = ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID')
ACCESS_LOCK = Lock()
SOURCE_PAUSED = Event()
RUNTIME = None
STOPPED = None


def configure(runtime, should_pause):
    global RUNTIME, STOPPED
    RUNTIME = Path(runtime).resolve(strict=True)
    STOPPED = should_pause
    if any(os.environ.get(key) for key in ENV_KEYS):
        raise ValueError('Recovery workers require the subscription-only service environment')
    if not (RUNTIME / pilot.OPERATOR).is_file():
        raise ValueError('Recovery runtime lacks the frozen subscription image worker')
    pilot.RUNTIME = RUNTIME
    core.RUNTIME = RUNTIME
    producer.RUN = RUNTIME.parent
    run.classify = classify
    SOURCE_PAUSED.clear()


def pause(weekly):
    return STOPPED() or SOURCE_PAUSED.is_set() or weekly is None or time() >= weekly


def clear_source_pause():
    """Called by the supervisor after proving the official wait has ended."""
    SOURCE_PAUSED.clear()


def source_access_wait():
    """Read the exact local startup/authentication fence, if present."""
    path = RUNTIME.parent / 'source-access-wait.json'
    with ACCESS_LOCK:
        status = read(path, {})
        if status and status['signature'] != core.durable.access_signature():
            path.unlink()
            SOURCE_PAUSED.clear()
            return {}
        return status


def terminal(work, stage, **fields):
    path = work / 'result.json'
    if not receipt.exists(path):
        binding = read(work / 'recovery.json')
        once(path, {'look': binding['key'], 'stage': stage, 'original_result_sha256': binding['sha256'],
                    **fields})
    return read(path)


def classify(key, work, role, inputs):
    request, outcome = receipt.outcome(work, role, inputs)
    code = outcome['returncode']
    if code == 0:
        receipt.completed(work, role, inputs)
        return None
    names = outcome['sha256']
    log = (work / f'{role}-worker.log').read_text(errors='replace') if f'{role}-worker.log' in names else ''
    report = (work / f'{role}-worker.txt').read_text(errors='replace') if f'{role}-worker.txt' in names else ''
    if evidence := core.durable.prove_moderation(work, role, request, outcome, log, report):
        terminal(work, 'provider hold', role=role, evidence=evidence)
        return 'provider hold'
    if reset := rollout.quota_refusal(work, role, inputs):
        SOURCE_PAUSED.set()
        terminal(work, 'source quota hold', role=role, resets_at=reset,
                 outcome_sha256=digest(work / f'{role}-outcome.json'))
        return 'source quota hold'
    if code == 65 and f'{role}.candidate.png' in names:
        terminal(work, 'source hold', role=role, returncode=code)
        return 'source hold'
    terminal(work, 'ambiguous source hold', role=role, returncode=code)
    return 'ambiguous source hold'


def quota_reset(work):
    result = read(work / 'result.json')
    role = result['role']
    if result['stage'] != 'source quota hold' or role not in receipt.ROLES:
        raise ValueError('Expected a recovery result with a proved daily refusal')
    inputs = receipt.prepared(work, result['look'])
    reset = rollout.quota_refusal(work, role, inputs)
    if (reset is None or reset != result['resets_at']
            or digest(work / f'{role}-outcome.json') != result['outcome_sha256']):
        raise ValueError('The recovery daily reset no longer matches its provider receipt')
    return reset


def draw_once(key, work, role, inputs):
    operator = (RUNTIME / pilot.OPERATOR).read_text()
    stage = run.draw_once(key, work, role, operator, inputs)
    if stage == 'ambiguous source hold':
        outcome = work / f'{role}-outcome.json'
        failure = core.durable.launch_failure(work, role, read(outcome))
        if failure:
            SOURCE_PAUSED.set()
            fence = RUNTIME.parent / 'source-access-wait.json'
            with ACCESS_LOCK:
                previous = read(fence, {})
                if not previous or failure == 'authentication':
                    producer.marker(fence, {'cause': failure, 'look': key, 'role': role,
                        'at': trial.timestamp(), 'outcome_sha256': digest(outcome),
                        'signature': core.durable.access_signature()})
    return stage


def historical_role(source, role, inputs):
    request = source / f'{role}-request.json'
    outcome = source / f'{role}-outcome.json'
    names = receipt.saved(source, role)
    if receipt.exists(source / f'{role}.hold'):
        return 'moderation'
    if not receipt.exists(request) and not receipt.exists(outcome):
        return 'ambiguous' if names else 'missing'
    if not request.is_file() or not outcome.is_file():
        return 'ambiguous'
    if role == 'sheet' and not (source / 'splash.png').is_file():
        return 'ambiguous'
    _, result = receipt.outcome(source, role, inputs)
    if result['returncode'] == 0:
        receipt.completed(source, role, inputs)
        return 'admitted'
    evidence = result['sha256']
    if f'{role}-worker.log' in evidence and 'moderation_blocked' in (source / f'{role}-worker.log').read_text(errors='replace'):
        return 'moderation'
    if result['returncode'] == 65 and f'{role}.candidate.png' in evidence:
        return 'failed'
    if reset := rollout.quota_refusal(source, role, inputs):
        return 'pending quota' if time() < reset + 60 else 'failed'
    return 'ambiguous'


def admit_job(job, work):
    key = job['key']
    source = Path(job['source'])
    if (RUNTIME is None or not KEY.fullmatch(key) or not source.is_absolute()
            or source != source.resolve(strict=True) or not source.is_dir()
            or not work.is_absolute() or work != RUNTIME.parent / 'work' / key
            or work.resolve() != work or work.is_relative_to(source) or source.is_relative_to(work)
            or source.parts[-2:] != tuple(key.split('/')[1:])):
        raise ValueError('Recovery source or destination is outside the claimed look')
    result_path = source / 'result.json'
    previous = read(result_path)
    old_stage = previous.get('stage')
    ret_key = job['stage'] == 'retained key hold' and old_stage == 'verified'
    if (digest(result_path) != job['sha256'] or previous.get('look') != key
            or job['stage'] not in HELD or (old_stage != job['stage'] and not ret_key)):
        raise ValueError(f'{key}: original hold receipt differs from the authorized card')
    inputs = receipt.prepared(source, key)
    kind, look_id = key.split('/', 1)
    if read(source / 'concept.json')['id'] != look_id:
        raise ValueError(f'{key}: original authored look differs from the recovery card')
    binding = {'key': key, 'source': str(source), 'stage': job['stage'], 'sha256': job['sha256'],
               'prepared_sha256': inputs, 'original_native': {}}
    roles = {}
    for role in receipt.ROLES:
        try:
            roles[role] = historical_role(source, role, inputs)
        except (KeyError, ValueError, TypeError):
            roles[role] = 'ambiguous'
    for role, stage in roles.items():
        if stage == 'admitted':
            binding['original_native'][role] = receipt.completed(source, role, inputs)
    binding['original_roles'] = roles
    return source, kind, binding


def copy_bound(source, work, names):
    expected = receipt.hashes(source, names)
    for filename in expected:
        shutil.copyfile(source / filename, work / filename)
    if receipt.hashes(work, expected) != expected:
        raise ValueError('Exact recovery evidence changed during copying')


def copy_native(source, work, role, inputs):
    names = (*receipt.saved(source, role), f'{role}-request.json', f'{role}-outcome.json')
    copy_bound(source, work, names)
    if receipt.completed(work, role, inputs) != receipt.completed(source, role, inputs):
        raise ValueError('Admitted role changed while binding it into recovery')


def local_command(work, kind, action):
    return producer.run_phase(work, f'recovery-{action}',
                              [sys.executable, Path(__file__).resolve(), action, RUNTIME, kind, work])


def retained_key(work, expected=None):
    return rollout.retained_key(work, RUNTIME / rollout.KEYER, expected)


def can_replay(source, kind, binding, work):
    if (set(binding['original_native']) != set(receipt.ROLES)
            or not (source / 'sprite-read.json').is_file()
            or receipt.exists(source / 'sprite-read-inflight.json')):
        return False
    names = [p.name for p in source.iterdir() if REPLAY_FILE.fullmatch(p.name)]
    copy_bound(source, work, names)
    inputs = binding['prepared_sha256']
    for role in receipt.ROLES:
        copy_native(source, work, role, inputs)
    if retained_key(work):
        return False
    code, _ = local_command(work, kind, 'verify')
    if code == 0:
        return True
    if code != 65:
        raise ValueError(f'Offline validation exited with {code}')
    code, _ = local_command(work, kind, 'replay')
    if code not in (0, 65):
        raise ValueError(f'Offline exact-receipt replay exited with {code}')
    return code == 0 and local_command(work, kind, 'verify')[0] == 0


def choose_roles(source, binding, previous):
    stage = binding['stage']
    roles = binding['original_roles']
    if 'moderation' in roles.values() or stage == 'provider hold':
        return (), 'provider hold'
    if 'ambiguous' in roles.values() or stage.startswith('ambiguous'):
        return (), stage if stage.startswith('ambiguous') else 'ambiguous source hold'
    if 'pending quota' in roles.values():
        return (), 'waiting'
    if stage == 'retained key hold':
        if not retained_key(source):
            raise ValueError('Approved retained-key recovery no longer reproduces the original defect')
        return ('sheet',), None
    if stage in ('source hold', 'source quota hold'):
        if roles['splash'] in ('failed', 'missing'):
            return ('splash', 'sheet'), None
        if roles['sheet'] in ('failed', 'missing'):
            return ('sheet',), None
        return (), 'recovery evidence hold'
    if roles['splash'] != 'admitted' or roles['sheet'] != 'admitted':
        return (), 'recovery evidence hold'
    if stage == 'native hold':
        if any(receipt.exists(source / name) for name in REVIEW_MARKERS):
            return (), 'ambiguous review hold'
        # A valid native splash remains the reference. A split/crop failure
        # needs a new splash before the replacement sheet can use it.
        note = previous.get('reason') or previous.get('output', '')
        log = source / 'sprite-code.log'
        if log.is_file() and not log.is_symlink():
            note += '\n' + log.read_text(errors='replace')[-2000:]
        if re.search(r'\b(?:splash crop alpha range|splash(?:\.png)? needs|cannot split splash|splash crop needs|'
                     r'painted splash|native left splash panel|native faces column|cyan splash divider|'
                     r'cannot separate the splash divider|derived export does not match the exact left crop '
                     r'of the native splash)\b', note, re.I):
            return ('splash', 'sheet'), None
        return ('sheet',), None
    if stage == 'sprite hold':
        try:
            review = read(source / 'review.json', {})
        except ValueError:
            return (), 'review evidence hold'
        if not review:
            # A complete answer may fail parsing or anchor validation before
            # review.json exists. Never send that sheet back to vision.
            if not completed_read(source, binding):
                return (), 'review evidence hold'
            try:
                answer = json.loads(read(source / 'sprite-read.json')['answer'])
            except ValueError:
                answer = None
            visual = answer.get('visual') if isinstance(answer, dict) else None
            if isinstance(visual, dict) and visual.get('sfw'):
                return (), 'provider hold'
            return ('sheet',), None
        if not (source / 'sprite-read.json').is_file():
            return (), 'review evidence hold'
        if review.get('visual_findings', {}).get('sfw'):
            return (), 'provider hold'
        if review.get('ok') is False and review.get('read_sha256') == digest(source / 'sprite-read.json'):
            return ('sheet',), None
    return (), 'recovery evidence hold'


def prepare_full_splash(directory, key):
    """Freeze a new full-scene job only when the splash itself needs replacement."""
    kind, bare = key.split('/', 1)
    option = '--inset-thrall-gear' if kind == 'thrall' else '--inset-layout'
    pilot.command(RUNTIME / 'v5/node_modules/.bin/tsx', (RUNTIME / pilot.tool_path(kind) / 'prepare.ts').resolve(strict=True),
                  bare, directory, option, capture_output=True)
    inputs = receipt.hashes(directory, receipt.PREPARED)
    marker = directory / 'prepared.json'
    manifest = read(marker, {})
    if (read(directory / 'spec.json').get('_offlineSplashDelivery') != 'opaque-panel-v1'
            or read(directory / 'concept.json')['id'] != bare
            or kind == 'thrall' and (manifest.get('id') != bare or manifest.get('sha256') != inputs)):
        raise ValueError(f'{key}: full-scene preparation is incomplete')
    producer.marker(marker, {**manifest, 'look': key, 'prepared_sha256': inputs})
    return receipt.prepared(directory, key)


def initialize(source, work, kind, binding, weekly):
    work.parent.mkdir(parents=True, exist_ok=True)
    previous = read(source / 'result.json')
    with TemporaryDirectory(prefix='.recovery-', dir=work.parent) as scratch:
        scratch = Path(scratch)
        cached = scratch / 'cached' / work.name
        cached.mkdir(parents=True)
        baseline = (*receipt.PREPARED, 'prepared.json')
        copy_bound(source, cached, baseline)
        if can_replay(source, kind, binding, cached):
            once(cached / 'recovery.json', {**binding, 'mode': 'exact cached receipt', 'draw_roles': []})
            cached.rename(work)
            return terminal(work, 'verified', mode='exact cached receipt')
        selected, hold = choose_roles(source, binding, previous)
        if hold == 'waiting' or selected and pause(weekly):
            return {'stage': 'waiting'}
        fresh = scratch / 'fresh' / work.name
        fresh.mkdir(parents=True)
        if 'splash' in selected:
            inputs = prepare_full_splash(fresh, binding['key'])
        else:
            copy_bound(source, fresh, baseline)
            inputs = binding['prepared_sha256']
            if selected:
                copy_native(source, fresh, 'splash', inputs)
        once(fresh / 'recovery.json', {**binding, 'mode': 'replacement', 'draw_inputs': inputs,
                                      'draw_roles': list(selected), 'terminal_stage': hold})
        fresh.rename(work)
        if hold:
            return terminal(work, hold, reason='No safe replacement or exactly verifiable cached delivery')
    return None


def source_step(work, key, role, inputs, weekly):
    if (work / f'{role}-outcome.json').is_file():
        try:
            return classify(key, work, role, inputs)
        except (ValueError, KeyError, TypeError) as error:
            terminal(work, 'ambiguous source hold', role=role, reason=str(error))
            return 'ambiguous source hold'
    if receipt.exists(work / f'{role}-request.json') or receipt.saved(work, role):
        terminal(work, 'ambiguous source hold', role=role)
        return 'ambiguous source hold'
    if pause(weekly):
        return 'waiting'
    return draw_once(key, work, role, inputs)


def prepare_for_review(kind, work):
    if kind == 'thrall':
        command = [RUNTIME / 'v6/tools/thrall-looks/thrall_review.py', 'prepare', work]
    else:
        command = [Path(__file__).resolve(), 'prepare', RUNTIME, kind, work]
    if kind == 'thrall':
        command.extend(('--review-profile', PROFILE))
    return producer.run_phase(work, 'sprite-code', [sys.executable, *command])


def review(kind, key, work, binding, weekly):
    request = work / 'sprite-review-request.json'
    inputs = binding['prepared_sha256']
    new_sheet = receipt.completed(work, 'sheet', inputs)
    if new_sheet == binding['original_native'].get('sheet'):
        return terminal(work, 'review evidence hold', reason='Replacement sheet is byte-identical to original')
    if any(receipt.exists(work / name) for name in REVIEW_MARKERS):
        try:
            saved = read(request)
            if (saved['model'], saved['effort'], saved['review_profile'], saved['code_evidence_sha256']) != (
                    'gpt-6-luna', 'medium', PROFILE, digest(work / 'sprite-prepared.json')):
                raise ValueError('Vision request and prepared evidence disagree')
        except (OSError, KeyError, TypeError, ValueError) as error:
            return terminal(work, 'ambiguous review hold', reason=str(error))
        code, message = local_command(work, kind, 'verify')
        if code == 0:
            return terminal(work, 'verified', mode='replacement')
        if code != 65:
            raise ValueError(f'Offline final validation exited with {code}')
        stage = 'sprite hold' if (work / 'sprite-read.json').is_file() else 'ambiguous review hold'
        return terminal(work, stage, reason=message[-400:].strip())
    if not receipt.exists(work / 'native-edge-policy.json'):
        base.bind_native_edge_policy(work, inputs)
    code, evidence = prepare_for_review(kind, work)
    if code == 65:
        return terminal(work, 'native hold', reason=evidence[-400:].strip())
    if code:
        raise ValueError(f'{key}: recovery code gate exited with {code}')
    prepared = core.check_review_gate(work)
    if findings := retained_key(work, prepared['sha256']):
        return terminal(work, 'native hold', reason='Visible retained magenta key in sprite WebP',
                        gate=rollout.KEY_POLICY, findings=findings)
    if pause(weekly):
        return {'stage': 'waiting'}
    once(request, {'at': trial.timestamp(), 'model': 'gpt-6-luna', 'effort': 'medium', 'review_profile': PROFILE,
                   'code_evidence_sha256': digest(work / 'sprite-prepared.json')})
    if kind == 'thrall':
        command = [RUNTIME / 'v6/tools/thrall-looks/thrall_review.py', 'read', work]
    else:
        command = [RUNTIME / 'v6/tools/merc-looks/sprite_review.py', work]
    code, output = producer.run_phase(work, 'sprite-review', [sys.executable, *command, '--review-profile', PROFILE])
    if code:
        stage = 'sprite hold' if (work / 'sprite-read.json').is_file() else 'ambiguous review hold'
        return terminal(work, stage, reason=output[-400:].strip())
    verify_code, message = local_command(work, kind, 'verify')
    if verify_code and verify_code != 65:
        raise ValueError(f'Offline final validation exited with {verify_code}')
    if verify_code:
        return terminal(work, 'sprite hold', reason=message[-400:].strip())
    return terminal(work, 'verified', mode='replacement')


def process(job, work, slot, weekly):
    """Return a terminal result, or an unrecorded waiting state at a protected boundary."""
    if slot not in core.SLOTS or weekly is not None and (not type(weekly) in (int, float) or not math.isfinite(weekly)):
        raise ValueError('Recovery needs a known slot and official weekly reset epoch')
    work = Path(work)
    source, kind, binding = admit_job(job, work)
    key = binding['key']
    with (pilot.SLOTS / f'slot-{slot}.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if not work.exists():
            if result := initialize(source, work, kind, binding, weekly):
                return result
        admitted = read(work / 'recovery.json')
        inputs = receipt.prepared(work, key)
        new_splash = 'splash' in admitted['draw_roles']
        if (any(admitted.get(k) != v for k, v in binding.items())
                or inputs != (admitted.get('draw_inputs') if new_splash else binding['prepared_sha256'])
                or new_splash and read(work / 'spec.json').get('_offlineSplashDelivery') != 'opaque-panel-v1'):
            raise ValueError(f'{key}: recovery work differs from the original receipt binding')
        if receipt.exists(work / 'result.json'):
            result = read(work / 'result.json')
            if result.get('look') != key or result.get('original_result_sha256') != binding['sha256']:
                raise ValueError(f'{key}: recovery result does not match the original hold')
            return result
        if admitted['mode'] == 'exact cached receipt':
            code, reason = local_command(work, kind, 'verify')
            if code == 0:
                return terminal(work, 'verified', mode='exact cached receipt')
            raise ValueError(f'{key}: cached delivery no longer verifies: {reason[-300:]}')
        draw_roles = admitted['draw_roles']
        if not draw_roles and (hold := admitted.get('terminal_stage')):
            return terminal(work, hold, reason='No safe replacement or exactly verifiable cached delivery')
        selected, _ = choose_roles(source, binding, read(source / 'result.json'))
        if draw_roles not in (['sheet'], ['splash', 'sheet']) or tuple(draw_roles) != selected:
            raise ValueError(f'{key}: no bound replacement roles')
        if 'splash' not in draw_roles and receipt.completed(work, 'splash', inputs) != binding['original_native']['splash']:
            raise ValueError(f'{key}: retained splash differs from its admitted original')
        if source_access_wait():
            return {'stage': 'waiting'}
        for role in draw_roles:
            if stage := source_step(work, key, role, inputs, weekly):
                return {'stage': stage} if stage == 'waiting' else read(work / 'result.json')
            if role == 'splash' and receipt.completed(work, role, inputs) == binding['original_native'].get(role):
                return terminal(work, 'source hold', role=role, reason='Replacement splash is byte-identical to original')
        return review(kind, key, work, {**binding, 'prepared_sha256': inputs}, weekly)


def offline(action, runtime, kind, work):
    sys.path.insert(0, str(runtime / pilot.tool_path('merc')))
    sprite = import_module('sprite_review')
    kind_tools = runtime / pilot.tool_path('thrall')
    if kind == 'thrall':
        sys.path.insert(0, str(kind_tools))
        thrall = import_module('thrall_review')

    def reject_call(*_args, **_kwargs):
        raise ValueError('No provider access during offline recovery')

    sprite.read_luna = reject_call
    try:
        if action == 'verify':
            if kind == 'thrall':
                thrall.verified(work)
            else:
                install = import_module('install')
                install.verified_delivery(read(work / 'concept.json')['id'], work)
            return 0
        if action == 'replay':
            if not (work / 'sprite-read.json').is_file():
                raise ValueError('Exact offline replay requires the saved receipt')
            if kind == 'thrall':
                evidence = thrall.check_code_evidence(work)
                result = thrall.with_thrall_policy(thrall.prepare_binding(work), lambda: sprite.run(work))
                if thrall.current_code_evidence(work) != evidence:
                    raise ValueError('Exact replay changed the saved code evidence')
                return result
            return sprite.run(work)
        return import_module('obvious-merc').code_check(runtime, work)
    except (ValueError, OSError, KeyError, sprite.ReviewHold) as error:
        print(str(error), file=sys.stderr)
        return 65


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('verify', 'replay', 'prepare'))
    parser.add_argument('runtime', type=Path)
    parser.add_argument('kind', choices=('merc', 'thrall'))
    parser.add_argument('work', type=Path)
    args = parser.parse_args()
    return offline(args.action, args.runtime, args.kind, args.work)


if __name__ == '__main__':
    raise SystemExit(main())
