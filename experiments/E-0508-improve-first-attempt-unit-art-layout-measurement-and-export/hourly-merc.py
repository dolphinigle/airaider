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
GUARD_TIMER = 'airaider-e0508-monitor.timer'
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
    latest = current.get('latest_receipt_epoch')
    guard_healthy = (guard_active and guard.get('capture_sha256') == capture
                     and guard.get('unit') == current['unit']
                     and -10 <= now - guard.get('checked_epoch', 0) <= GUARD_MAX_AGE)
    active_hour = (elapsed is not None and elapsed >= MIN_INTERVAL and guard_healthy
                   and previous.get('queue_state') != 'quota wait'
                   and guard.get('last_quota_wait_epoch', 0) < previous['checked_epoch'])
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
    elif active_hour and delta['finished'] == 0 and totals['unfinished']:
        verdict = 'no finished looks'
        notice = 'No merc looks finished since the previous hourly check.'
    else:
        verdict = 'progressing'
    return {'capture_sha256': capture, 'checked_epoch': now, 'queue_state': queue,
            'verdict': verdict, 'totals': totals, 'delta': delta, 'interval_seconds': elapsed,
            'latest_receipt_epoch': latest,
            'receipt_advanced': (latest > previous['latest_receipt_epoch']
                                 if latest and delta and previous.get('latest_receipt_epoch') else None),
            'guard_healthy': guard_healthy, 'resume_epoch': current.get('resume_epoch'),
            'detail': current['detail'], 'notice_due': notice}


def utc(epoch):
    return datetime.fromtimestamp(epoch, timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ') if epoch else None


def check(config, now, dry_run=False):
    guard_path = Path(config.get('monitor_state', monitor.STATE_PATH))
    hourly_path = Path(config.get('hourly_state', guard_path.with_name('e0508-hourly.json')))
    current = monitor.check(config, now, dry_run=True)
    try:
        guard = monitor.read(guard_path)
        guard_active = monitor.service_state(GUARD_TIMER).get('ActiveState') == 'active'
    except (OSError, ValueError, subprocess.SubprocessError):
        guard, guard_active = {}, False
    report = compare(current, monitor.read(hourly_path), guard, guard_active)
    if not dry_run:
        if report['notice_due']:
            report['notice'] = monitor.send_notice(guard_path, guard.get('last_notice_attempt_epoch', 0),
                                                   now, report['notice_due'])
        monitor.write_state(hourly_path, report)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('config', type=Path)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    report = check(monitor.read(args.config), time(), args.dry_run)
    print(json.dumps({'at': utc(report['checked_epoch']), 'verdict': report['verdict'],
                      'queue': report['queue_state'], 'monitor_ok': report['guard_healthy'],
                      'totals': report['totals'], 'delta': report['delta'],
                      'interval_minutes': round(report['interval_seconds'] / 60, 1)
                      if report['interval_seconds'] is not None else None,
                      'latest_receipt': utc(report['latest_receipt_epoch']),
                      'receipt_advanced': report['receipt_advanced'], 'resume_at': utc(report['resume_epoch']),
                      'detail': report['notice_due'] or report['detail']},
                     separators=(',', ':')))


if __name__ == '__main__':
    main()
