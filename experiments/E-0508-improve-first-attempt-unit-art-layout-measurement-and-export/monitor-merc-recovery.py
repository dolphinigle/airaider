#!/usr/bin/env python3
"""Check and recover the bound queue using durable outcomes."""

import argparse
from importlib import import_module
import json
from pathlib import Path
import subprocess
import sys
from time import time


monitor = import_module('monitor-merc')
RECOVERABLE = ('retry', 'service', 'phase', 'publication', 'progress', 'quota overdue')


def durable_progress(config):
    work = Path(config['work'])
    latest = monitor.mtime(work / 'merc/publication.json')
    for key in monitor.read(Path(config['capture']))['keys']:
        look = work / key
        result = look / 'result.json'
        stage = monitor.read(result).get('stage')
        if stage and stage not in monitor.ROLES:
            latest = max(latest, monitor.mtime(result))
            continue
        latest = max(latest, monitor.mtime(look / 'sprite-read.json'))
        for role in monitor.ROLES:
            outcome = look / f'{role}-outcome.json'
            if monitor.read(outcome).get('returncode') == 0:
                latest = max(latest, monitor.mtime(outcome))
    return latest


def observe(config, now):
    report = monitor.check(config, now, dry_run=True)
    state = report['state']
    if state in ('binding', 'probe failed'):
        return report
    try:
        capture = Path(config['capture'])
        status = monitor.read(capture.parent / 'status.json')
        official = monitor.read(capture.parent / 'official-wait.json')
        deadline = official.get('after') or status.get('resumes_at')
        if (state == 'service' and (official or status.get('state') in
                                   ('daily image quota wait', 'weekly quota wait'))):
            report['resume_epoch'] = deadline
            if deadline and now <= deadline + monitor.WAIT_GRACE:
                report.update(state='quota wait', detail='Waiting until the recorded subscription reset.',
                              alert_due=False)
            else:
                report.update(state='quota overdue', detail='The recorded subscription reset deadline passed.',
                              alert_due=True)
        latest = durable_progress(config)
        anchor = max(latest, capture.stat().st_mtime)
        report.update(latest_progress_epoch=latest, progress_anchor_epoch=anchor)
        if state == 'progressing' and now - anchor >= monitor.PROGRESS_TIMEOUT:
            report.update(state='progress', detail='No new completed queue receipt for at least 45 minutes.',
                          alert_due=True)
    except (OSError, ValueError, KeyError) as error:
        report.update(state='probe failed', detail=f'Could not validate durable receipts ({type(error).__name__}).',
                      alert_due=False)
    return report


def recover(config_path):
    try:
        response = subprocess.run([sys.executable, '-B', Path(__file__).with_name('recover-merc.py'), config_path],
                                  check=True, timeout=12, capture_output=True, text=True)
        result = json.loads(response.stdout)
        return {name: result[name] for name in ('action', 'reason', 'attempted')}
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
        return {'action': 'recovery unavailable', 'reason': f'Recovery check failed ({type(error).__name__}).',
                'attempted': False}


def recovery_detail(detail, result):
    return f"{detail} {result['action']}. {result['reason']}"


def check(config, now, dry_run=False, recovery_config=None):
    path = Path(config.get('monitor_state', monitor.STATE_PATH))
    previous = monitor.read(path)
    current = observe(config, now)
    state = current['state']
    bound = current['capture_sha256'] == previous.get('capture_sha256')
    same_problem = bound and state == previous.get('state') and state in (*RECOVERABLE, 'probe failed', 'binding')
    since = previous.get('since_epoch', now) if same_problem else now
    current['since_epoch'] = since
    overdue = current['alert_due'] or (same_problem and now - since >= monitor.RETRY_ALERT)
    if state == 'retry' and now - current['progress_anchor_epoch'] >= monitor.RETRY_ALERT:
        overdue = True
    current['alert_due'] = overdue
    if dry_run:
        return current
    if state == 'quota wait':
        current['last_quota_wait_epoch'] = now
    elif bound and previous.get('last_quota_wait_epoch'):
        current['last_quota_wait_epoch'] = previous['last_quota_wait_epoch']
    last_recovery = previous.get('last_recovery') if bound else None
    advanced = current.get('latest_progress_epoch', 0)
    if last_recovery and advanced > last_recovery['observe_after_epoch']:
        last_recovery = {**last_recovery, 'progress_observed_epoch':
                         last_recovery.get('progress_observed_epoch', advanced)}
    current['last_recovery'] = last_recovery
    current['last_notice_attempt_epoch'] = previous.get('last_notice_attempt_epoch', 0)
    current['last_notice'] = previous.get('last_notice')
    if overdue:
        detail = current['detail']
        if recovery_config and state in RECOVERABLE:
            current['recovery'] = recover(recovery_config)
            detail = recovery_detail(detail, current['recovery'])
            if current['recovery']['attempted']:
                current['last_recovery'] = {**current['recovery'], 'requested_epoch': now,
                                            'observe_after_epoch': time()}
        monitor.write_state(path, current)
        notice = monitor.send_notice(path, current['last_notice_attempt_epoch'], now, detail)
        if notice is not None:
            current['last_notice_attempt_epoch'] = now
            current['last_notice'] = notice
    monitor.write_state(path, current)
    return current


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--recover', action='store_true')
    args = parser.parse_args()
    print(json.dumps(check(monitor.read(args.config), time(), args.dry_run,
                           args.config if args.recover else None)))


if __name__ == '__main__':
    main()
