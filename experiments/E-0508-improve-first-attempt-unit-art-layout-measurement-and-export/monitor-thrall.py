#!/usr/bin/env python3
"""Observe first-attempt thrall work from its durable receipts."""

import argparse
import fcntl
from hashlib import sha256
from importlib import import_module
import json
from pathlib import Path
import re
import subprocess
import sys
from time import time


monitor = import_module('monitor-merc')
sys.path.append(str(next(Path(__file__).resolve().parent.parent.glob('E-0530-*'))))
audit = import_module('audit_thralls')
LOOK_ID = re.compile(r'thrall/[a-z0-9-]+/[a-z0-9-]+')
SHA256 = re.compile(r'[0-9a-f]{64}')
COMMIT = re.compile(r'[0-9a-f]{40}')
THRALL_UNIT = re.compile(r'airaider-e0508-thrall-(?:pilot|production)-v[0-9]+\.service')
GUARD_TIMER = 'airaider-e0530-thrall-monitor.timer'
GUARD_SERVICE = 'airaider-e0530-thrall-monitor@fast.service'
STATE = Path.home() / '.local/state/airaider'
GUARD_MAX_AGE = 6 * 60
HOUR = 60 * 60
WAIT_STATES = ('daily image quota wait', 'weekly quota wait')
RETRY_STATES = ('blocked on prerequisite', 'subscription access wait', 'process restart wait',
                'progress restart wait', 'integrity wait', 'authentication wait')
QUIET = ('complete', 'stopped', 'quota wait')
METRICS = ('finished', 'held', 'passed', 'archived', 'published', 'excluded', 'eligible',
           'remaining', 'native_roles', 'vision_reads')


def receipt_progress(work: Path, keys, installation=None):
    """Only terminal results, admitted sources, saved reads and publication move progress."""
    keys = tuple(keys)
    if not keys or len(set(keys)) != len(keys) or any(not LOOK_ID.fullmatch(key) for key in keys):
        raise ValueError('Invalid thrall capture cohort')
    index = work / 'verified-index.json'
    deliveries = monitor.read(index)
    archived = {key for key in keys if COMMIT.fullmatch(
        deliveries.get(key.removeprefix('thrall/'), {}).get('mediaCommit', ''))}
    latest_archive = monitor.mtime(index) if archived else 0
    published = set()
    last_publication = 0
    if installation is not None:
        latest_installation = monitor.read(installation)
        if all(COMMIT.fullmatch(latest_installation.get(f'{field}_commit', '')) for field in ('media', 'registry')):
            published = {f'thrall/{key}' for key in latest_installation['verified']}
            last_publication = monitor.mtime(installation)
    latest = max(last_publication, latest_archive)
    finished = held = passed = native_roles = vision_reads = 0
    verified = set()
    unarchived = []
    in_flight = []
    for key in keys:
        look = work / key
        if not look.is_dir():
            continue
        result = look / 'result.json'
        stage = monitor.read(result).get('stage', '')
        terminal = stage in ('verified', 'existing art') or stage.endswith('hold')
        if terminal:
            finished += 1
            latest = max(latest, monitor.mtime(result))
        if stage.endswith('hold'):
            held += 1
        if stage == 'verified':
            passed += 1
            verified.add(key)
            if key not in archived:
                unarchived.append(monitor.mtime(result))
        for role in monitor.ROLES:
            outcome = look / f'{role}-outcome.json'
            evidence = monitor.read(outcome)
            native = f'{role}.png'
            if (evidence.get('returncode') == 0 and SHA256.fullmatch(evidence.get('sha256', {}).get(native, ''))
                    and (look / native).is_file()):
                native_roles += 1
                latest = max(latest, monitor.mtime(outcome))
            elif not terminal and not evidence:
                at = monitor.mtime(look / f'{role}-request.json')
                if at:
                    in_flight.append((at, key, role))
        review = look / 'sprite-read.json'
        if monitor.read(review):
            vision_reads += 1
            latest = max(latest, monitor.mtime(review))
        elif not terminal:
            request = monitor.mtime(look / 'sprite-review-request.json')
            local = monitor.mtime(look / 'sprite-code.log')
            if request:
                in_flight.append((request, key, 'vision review'))
            elif local:
                in_flight.append((local, key, 'local sprite processing'))
    return {'finished': finished, 'held': held, 'passed': passed, 'archived': len(archived & verified),
            'published': len(published & verified), 'published_looks': sorted(published & verified),
            'remaining': len(keys) - finished, 'native_roles': native_roles, 'vision_reads': vision_reads,
            'latest_receipt_epoch': latest, 'latest_publication_epoch': last_publication,
            'latest_archive_epoch': latest_archive, 'oldest_unarchived_epoch': min(unarchived, default=0),
            'in_flight': sorted(in_flight)}


def classify(progress, status, official, stopped, active, sealed, armed_at, now):
    state = status.get('state', 'starting')
    if stopped or state == 'operator stop':
        return 'stopped', 'The operator stop is recorded.', None
    if sealed:
        return 'complete', 'The bound cohort finished and its verified art is archived.', None
    if official or state in WAIT_STATES:
        resume = official.get('after') or status.get('resumes_at')
        if type(resume) in (int, float) and now <= resume + monitor.WAIT_GRACE:
            return 'quota wait', 'Waiting for the recorded provider reset.', resume
        return 'quota overdue', 'The recorded provider reset or resume deadline needs attention.', resume
    if active not in ('active', 'activating', 'reloading'):
        return 'inactive', 'The bound thrall service is inactive with outstanding work.', None
    if state in RETRY_STATES:
        return 'retry', f'The controller remains in {state}.', None
    for started, key, phase in progress['in_flight']:
        if now - max(started, armed_at) >= monitor.PHASE_TIMEOUT:
            return 'phase overdue', f'The {phase} outcome for {key} is overdue.', None
    if progress['oldest_unarchived_epoch'] and now - max(
            armed_at, progress['oldest_unarchived_epoch'], progress['latest_archive_epoch']) >= monitor.PROGRESS_TIMEOUT:
        return 'archive overdue', 'Verified thrall sets are still awaiting the media checkpoint.', None
    if now - max(progress['latest_receipt_epoch'], armed_at) >= monitor.PROGRESS_TIMEOUT:
        return 'stalled', 'No new durable thrall receipt in 45 minutes.', None
    return 'progressing', 'Thrall receipts are within their progress deadlines.', None


def bind(config):
    capture = Path(config['capture'])
    data = capture.read_bytes()
    expected = config['capture_sha256']
    if sha256(data).hexdigest() != expected:
        raise ValueError('Capture hash differs')
    plan = json.loads(data)
    unit, work = plan['unit'], Path(plan['work'])
    if (plan['kind'] != 'thrall' or not THRALL_UNIT.fullmatch(unit)
            or work.resolve() != (capture.parent / 'work').resolve()):
        raise ValueError('The sealed plan does not bind thrall work')
    return capture, plan


def observe(config, capture, plan, service, now):
    expected = config['capture_sha256']
    if expected not in service.get('ExecStart', '').split():
        return {'state': 'binding', 'detail': 'The running command does not match the thrall capture.'}
    run = capture.parent
    installation = Path(config['installation']) if 'installation' in config else None
    work = Path(plan['work'])
    progress = receipt_progress(work, plan['keys'], installation)
    status = monitor.read(run / 'status.json')
    final = monitor.read(run / 'finished.json')
    sealed = final and (final.get('capture_sha256') == expected and final.get('state') == 'complete'
                        and final.get('finished') == final.get('cohort') == progress['finished']
                        and final.get('passed') == final.get('published') == progress['passed'] == progress['archived']
                        and progress['remaining'] == 0)
    armed_at = capture.stat().st_mtime
    state, detail, resume = classify(
        progress, status, monitor.read(run / 'official-wait.json'), (run / 'stop').exists(),
        service.get('ActiveState'), sealed, armed_at, now)
    if final and not sealed and state not in ('stopped', 'quota wait'):
        state, detail = 'invalid final receipt', 'The runner final receipt does not match the bound thrall outcomes.'
    installed = {key.removeprefix('thrall/') for key in progress.pop('published_looks')}
    valid_audit = True
    try:
        audit_sha, excluded = audit.inspect(work, expected, plan['keys'], monitor.read(work / 'verified-index.json'))
    except (OSError, ValueError, TypeError, KeyError, AttributeError):
        audit_sha, excluded = None, {}
        valid_audit = False
        if state not in ('stopped', 'quota wait'):
            state, detail = 'invalid export audit', 'Could not validate the supplemental thrall export exclusions.'
    installed_excluded = sorted(installed & excluded.keys())
    if installed_excluded:
        state, detail = 'installed exclusion conflict', 'A confirmed defect affects an already installed thrall set.'
    if not audit_sha and plan['pilot'] and state == 'complete':
        detail += ' The human-confirmed export audit is pending.'
    progress.update(excluded=len(excluded) if valid_audit else None,
                    eligible=progress['passed'] - len(excluded) if valid_audit else None,
                    excluded_looks=sorted(excluded), installed_excluded=installed_excluded,
                    audit_sha256=audit_sha, audit_valid=valid_audit)
    return {'state': state, 'detail': detail, 'resume_epoch': resume, 'runner_state': status.get('state'),
            'unit': plan['unit'], 'pilot': plan['pilot'],
            'progress_anchor_epoch': max(armed_at, progress['latest_receipt_epoch']), **progress}


def hourly_report(current, previous, guard, guard_active):
    now = current['checked_epoch']
    for_capture = previous.get('capture_sha256') == current['capture_sha256']
    delta = {key: current[key] - previous[key] for key in METRICS
             if for_capture and type(current.get(key)) is int and type(previous.get(key)) is int}
    elapsed = now - previous['checked_epoch'] if delta else None
    guarded = (guard_active and guard.get('capture_sha256') == current['capture_sha256']
               and -10 <= now - guard.get('checked_epoch', 0) <= GUARD_MAX_AGE)
    active_hour = (elapsed is not None and elapsed >= HOUR and current['state'] not in ('quota wait', 'stopped')
                   and previous.get('state') != 'quota wait'
                   and guard.get('last_quota_wait_epoch', 0) < previous['checked_epoch'])
    no_finished = active_hour and delta['finished'] == 0 and current['remaining'] > 0
    only_held = (guarded and active_hour and delta['finished'] >= 4 and delta['finished'] == delta['held']
                 and delta['passed'] == 0)
    return {'delta': delta, 'interval_seconds': elapsed, 'guard_healthy': guarded,
            'no_finished': no_finished, 'only_held': only_held}


def repair_guard():
    try:
        enabled = subprocess.run(['systemctl', '--user', 'is-enabled', GUARD_TIMER],
                                 timeout=4, capture_output=True, text=True)
        if enabled.stdout.strip() != 'enabled':
            return 'The existing guard timer is disabled.'
        subprocess.run(['systemctl', '--user', 'start', '--no-block', GUARD_TIMER, GUARD_SERVICE],
                       timeout=4, check=True, capture_output=True)
        return 'Requested a check from the existing guard. Fresh evidence is pending.'
    except (OSError, subprocess.SubprocessError):
        return 'Could not request a fresh check from the existing guard.'


def notify(paths, now, detail):
    path = paths['fast'].with_suffix('.notice.json')
    with path.with_suffix('.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return None
        if now - monitor.read(path).get('at_epoch', 0) < monitor.NOTICE_INTERVAL:
            return None
        notice = {'at_epoch': now, 'detail': detail, 'sent': False}
        monitor.write_state(path, notice)
        try:
            subprocess.run(['notify-send', '--app-name=Airaider', '--urgency=critical',
                            'Thrall art queue needs attention', detail], check=True, timeout=8, capture_output=True)
            notice['sent'] = True
        except (OSError, subprocess.SubprocessError):
            pass
        monitor.write_state(path, notice)
        return notice


def check(config, mode, now, dry_run):
    paths = {mode: STATE / f'e0530-thrall-{mode}.json' for mode in ('fast', 'hourly')}
    path = paths[mode]
    expected = config['capture_sha256']
    previous = monitor.read(path)
    try:
        capture, plan = bind(config)
        service = monitor.service_state(plan['unit'])
        current = observe(config, capture, plan, service, now)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, subprocess.SubprocessError) as error:
        current = {'state': 'probe failed', 'detail': f'Could not read thrall queue evidence ({type(error).__name__}).'}
    current.update(capture_sha256=expected, checked_epoch=now)
    state = current['state']
    same_state = previous.get('capture_sha256') == expected and previous.get('state') == state
    since = previous.get('since_epoch', now) if same_state else now
    current['since_epoch'] = since
    serious = state not in (*QUIET, 'progressing')
    if state in ('retry', 'inactive', 'probe failed'):
        age = max(now - since, now - current.get('progress_anchor_epoch', now))
        serious = age >= monitor.RETRY_ALERT
    notice = current['detail'] if serious else None
    if mode == 'fast':
        if state == 'quota wait':
            current['last_quota_wait_epoch'] = now
        elif previous.get('capture_sha256') == expected and previous.get('last_quota_wait_epoch'):
            current['last_quota_wait_epoch'] = previous['last_quota_wait_epoch']
    else:
        try:
            guard = monitor.read(paths['fast'])
            guard_active = monitor.service_state(GUARD_TIMER).get('ActiveState') == 'active'
        except (OSError, ValueError, subprocess.SubprocessError):
            guard, guard_active = {}, False
        current.update(hourly_report(current, previous, guard, guard_active))
        if current['no_finished']:
            notice = f'No thrall sets finished in the past hour. {current["detail"]}'
        elif current['only_held']:
            notice = f'All {current["delta"]["held"]} thrall sets finished in the past hour were held.'
        if not current['guard_healthy'] and state not in ('complete', 'stopped'):
            repair = 'The two-minute thrall guard is stale or stopped.'
            if not dry_run:
                repair = f'{repair} {repair_guard()}'
            notice = f'{notice} {repair}' if notice else repair
    current['notice_due'] = notice
    if not dry_run:
        monitor.write_state(path, current)
        if notice:
            action = notify(paths, now, notice)
            if action:
                current['notice'] = action
                monitor.write_state(path, current)
    return current


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', choices=('fast', 'hourly'))
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    report = check(monitor.read(args.config), args.mode, time(), args.dry_run)
    if not args.dry_run:
        report.pop('in_flight', None)
    print(json.dumps(report, separators=(',', ':')))


if __name__ == '__main__':
    main()
