"""Publish standalone replacements, then hand the four subscription slots to recovery."""
from collections import Counter
from pathlib import Path
from time import time
import csv
import json
import os
import shutil
import subprocess
import sys

HERE = Path(__file__).resolve().parent
RAW = (HERE / 'raw').resolve()
EDIT = RAW / 'replacements'
NEXT = RAW / 'recovery-v2'
PANELS = 'airaider-e0548-panels.service'
RECOVERY = 'airaider-e0548-recovery-v2.service'


def call(*args):
    return subprocess.check_output(args, text=True).strip()


def read(path):
    try:
        return json.loads(path.read_bytes())
    except FileNotFoundError:
        return {}


def state(unit):
    return call('systemctl', '--user', 'show', unit, '-p', 'ActiveState', '--value')


def save(path, data):
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(data, indent=2) + '\n')
    os.replace(tmp, path)


def check():
    now = int(time())
    previous = read(RAW / 'hourly.json')
    hourly = now - previous.get('at', 0) >= 3600
    roster = next(HERE.parent.glob('E-0547-*/affected.csv'))
    with roster.open() as source:
        keys = [row['look'] for row in csv.DictReader(source)]
    if len(set(keys)) != 405 or len(keys) != 405:
        raise ValueError('Unexpected replacement roster')
    counts = Counter()
    latest = 0
    for key in keys:
        directory = EDIT / key
        receipt = directory / 'receipt.json'
        request = directory / 'request.json'
        if receipt.exists():
            counts[read(receipt)['state']] += 1
            latest = max(latest, receipt.stat().st_mtime)
        elif request.exists():
            counts['in_flight'] += 1
        else:
            counts['untouched'] += 1
    remaining = counts['untouched'] + counts['in_flight']
    active = state(PANELS)
    next_state = state(RECOVERY)
    installed = len(read(EDIT / 'publication.json').get('entries', {}))
    data = dict(at=now, panels=dict(counts), published=installed, latest=latest, service=active,
                recovery=next_state, overdue=bool(remaining and now-latest > 2700))
    if (RAW / 'stop').exists() or (NEXT / 'stop').exists():
        data['stop'] = True
        return data
    if counts['ready'] - installed >= 12 or (not remaining and counts['ready'] > installed):
        args = [] if remaining else ['--flush']
        result = json.loads(call(sys.executable, '-B', HERE/'publish-panels.py', '--apply', *args))
        data['published'] = installed = result['published']
    if next_state == 'active' and remaining:
        raise ValueError('The queues must never overlap')
    if active in ('inactive', 'failed') and shutil.disk_usage(RAW).free > 3 * 1024**3:
        if remaining and next_state == 'inactive':
            # The worker checks the weekly meter before continuing untouched IDs.
            daily = read(EDIT / 'pause-daily.json')
            if (not (EDIT / 'pause-access.json').exists() and now >= daily.get('after', 0)
                    and state('airaider-e0536-recovery.service') == 'inactive'):
                call('systemctl', '--user', 'start', PANELS)
        elif (not remaining and counts['ready'] == installed and next_state == 'inactive'
              and not (NEXT / 'finished.json').exists() and (NEXT / 'capture-seal.json').is_file()):
            call('systemctl', '--user', 'start', RECOVERY)
    if hourly:
        data['new_ready'] = counts['ready'] - previous.get('panels', {}).get('ready', 0)
        data['new_installs'] = installed - previous.get('published', 0)
        if not remaining:
            data['recovery_counts'] = json.loads(call(sys.executable, '-B', HERE/'resume-recovery.py', 'monitor'))
        save(RAW / 'hourly.json', data)
    return data


if __name__ == '__main__':
    status = check()
    save(RAW / 'progress.json', status)
    print(json.dumps(status, separators=(',', ':')))
