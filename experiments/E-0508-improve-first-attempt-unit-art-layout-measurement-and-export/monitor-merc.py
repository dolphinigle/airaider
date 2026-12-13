#!/usr/bin/env python3
"""Check durable merc queue receipts independently of its controller."""

import argparse
import fcntl
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from tempfile import NamedTemporaryFile
from time import time


PHASE_TIMEOUT = 25 * 60  # The runner bounds each admitted source/review phase at 20 minutes.
PROGRESS_TIMEOUT = 45 * 60  # Two source calls may precede any completed look after a restart.
WAIT_GRACE = 5 * 60
RETRY_ALERT = 4 * 60
NOTICE_INTERVAL = 30 * 60
STATE_PATH = Path.home() / '.local/state/airaider/e0508-monitor.json'
ROLES = ('splash', 'sheet')


def read(path):
    try:
        return json.loads(path.read_text())
    except FileNotFoundError:
        return {}


def mtime(path):
    try:
        return path.stat().st_mtime
    except FileNotFoundError:
        return 0


def service_state(unit):
    properties = ('ActiveState', 'SubState', 'InvocationID', 'ExecStart')
    result = subprocess.run(['systemctl', '--user', 'show', unit, *('-p' + key for key in properties)],
                            check=True, timeout=8, capture_output=True, text=True)
    return dict(row.split('=', 1) for row in result.stdout.splitlines())


def receipts(work, keys):
    publication = work / 'merc/publication.json'
    published = {'merc/' + key for key in read(publication).get('verified', [])}
    latest = mtime(publication)
    unpublished = []
    unfinished = 0
    pending = []
    finished_count = held = passed = 0
    for key in keys:
        if not re.fullmatch(r'merc/[a-z0-9-]+/[a-z0-9-]+', key):
            raise ValueError('Invalid look ID in monitor capture')
        look = work / key
        result = look / 'result.json'
        if result.is_file():
            finished = mtime(result)
            latest = max(latest, finished)
            stage = read(result).get('stage')
            if stage == 'verified':
                passed += 1
            if stage and stage.endswith('hold'):
                held += 1
            if stage == 'verified' and key not in published:
                unpublished.append(finished)
            if stage and stage not in ROLES:
                finished_count += 1
                continue
        unfinished += 1
        for phase, request, outcome in (
            *((role, look / f'{role}-request.json', look / f'{role}-outcome.json') for role in ROLES),
            ('sprite review', look / 'sprite-review-request.json', look / 'sprite-read.json'),
        ):
            started, ended = mtime(request), mtime(outcome)
            latest = max(latest, started, ended)
            if started and not ended:
                pending.append((started, phase, key))
        code_started = mtime(look / 'sprite-code.log')
        if code_started and not (look / 'sprite-review-request.json').exists():
            pending.append((code_started, 'local sprite processing', key))
    return {'latest_receipt_epoch': latest, 'finished': finished_count, 'held': held, 'passed': passed,
            'unfinished': unfinished, 'published': len(published),
            'unpublished': len(unpublished), 'oldest_unpublished_epoch': min(unpublished, default=0),
            'last_publication_epoch': mtime(publication), 'pending': sorted(pending)}


def inspect(config, service, now):
    capture = Path(config['capture'])
    data = capture.read_bytes()
    expected = config['capture_sha256']
    if sha256(data).hexdigest() != expected or expected not in service.get('ExecStart', ''):
        return 'binding', 'The capture and configured service do not match.', {}
    run = capture.parent
    observed = receipts(Path(config['work']), json.loads(data)['keys'])
    if (run / 'stop').exists():
        return 'stopped', 'Operator stop recorded.', observed
    status = read(run / 'status.json')
    state = status.get('state', 'starting')
    observed['runner_state'] = state
    if not observed['unfinished'] and not observed['unpublished']:
        return 'complete', 'First pass and verified-art publication have completed.', observed
    if service.get('ActiveState') not in ('active', 'activating', 'reloading'):
        return 'service', 'The production service is inactive with pending work.', observed
    official = read(run / 'official-wait.json')
    if official or state in ('daily image quota wait', 'weekly quota wait'):
        deadline = official.get('after') or status.get('resumes_at')
        observed['resume_epoch'] = deadline
        if deadline and now <= deadline + WAIT_GRACE:
            return 'quota wait', 'Waiting until the recorded subscription reset.', observed
        return 'quota overdue', 'The recorded subscription reset or resume deadline passed.', observed

    bound_at = capture.stat().st_mtime
    latest = max(bound_at, observed['latest_receipt_epoch'])
    observed['progress_anchor_epoch'] = latest
    if state in ('blocked on prerequisite', 'subscription access wait', 'process restart wait',
                 'progress restart wait', 'integrity wait', 'authentication wait'):
        observed['retry_epoch'] = status.get('next_retry_epoch')
        return 'retry', f'The controller remains in {state}.', observed
    for started, phase, key in observed['pending']:
        # Give an inherited or retried receipt one phase window across a new capture.
        if now - max(started, bound_at) >= PHASE_TIMEOUT:
            return 'phase', f'{phase.capitalize()} outcome overdue for {key}.', observed
    backlog_since = max(bound_at, observed['oldest_unpublished_epoch'], observed['last_publication_epoch'])
    if observed['unpublished'] and now - backlog_since >= PROGRESS_TIMEOUT:
        return 'publication', f'{observed["unpublished"]} verified looks await publication.', observed
    if now - latest >= PROGRESS_TIMEOUT:
        return 'progress', 'No new saved queue receipt for at least 45 minutes.', observed
    return 'progressing', 'Receipts are within their progress deadlines.', observed


def write_state(path, value):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as scratch:
        json.dump(value, scratch, indent=2)
        scratch.write('\n')
    Path(scratch.name).replace(path)


def send_notice(guard_path, prior_attempt, now, detail):
    """Share one notification cooldown between the fast and hourly checks."""
    notice_path = guard_path.with_suffix('.notice.json')
    notice_path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with notice_path.with_suffix('.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return None
        if now - max(prior_attempt, read(notice_path).get('at_epoch', 0)) < NOTICE_INTERVAL:
            return None
        notice = {'sent': False, 'at_epoch': now, 'detail': detail}
        write_state(notice_path, notice)
        try:
            command = ['notify-send', '--app-name=Airaider', '--urgency=critical',
                       'Merc art queue needs attention', detail]
            subprocess.run(command, check=True, timeout=8, stdout=subprocess.DEVNULL)
            notice['sent'] = True
        except (OSError, subprocess.SubprocessError):
            pass
        write_state(notice_path, notice)
        return notice


def check(config, now, dry_run=False):
    unit, expected = config['unit'], config['capture_sha256']
    state_path = Path(config.get('monitor_state', STATE_PATH))
    previous = {} if dry_run else read(state_path)
    try:
        service = service_state(unit)
        state, detail, observed = inspect(config, service, now)
    except (OSError, ValueError, subprocess.SubprocessError) as error:
        service, observed = {}, {}
        state, detail = 'probe failed', f'Could not check the queue ({type(error).__name__}).'

    same_state = all(previous.get(key) == value for key, value in (
        ('capture_sha256', expected), ('state', state), ('detail', detail)))
    since = previous['since_epoch'] if same_state else now
    healthy = state in ('complete', 'progressing', 'quota wait', 'stopped')
    needs_notice = not healthy and (state not in ('retry', 'probe failed', 'service')
                                   or now - since >= RETRY_ALERT)
    if state == 'retry' and observed.get('retry_epoch') and now - observed['retry_epoch'] >= WAIT_GRACE:
        needs_notice = True
    if state == 'retry' and now - observed['progress_anchor_epoch'] >= PROGRESS_TIMEOUT:
        needs_notice = True
    report = {'capture_sha256': expected, 'unit': unit, 'invocation': service.get('InvocationID'),
              'state': state, 'detail': detail, 'checked_epoch': now, 'since_epoch': since,
              'alert_due': needs_notice, **observed}
    if not dry_run:
        if state == 'quota wait':
            report['last_quota_wait_epoch'] = now
        elif previous.get('capture_sha256') == expected and previous.get('last_quota_wait_epoch'):
            report['last_quota_wait_epoch'] = previous['last_quota_wait_epoch']
        report['last_notice_attempt_epoch'] = previous.get('last_notice_attempt_epoch', 0)
        report['last_notice'] = previous.get('last_notice')
        if needs_notice:
            notice = send_notice(state_path, report['last_notice_attempt_epoch'], now, detail)
            if notice is not None:
                report['last_notice'] = notice
                report['last_notice_attempt_epoch'] = now
        write_state(state_path, report)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true', help='Display state without saving or notifying')
    args = parser.parse_args()
    print(json.dumps(check(read(args.config), time(), dry_run=args.dry_run), indent=2))


if __name__ == '__main__':
    main()
