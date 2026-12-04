"""Resume the captured E-0450 cohort only after a confirmed image quota reset."""
import argparse
from datetime import datetime
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
from threading import Event
import time

import production as prod

RUN = prod.RUN
UNIT = 'airaider-e0450-production.service'
CACHE = Path.home() / '.codex/generated_images'
STOP = Event()
IMAGE_FAILURE = re.compile(r'image generation failed:\s*http\s+429\b[^\n{]*({.*)', re.I)
SESSION = re.compile(r'^session id: ([0-9a-f-]{36})$', re.M)
GENERATED = re.compile(r'generated_images/[^\s"\x27]+\.png', re.I)
ART_HOLDS = {'source alpha or moderation hold', 'native art layout needs review',
             'art checks rejected the cut', 'visual review rejected the cut'}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def tool_refusals(log):
    """Ignore the model's narration and accept only lines in CLI tool output."""
    tool_output = False
    failures = []
    for line in log.splitlines():
        heading = line.strip()
        if heading in ('exec', 'tool', 'tool output', 'tool result') or heading.startswith('mcp:'):
            tool_output = True
        elif heading in ('user', 'codex', 'assistant', 'reasoning', 'tokens used'):
            tool_output = False
        elif tool_output and IMAGE_FAILURE.match(re.sub(r'\\+(?=")', '', heading).removeprefix('Output: ')):
            failures.append(line)
    return failures


def provider_reset(log, observed):
    """Recognise the same structured ImageGen refusal recorded during E-0439."""
    refusals = []
    for line in log.splitlines():
        clean = re.sub(r'\\+(?=")', '', line)
        error = IMAGE_FAILURE.search(clean)
        if error:
            try:
                payload, _ = json.JSONDecoder().raw_decode(error.group(1))
                refusals.append(payload['error'])
            except (ValueError, KeyError, TypeError):
                return None
    if len(refusals) != 1 or not isinstance(refusals[0], dict):
        return None
    error = refusals[0]
    if error.get('type') != 'usage_limit_reached':
        return None
    epoch, seconds = error.get('resets_at'), error.get('resets_in_seconds')
    if epoch is not None and (type(epoch) is not int or not observed < epoch <= observed + 7 * 86400):
        return None
    if seconds is not None and (type(seconds) is not int or not 0 < seconds <= 7 * 86400):
        return None
    if epoch is not None and seconds is not None and abs(epoch - observed - seconds) > 600:
        return None
    if epoch is None and seconds is None:
        return None
    # The log may be written after the provider responds. Waiting for the later
    # interpretation gives the advertised relative window its full duration.
    return max(epoch or 0, observed + seconds if seconds else 0) + 5


def evidence(key, floor_ns):
    work = RUN / key
    result = work / 'result.json'
    record = prod.read(result, {})
    if (not result.exists() or result.stat().st_mtime_ns < floor_ns
        or record.get('stage') != 'draw' or record.get('returncode') != 75
        or record.get('reason') != 'provider usage or worker lock hold'):
        return None
    candidates = []
    for part in ('splash', 'sheet'):
        marker = work / f'{part}.limit'
        log = work / f'{part}-worker.log'
        if not marker.is_file() or not log.is_file() or marker.stat().st_mtime_ns < floor_ns:
            continue
        if any(os.path.lexists(work / f'{part}{suffix}') for suffix in ('.png', '.candidate.png', '.attempt', '.hold')):
            return None
        raw = log.read_bytes()
        text = raw.decode(errors='replace')
        sessions = SESSION.findall(text)
        if len(sessions) != 1 or GENERATED.search(text):
            return None
        generated = CACHE / sessions[0]
        if generated.is_symlink() or (generated.is_dir() and any(generated.iterdir())):
            return None
        try:
            started = datetime.fromisoformat(marker.read_text().strip()).timestamp()
        except ValueError:
            return None
        observed = log.stat().st_mtime
        if not started <= observed <= started + 1200:
            return None
        failures = tool_refusals(text)
        retry = provider_reset('\n'.join(failures), observed)
        if retry is None:
            return None
        source = {'key': key, 'part': part, 'session': sessions[0], 'retry': retry,
                  'provider_log_sha256': digest(raw), 'attempt': marker.read_text().strip()}
        source['id'] = digest(json.dumps(source, sort_keys=True).encode())
        source['provider_refusal'] = failures[0]
        candidates.append(source)
    return candidates[0] if len(candidates) == 1 else None


def command(*args):
    return subprocess.run(args, cwd=prod.REPO, env=prod.ENV, check=True, text=True,
                          capture_output=True, timeout=60).stdout


def unit_state():
    return dict(line.split('=', 1) for line in command(
        'systemctl', '--user', 'show', UNIT, '-p', 'ActiveState', '-p', 'InvocationID',
    ).splitlines() if '=' in line)


def manager_stop(since):
    lines = command('journalctl', '--user', '-u', UNIT, '--since', f'@{int(since)}',
                    '--no-pager', '-o', 'json').splitlines()
    for line in lines:
        row = json.loads(line)
        if int(row['__REALTIME_TIMESTAMP']) >= since * 1e6 and re.match(
            r'^(Stopping|Stopped) Airaider E-0450 merc art cohort', str(row.get('MESSAGE', '')),
        ):
            return True
    return False


def remember(directory, item, event):
    path = directory / 'actions.jsonl'
    with path.open('a') as log:
        log.write(json.dumps({'time': time.time(), 'event': event, **item}, sort_keys=True) + '\n')
        log.flush()
        os.fsync(log.fileno())


def check_stop(since):
    if STOP.is_set() or (RUN / 'limit-monitor.stop').exists() or manager_stop(since):
        raise RuntimeError('Operator stopped the production invocation or limit monitor')


def wait_for_invocation(invocation, since):
    while not STOP.wait(10):
        state = unit_state()
        if state['ActiveState'] in ('inactive', 'failed'):
            check_stop(since)
            return
        if state['ActiveState'] == 'deactivating' or state['InvocationID'] != invocation:
            raise RuntimeError('The production unit was stopped or replaced externally')
    check_stop(since)


def launch(directory, keys, workers, since, paused=None, action=None):
    """Claim a new invocation once, without interrupting a different one."""
    check_stop(since)
    if shutil.disk_usage(RUN).free < prod.RESERVE + prod.PAIR_BUDGET * workers:
        raise RuntimeError('Working disk reserve reached')
    marker = None
    path = RUN / 'pause'
    with (RUN / 'cohort.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if unit_state()['ActiveState'] not in ('inactive', 'failed'):
            raise RuntimeError('Another production invocation is active')
        if paused is not None:
            raw = path.read_bytes()
            if digest(raw) != paused:
                raise RuntimeError('Pause changed while waiting')
            marker = directory / f'pause-{action["id"]}.json'
            remember(directory, action, 'probe-claimed')
            path.replace(marker)
            if digest(marker.read_bytes()) != paused:
                if not path.exists():
                    os.link(marker, path)
                raise RuntimeError('Pause changed while claiming the retry')
        elif path.exists():
            raise RuntimeError('Production remains paused')
    try:
        check_stop(since)
        started = time.time()
        command(str(prod.HERE / 'launch-production.sh'), '--checkpoint', '--workers', str(workers), *keys)
        state = unit_state()
        if not re.fullmatch('[0-9a-f]{32}', state['InvocationID']) or state['ActiveState'] not in ('activating', 'active'):
            raise RuntimeError('The new production invocation could not be confirmed')
    except Exception:
        if marker and not path.exists() and unit_state()['ActiveState'] in ('inactive', 'failed'):
            os.link(marker, path)
        raise
    remember(directory, {'invocation': state['InvocationID'], 'keys': keys}, 'production-launched')
    return state['InvocationID'], started


def supervise(invocation):
    state = unit_state()
    if state['InvocationID'] != invocation or state['ActiveState'] != 'active':
        raise RuntimeError('Attach to an active E-0450 production invocation')
    cohort_path = RUN / 'active-cohort.json'
    cohort = prod.read(cohort_path)
    catalog = prod.read(prod.TOOLS / 'looks.json')
    authorized = set(key for key, row in catalog.items() if not row['legacyKey'])
    keys = cohort['selected']
    if not keys or len(keys) != len(set(keys)) or not set(keys) <= authorized or len(authorized) != 1261:
        raise RuntimeError('The active cohort is not part of the finite E-0450 catalog')
    if (RUN / 'pause').exists():
        raise RuntimeError('Production already has an operator hold')
    directory = RUN / 'limit-monitor' / invocation
    directory.mkdir(parents=True, exist_ok=True)
    snapshot = directory / 'cohort.json'
    if snapshot.exists():
        if prod.read(snapshot) != cohort or any(path.name != snapshot.name for path in directory.iterdir()):
            raise RuntimeError('The captured invocation already has a continuation record')
    else:
        prod.marker(snapshot, cohort)
    print(f'Watching E-0450 invocation {invocation} for {len(keys)} selected looks.', flush=True)
    pending = {}
    attempted = {}
    current = keys
    floor_ns = cohort_path.stat().st_mtime_ns
    since = floor_ns / 1e9
    probe = False

    while True:
        wait_for_invocation(invocation, since)
        result_path = RUN / 'last-cohort.json'
        result = prod.read(result_path)
        if result_path.stat().st_mtime_ns < floor_ns or result.get('selected') != current or result.get('stop_requested'):
            raise RuntimeError('No completed cohort receipt for the watched invocation')
        pause_path = RUN / 'pause'
        installed = prod.read(prod.TOOLS / 'installed.json')
        for key in current:
            outcome = result['outcomes'].get(key)
            if outcome == 'paused' or key in installed:
                continue
            record = prod.read(RUN / key / 'result.json', {})
            if record.get('reason') in ART_HOLDS:
                pending.pop(key, None)
                continue
            refusal = evidence(key, floor_ns)
            if not refusal or refusal['retry'] <= attempted.get(key, 0):
                raise RuntimeError(f'An ambiguous or non-advancing error needs review: {key}')
            pending[key] = refusal
            prod.marker(directory / f'refusal-{refusal["id"]}.json', refusal)
        if pause_path.exists():
            raw = pause_path.read_bytes()
            pause = json.loads(raw)
            if pause.get('reason') != 'provider usage or worker lock hold' or pause.get('look') not in pending:
                raise RuntimeError('Production has a non-image-quota or manual hold')
            pause_hash = digest(raw)
        elif not probe:
            if any(value == 'paused' for value in result['outcomes'].values()):
                raise RuntimeError('The cohort stopped early without a confirmed quota pause')
            return
        else:
            pause_hash = None

        if pending:
            chosen = min(pending.values(), key=lambda item: item['retry'])
            while time.time() < chosen['retry']:
                check_stop(since)
                if pause_hash is not None and (not pause_path.exists() or digest(pause_path.read_bytes()) != pause_hash):
                    raise RuntimeError('Pause changed while waiting for the reset')
                if unit_state()['ActiveState'] not in ('inactive', 'failed'):
                    raise RuntimeError('Another production invocation started while waiting')
                STOP.wait(min(30, max(0, chosen['retry'] - time.time())))
            key = chosen['key']
            current = [key]
            last_evidence = evidence(key, 0)
            if last_evidence != chosen:
                raise RuntimeError(f'The confirmed refusal changed before retry: {key}')
            invocation, since = launch(directory, current, 1, since, pause_hash, chosen)
            attempted[key] = chosen['retry']
            pending.pop(key)
            probe = True
        else:
            current = [key for key in keys if key not in installed and not (RUN / key / 'result.json').exists()]
            if not current:
                return
            invocation, since = launch(directory, current, cohort['workers'], since)
            probe = False
        floor_ns = int(since * 1e9)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('invocation')
    args = parser.parse_args()
    if not re.fullmatch('[0-9a-f]{32}', args.invocation):
        parser.error('Invalid systemd invocation ID')
    signal.signal(signal.SIGTERM, lambda *_: STOP.set())
    signal.signal(signal.SIGINT, lambda *_: STOP.set())
    with (RUN / 'limit-monitor.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            supervise(args.invocation)
        except (RuntimeError, OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
            print(f'Limit monitor halted: {error}', flush=True)
            return 75
    print('Limit monitor finished its captured cohort.', flush=True)
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
