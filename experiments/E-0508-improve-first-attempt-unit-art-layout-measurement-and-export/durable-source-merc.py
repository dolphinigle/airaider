"""Route completed source attempts from their receipts before resuming the merc queue."""

import argparse
from contextlib import redirect_stdout
from importlib import import_module
from io import StringIO
import json
import os
from pathlib import Path
import re
import shutil
import sys
from threading import Lock

prior = import_module('intimidation-merc')
fresh, progress, policy, run, pilot, trial = prior.fresh, prior.progress, prior.policy, prior.run, prior.pilot, prior.trial
read, digest, hashes, once = prior.read, prior.digest, prior.hashes, prior.once
receipt, queue = run.receipt, run.queue
SCRIPT = Path(__file__).resolve()
PREVIOUS, PREVIOUS_UNIT = prior.RUN, prior.UNIT + '.service'
PREVIOUS_SHA = '7e2917feb4fc79becb172ce96902e5156c234aa6e9142a98db228064b032f2ae'
RUN = PREVIOUS.with_name('fresh-production-v10')
CAPTURE = RUN / 'capture.json'
UNIT = 'airaider-e0508-merc-continuation-v10'
SCHEDULE = policy.process
DRAW = run.draw_once
WEEKLY = run.wait_for_weekly
EXPLICIT_WAIT = progress.explicit_wait
ACCESS_LOCK = Lock()
AUTH_ERROR = re.compile(r'^(\S+) ERROR codex_core::tools::router: error=image generation failed: http 401\b', re.M)


def image_free_session(log, report):
    sessions = receipt.SESSION.findall(log)
    if len(sessions) != 1 or receipt.GENERATED.search(log) or receipt.GENERATED.search(report):
        return None
    session = sessions[0]
    for root in queue.CACHE_ROOTS:
        cache = root / session
        if receipt.exists(cache) and (cache.is_symlink() or not cache.is_dir() or any(cache.iterdir())):
            return None
    return session


def prove_moderation(work, role, request, outcome, log, report):
    names = set(outcome['sha256'])
    required = {f'{role}.attempt', f'{role}-worker.txt', f'{role}-worker.log'}
    if outcome['returncode'] not in (65, 76) or names not in (required, required | {f'{role}.hold'}):
        return None
    rows = run.refusal.ROUTER.findall(log)
    session = image_free_session(log, report)
    if len(rows) != 1 or not session or log.count('ERROR codex_core::tools::router: error=image generation failed:') != 1:
        return None
    stamp, payload = rows[0]
    try:
        error = json.loads(json.loads(payload))['error']
        accepted = (error['type'] == 'image_generation_user_error' and error['code'] == 'moderation_blocked'
                    and error['moderation_details']['moderation_stage'] in ('input', 'output')
                    and receipt.epoch(request['at']) <= receipt.epoch(stamp) <= receipt.epoch(outcome['at']))
    except (ValueError, KeyError, TypeError):
        return None
    if not accepted:
        return None
    return {'role': role, 'session': session, 'observed_at': stamp, 'provider_error': error,
            'role_evidence_sha256': hashes(work, [*sorted(names), f'{role}-request.json', f'{role}-outcome.json'])}


def proven_daily_wait(work, role, request, outcome, log, report):
    limit = f'{role}.limit'
    if (outcome['returncode'] != 75 or set(outcome['sha256']) != {limit, f'{role}-worker.txt', f'{role}-worker.log'}
            or not image_free_session(log, report)):
        return False
    requested, finished = (receipt.epoch(marker['at']) for marker in (request, outcome))
    try:
        attempted = receipt.epoch((work / limit).read_text())
        if not requested - 1 <= attempted <= finished <= requested + 1201:
            return False
        receipt.reset_from_tool(log, max(requested, attempted), finished)
    except (ValueError, KeyError, TypeError):
        return False
    return True


def classify(key, work, role, inputs):
    request, outcome = receipt.outcome(work, role, inputs)
    code = outcome['returncode']
    if code == 0:
        receipt.completed(work, role, inputs)
        return None
    log = (work / f'{role}-worker.log').read_text(errors='replace') if f'{role}-worker.log' in outcome['sha256'] else ''
    report = (work / f'{role}-worker.txt').read_text(errors='replace') if f'{role}-worker.txt' in outcome['sha256'] else ''
    evidence = prove_moderation(work, role, request, outcome, log, report)
    if evidence:
        return queue.terminal(key, work, 'provider hold', evidence=evidence)
    if proven_daily_wait(work, role, request, outcome, log, report):
        queue.terminal(key, work, role, returncode=75, reason=receipt.QUOTA_REASON)
        run.PAUSED.set()
        return 'daily refusal'
    if code == 65 and f'{role}.candidate.png' in outcome['sha256']:
        return queue.terminal(key, work, 'source hold', role=role)
    return queue.terminal(key, work, 'ambiguous source hold', role=role, returncode=code)


def access_signature():
    home = Path(run.producer.ENV.get('CODEX_HOME', Path.home() / '.codex'))
    targets = (home / 'auth.json', *(Path(path) for program in ('codex', 'node', 'python3')
                                    if (path := shutil.which(program))))
    entries = {}
    for path in targets:
        try:
            stat = path.stat()
        except FileNotFoundError:
            entries[str(path)] = None
        else:
            entries[str(path)] = [stat.st_ino, stat.st_size, stat.st_mtime_ns]
    return entries


def launch_failure(work, role, outcome):
    worker = work / f'{role}-worker.log'
    log = worker.read_text(errors='replace') if worker.name in outcome['sha256'] else ''
    started = receipt.epoch(read(work / f'{role}-request.json')['at'])
    finished = receipt.epoch(outcome['at'])
    for stamp in AUTH_ERROR.findall(log):
        try:
            if started <= receipt.epoch(stamp) <= finished:
                return 'authentication'
        except ValueError:
            continue
    return None if receipt.SESSION.search(log) else 'startup'


def draw(key, work, role, operator, inputs):
    marker = RUN / 'launch-wait.json'
    with ACCESS_LOCK:
        waiting = read(marker, {})
        if waiting:
            if not waiting.pop('allow_probe', False):
                run.PAUSED.set()
                return 'waiting'
            run.producer.marker(marker, {**waiting, 'probe_used': True})
    stage = DRAW(key, work, role, operator, inputs)
    outcome_path = work / f'{role}-outcome.json'
    outcome = read(outcome_path)
    failure = launch_failure(work, role, outcome) if stage == 'ambiguous source hold' else None
    with ACCESS_LOCK:
        prior_wait = read(marker, {})
        if failure:
            # A current failed launch prompts an independent access check. A
            # completed role recovered after restart never enters this path.
            run.PAUSED.set()
            cause = 'authentication' if prior_wait.get('cause') == 'authentication' else failure
            run.producer.marker(marker, {'cause': cause, 'at': outcome['at'], 'look': key, 'role': role,
                                'outcome_sha256': digest(outcome_path), 'signature': access_signature(),
                                'probe_used': prior_wait.get('probe_used', False)})
        elif (prior_wait and stage in (None, 'provider hold', 'source hold', 'daily refusal')
              and receipt.epoch(outcome['at']) >= receipt.epoch(prior_wait['at'])):
            marker.unlink()
    return stage


def weekly():
    try:
        meter = WEEKLY()
    except queue.quota.QuotaUnavailable as error:
        run.wait_recheck('subscription access wait', error)
        return None
    if meter is None:
        return None
    marker = RUN / 'launch-wait.json'
    waiting = read(marker, {})
    if not waiting:
        return meter
    if waiting['signature'] != access_signature():
        marker.unlink()
        return meter
    run.wait_recheck('subscription access wait',
                     f"A fresh source launch reported {waiting['cause']} failure at {waiting['at']}")
    if waiting['cause'] == 'startup' and not waiting['probe_used'] and not run.operator_stop():
        run.producer.marker(marker, {**waiting, 'allow_probe': True})
        return meter
    return None


def process(plan, meter):
    missing = [program for program in run.EXECUTABLES if not shutil.which(program)]
    if missing or not (policy.RUNTIME / 'v5/node_modules/.bin/tsx').is_file():
        raise ValueError(f'Live worker dependencies unavailable: {missing or ["tsx"]}')
    return SCHEDULE(plan, meter)


def explicit_wait(state, now):
    return EXPLICIT_WAIT(state, now) or (state.get('state') == 'blocked on prerequisite'
            and state.get('next_retry_epoch', 0) + 60 >= now
            and state.get('error', '').startswith('Live worker dependencies unavailable: '))


def inherited(require_live_publication=True):
    return prior.check_plan(PREVIOUS_SHA, require_live_publication)


def capture():
    previous = inherited()
    pilot.stopped_units()
    if (policy.service_state(PREVIOUS_UNIT).get('ActiveState') != 'active' or (PREVIOUS / 'stop').exists()):
        raise ValueError('The preceding queue is unavailable for handover')
    name = str(SCRIPT.relative_to(pilot.REPO))
    if SCRIPT.read_bytes() != fresh.committed_file('HEAD', name):
        raise ValueError('Commit the source receipt recovery before capture')
    RUN.mkdir(exist_ok=False)
    once(CAPTURE, {**previous, 'code_sha256': {**previous['code_sha256'], name: digest(SCRIPT)},
                   'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': trial.timestamp()})
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'cohort': len(previous['keys']),
                      'review_profile': previous['review_profile'], 'slots': previous['slots']}), flush=True)


def check_plan(expected, require_live_publication=True):
    plan = read(CAPTURE)
    previous = inherited(require_live_publication)
    name = str(SCRIPT.relative_to(pilot.REPO))
    bound = {**previous, 'code_sha256': {**previous['code_sha256'], name: digest(SCRIPT)},
             'previous_capture_sha256': PREVIOUS_SHA, 'captured_at': plan['captured_at']}
    if digest(CAPTURE) != expected or plan != bound:
        raise ValueError('The source receipt recovery capture changed')
    return plan


def configure():
    prior.configure()
    fresh.RUN, fresh.CAPTURE, fresh.UNIT = RUN, CAPTURE, UNIT
    fresh.PREVIOUS, fresh.PREVIOUS_UNIT, fresh.PREVIOUS_SHA = PREVIOUS, PREVIOUS_UNIT, PREVIOUS_SHA
    fresh.previous_plan, fresh.check_plan = inherited, check_plan
    progress.RUN, progress.CAPTURE, progress.explicit_wait = RUN, CAPTURE, explicit_wait
    policy.RUN, policy.CAPTURE, policy.UNIT, policy.SCRIPT = RUN, CAPTURE, UNIT, SCRIPT
    policy.configure()
    run.check_plan, run.process = fresh.supervised_plan, process
    run.classify, run.draw_once, run.wait_for_weekly = classify, draw, weekly


def status():
    output = StringIO()
    with redirect_stdout(output):
        progress.status()
    data = json.loads(output.getvalue())
    data['intimidation'] = prior.priority_progress(read(CAPTURE, {}).get('priority_keys', []))
    print(json.dumps(data, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('capture', 'preflight', 'drain', 'start', 'run', 'status'))
    parser.add_argument('capture_sha256', nargs='?')
    args = parser.parse_args()
    if args.action == 'capture':
        return capture()
    if args.action != 'status' and not args.capture_sha256:
        parser.error('Provide the exact capture hash')
    configure()
    actions = {'preflight': fresh.preflight, 'drain': fresh.drain, 'start': fresh.start,
               'run': progress.supervise, 'status': lambda _: status()}
    return actions[args.action](args.capture_sha256)


if __name__ == '__main__':
    raise SystemExit(main())
