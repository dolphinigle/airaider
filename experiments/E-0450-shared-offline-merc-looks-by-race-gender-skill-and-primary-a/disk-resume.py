"""Resume one archived E-0450 disk pause, preserving exact queued work."""
import argparse
import fcntl
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

import production as prod


RUN = prod.RUN
UNIT = 'airaider-e0450-production.service'
DISK_REASON = 'working reserve reached'
DISK_OUTCOMES = {'paused', 'paused for disk capacity'}
GIB = 1024**3


def sha(data):
    return hashlib.sha256(data).hexdigest()


def command(*args, check=True):
    return subprocess.run(args, cwd=prod.REPO, env=prod.ENV, capture_output=True, check=check,
                          text=True, timeout=120)


def unit_state():
    lines = command('systemctl', '--user', 'show', UNIT, '-p', 'ActiveState', '-p', 'InvocationID').stdout
    return dict(line.split('=', 1) for line in lines.splitlines() if '=' in line)


def evidence(invocation):
    if not re.fullmatch(r'[0-9a-f]{32}', invocation):
        raise ValueError('Expected the previous production invocation ID')
    last = RUN / 'last-cohort.json'
    raw = last.read_bytes()
    ended = json.loads(raw)
    cohort = prod.read(RUN / 'limit-monitor' / invocation / 'cohort.json')
    if ended.get('stop_requested') or ended.get('selected') != cohort.get('selected'):
        raise ValueError('The previous cohort was stopped by the operator or does not match its receipt')
    workers = cohort['workers']
    installed = prod.read(prod.TOOLS / 'installed.json')
    keys = [key for key in cohort['selected'] if ended['outcomes'].get(key) in DISK_OUTCOMES and key not in installed]
    pause = (RUN / 'pause').read_bytes()
    receipt = json.loads(pause)
    if (receipt.get('reason') != DISK_REASON or receipt.get('look') not in keys or not keys
        or any((RUN / key / 'result.json').exists() for key in keys)):
        raise ValueError('The original disk-only receipt or its pending looks no longer match')
    return {'previous_invocation': invocation, 'workers': workers, 'pending': keys,
            'pause': receipt, 'pause_sha256': sha(pause), 'last_cohort_sha256': sha(raw)}


def check_event(plan):
    pause = RUN / 'pause'
    if not pause.exists() or sha(pause.read_bytes()) != plan['pause_sha256']:
        raise ValueError('Pause disappeared or changed while waiting')
    if sha((RUN / 'last-cohort.json').read_bytes()) != plan['last_cohort_sha256']:
        raise ValueError('The reported first-attempt cohort changed while waiting')
    if (RUN / 'disk-resume.stop').exists():
        raise ValueError('Operator stopped the disk watcher')


def resume(plan, minimum, folder):
    pause = RUN / 'pause'
    archived = folder / 'pause-original.json'
    with (RUN / 'cohort.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        check_event(plan)
        if unit_state()['ActiveState'] not in ('inactive', 'failed'):
            raise ValueError('Another production invocation is active')
        free = shutil.disk_usage(RUN).free
        if free < minimum:
            return None
        if any((RUN / key / 'result.json').exists() for key in plan['pending']):
            raise ValueError('A pending look has gained a result since the waiting plan')
        store = next(path for path in (prod.CANONICAL, *prod.CANONICAL.parents) if path.is_dir())
        if RUN.stat().st_dev != store.stat().st_dev:
            raise ValueError('Production and canonical art store have moved to different filesystems')
        if archived.exists():
            raise ValueError('This disk pause has already been claimed')
        for original, saved in (
            (RUN / 'last-cohort.json', folder / 'last-cohort-original.json'),
            (RUN / 'limit-monitor' / plan['previous_invocation'] / 'cohort.json', folder / 'cohort-original.json'),
        ):
            if not saved.exists():
                os.link(original, saved)
            if sha(original.read_bytes()) != sha(saved.read_bytes()):
                raise ValueError('Archived cohort receipt differs from the original')
        pause.replace(archived)
        if sha(archived.read_bytes()) != plan['pause_sha256']:
            if not pause.exists():
                os.link(archived, pause)
            raise ValueError('The pause changed during the atomic claim')
        prod.marker(folder / 'status.json', {'status': 'claimed', 'free_bytes': free})
    started = time.time_ns()
    try:
        command(str(prod.HERE / 'launch-production.sh'), '--checkpoint', '--workers',
                str(plan['workers']), *plan['pending'])
    except Exception:
        if unit_state()['ActiveState'] in ('failed', 'inactive') and not pause.exists():
            os.link(archived, pause)
        raise
    active = unit_state()
    invocation = active.get('InvocationID')
    if not invocation or active['ActiveState'] not in ('active', 'activating'):
        if not pause.exists():
            os.link(archived, pause)
        raise ValueError('No active invocation after launch')
    prod.marker(folder / 'status.json', {'status': 'launched', 'invocation': invocation,
                                         'free_bytes': free, 'remaining': len(plan['pending'])})
    return invocation, started


def observer(name, script, *args):
    unit = 'airaider-e0450-' + name
    if command('systemctl', '--user', 'is-active', '--quiet', unit, check=False).returncode == 0:
        return
    log = RUN / ('disk-resume-' + name + '.log')
    result = command('systemd-run', '--user', '--collect', f'--unit={unit}',
                     f'--working-directory={prod.REPO}', f'--setenv=PATH={prod.ENV["PATH"]}',
                     f'--property=StandardOutput=append:{log}', f'--property=StandardError=append:{log}',
                     sys.executable, str(prod.HERE / script), *args, check=False)
    if result.returncode:
        raise RuntimeError(f'{unit}: {result.stderr.strip()}')


def follow(plan, invocation, started, folder):
    for _ in range(30):
        state = unit_state()
        if state.get('InvocationID') != invocation or (RUN / 'pause').exists():
            raise ValueError('Production paused or changed before establishing the new cohort')
        cohort = prod.read(RUN / 'active-cohort.json', {})
        if cohort.get('selected') == plan['pending']:
            break
        time.sleep(2)
    else:
        raise ValueError('Active queue did not match the archived pending order')
    failures = []
    for name, script, options in (
        ('idle-repair', 'follow-idle-repairs.py', (invocation,)),
        ('prompt-observer', 'observe-production-prompts.py', (invocation,)),
        ('repair-triage-watch', 'triage-pose-repairs.py', ('--watch', '--limit', '12')),
        ('concise-block40-watch', 'allocate-concise-block.py', ('--watch',)),
    ):
        try:
            observer(name, script, *options)
        except Exception as error:
            failures.append(str(error))
    result = command(str(prod.HERE / 'launch-limit-monitor.sh'), invocation, check=False)
    if result.returncode:
        failures.append(result.stderr.strip())
    base = {'invocation': invocation, 'remaining': len(plan['pending']), 'observer_errors': failures}
    prod.marker(folder / 'status.json', {**base, 'status': 'checking-progress'})
    for _ in range(120):
        current = unit_state()
        if (RUN / 'pause').exists() or current.get('InvocationID') != invocation:
            prod.marker(folder / 'status.json', {**base, 'status': 'stopped-before-progress'})
            return
        for key in plan['pending'][:max(3, plan['workers'])]:
            work = RUN / key
            evidence = [name for name in ('result.json', 'sheet.png', 'splash.png', 'checkpoint.json')
                        if (work / name).exists() and (work / name).stat().st_mtime_ns >= started]
            if evidence:
                prod.marker(folder / 'status.json', {**base, 'status': 'progress', 'look': key,
                                                      'new_evidence': evidence, 'free_bytes': shutil.disk_usage(RUN).free})
                return
        time.sleep(5)
    prod.marker(folder / 'status.json', {**base, 'status': 'active-no-completed-evidence'})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('previous_invocation')
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    plan = evidence(args.previous_invocation)
    minimum = max(4 * GIB, prod.RESERVE + prod.PAIR_BUDGET * plan['workers'])
    if args.dry_run:
        print(json.dumps({**plan, 'pending_count': len(plan['pending']), 'pending': plan['pending'][:3],
                          'threshold_bytes': minimum, 'free_bytes': shutil.disk_usage(RUN).free}, indent=2))
        return
    folder = RUN / 'disk-resume' / args.previous_invocation
    folder.mkdir(parents=True, exist_ok=True)
    with (folder / 'watch.lock').open('a') as guard:
        fcntl.flock(guard, fcntl.LOCK_EX | fcntl.LOCK_NB)
        prod.marker(folder / 'plan.json', {**plan, 'threshold_bytes': minimum})
        while True:
            check_event(plan)
            free = shutil.disk_usage(RUN).free
            if free >= minimum:
                launched = resume(plan, minimum, folder)
                if launched:
                    follow(plan, *launched, folder)
                    return
            prod.marker(folder / 'status.json', {'status': 'waiting-for-space', 'free_bytes': free,
                                                 'threshold_bytes': minimum, 'remaining': len(plan['pending'])})
            time.sleep(30)


if __name__ == '__main__':
    main()
