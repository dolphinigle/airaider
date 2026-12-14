#!/usr/bin/env python3
"""Compare durable E-0508 receipt counts each hour."""

import argparse
from datetime import datetime, timezone
from importlib import import_module
import json
from pathlib import Path
import subprocess
from time import time


monitor = import_module('monitor-merc')
recovery = import_module('monitor-merc-recovery')
GUARD_TIMER = 'airaider-e0508-monitor.timer'
GUARD_SERVICE = 'airaider-e0508-monitor.service'
GUARD_MAX_AGE = 6 * 60
MIN_INTERVAL = 60 * 60
MIN_HELD_FINISHES = 4
METRICS = ('finished', 'held', 'passed', 'published', 'unfinished')


def compare(current, previous, guard, guard_active):
    now = current['checked_epoch']
    capture = current['capture_sha256']
    queue = current['state']
    totals = {name: current[name] for name in METRICS if name in current}
    earlier = previous.get('totals', {}) if previous.get('capture_sha256') == capture else {}
    delta = {name: totals[name] - earlier[name] for name in METRICS if name in totals and name in earlier}
    elapsed = now - previous['checked_epoch'] if delta else None
    latest = current.get('latest_progress_epoch', current.get('latest_receipt_epoch'))
    guard_healthy = (guard_active and guard.get('capture_sha256') == capture
                     and guard.get('unit') == current['unit']
                     and -10 <= now - guard.get('checked_epoch', 0) <= GUARD_MAX_AGE)
    active_hour = (elapsed is not None and elapsed >= MIN_INTERVAL and queue not in ('quota wait', 'stopped')
                   and previous.get('queue_state') != 'quota wait'
                   and guard.get('last_quota_wait_epoch', 0) < previous['checked_epoch'])
    no_finished = active_hour and delta['finished'] == 0 and totals['unfinished'] > 0
    notice = None
    if queue not in ('complete', 'stopped') and not guard_healthy:
        verdict = 'monitor stale or stopped'
        notice = 'The merc queue’s two-minute monitor is stale or stopped.'
    elif queue == 'progress':
        verdict = 'stalled'
    elif queue not in ('progressing', 'complete'):
        verdict = queue
    elif (active_hour and delta['finished'] >= MIN_HELD_FINISHES
          and delta['passed'] == 0 and delta['held'] == delta['finished']):
        verdict = 'only held looks'
        notice = f'All {delta["held"]} merc looks finished this hour were held. None passed.'
    elif queue == 'complete':
        verdict = queue
    elif elapsed is None:
        verdict = 'baseline'
    elif no_finished:
        verdict = 'no finished looks'
        notice = 'No merc looks finished since the previous hourly check.'
    else:
        verdict = 'progressing'
    return {'capture_sha256': capture, 'checked_epoch': now, 'queue_state': queue,
            'verdict': verdict, 'totals': totals, 'delta': delta, 'interval_seconds': elapsed,
            'latest_receipt_epoch': latest,
            'receipt_advanced': (latest > previous.get('latest_progress_epoch', previous.get('latest_receipt_epoch', 0))
                                 if latest and delta else None),
            'latest_progress_epoch': latest, 'no_finished': no_finished,
            'recover_queue': (queue in recovery.RECOVERABLE and (current.get('alert_due') or no_finished))
            or (queue == 'progressing' and no_finished),
            'guard_healthy': guard_healthy, 'resume_epoch': current.get('resume_epoch'),
            'detail': current['detail'], 'notice_due': notice}


def utc(epoch):
    return datetime.fromtimestamp(epoch, timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if epoch else None


def repair_guard():
    try:
        enabled = subprocess.run(['systemctl', '--user', 'is-enabled', GUARD_TIMER],
                                 timeout=4, capture_output=True, text=True)
        if enabled.stdout.strip() != 'enabled':
            return {'action': 'guard recovery withheld', 'reason': 'The existing guard timer is not enabled.'}
        subprocess.run(['systemctl', '--user', 'start', '--no-block', GUARD_TIMER, GUARD_SERVICE],
                       timeout=4, check=True, capture_output=True)
        return {'action': 'guard check requested', 'reason': 'A fresh guard receipt is still pending.'}
    except (OSError, subprocess.SubprocessError) as error:
        return {'action': 'guard recovery unavailable', 'reason': f'Could not request a guard check ({type(error).__name__}).'}


def check(config, now, dry_run=False, recovery_config=None):
    guard_path = Path(config.get('monitor_state', monitor.STATE_PATH))
    hourly_path = Path(config.get('hourly_state', guard_path.with_name('e0508-hourly.json')))
    current = recovery.check(config, now, dry_run=True)
    try:
        guard = monitor.read(guard_path)
        guard_active = monitor.service_state(GUARD_TIMER).get('ActiveState') == 'active'
    except (OSError, ValueError, subprocess.SubprocessError):
        guard, guard_active = {}, False
    report = compare(current, monitor.read(hourly_path), guard, guard_active)
    if not dry_run:
        if recovery_config and report['verdict'] == 'monitor stale or stopped':
            report['guard_action'] = repair_guard()
            report['notice_due'] = recovery.recovery_detail(report['notice_due'], report['guard_action'])
        if recovery_config and report['recover_queue']:
            report['recovery'] = recovery.recover(recovery_config)
            detail = report['notice_due'] or report['detail']
            if report['no_finished'] and report['queue_state'] != 'progressing':
                detail = f'No merc looks finished in the past hour. {detail}'
            report['notice_due'] = recovery.recovery_detail(detail, report['recovery'])
        monitor.write_state(hourly_path, report)
        if report['notice_due']:
            report['notice'] = monitor.send_notice(guard_path, guard.get('last_notice_attempt_epoch', 0),
                                                   now, report['notice_due'])
        monitor.write_state(hourly_path, report)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--recover', action='store_true')
    args = parser.parse_args()
    report = check(monitor.read(args.config), time(), args.dry_run, args.config if args.recover else None)
    print(json.dumps({'at': utc(report['checked_epoch']), 'verdict': report['verdict'],
                      'queue': report['queue_state'], 'monitor_ok': report['guard_healthy'],
                      'totals': report['totals'], 'delta': report['delta'],
                      'interval_minutes': round(report['interval_seconds'] / 60, 1)
                      if report['interval_seconds'] is not None else None,
                      'latest_receipt': utc(report['latest_receipt_epoch']),
                      'receipt_advanced': report['receipt_advanced'], 'resume_at': utc(report['resume_epoch']),
                      'no_finished': report['no_finished'], 'recovery': report.get('recovery'),
                      'guard_action': report.get('guard_action'),
                      'detail': report['notice_due'] or report['detail']},
                     separators=(',', ':')))


if __name__ == '__main__':
    main()
