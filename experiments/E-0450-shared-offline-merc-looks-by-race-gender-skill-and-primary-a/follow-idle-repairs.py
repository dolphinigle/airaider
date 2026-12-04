"""Process strict isolated idle-B repairs in one captured E-0450 invocation."""
import argparse
import fcntl
import importlib.util
import json
from pathlib import Path
import re
import shutil
import signal
import subprocess
import sys
from threading import Event

HERE = Path(__file__).resolve().parent
FINDER_SPEC = importlib.util.spec_from_file_location('idle_candidates', HERE / 'find-idle-repairs.py')
FINDER = importlib.util.module_from_spec(FINDER_SPEC)
FINDER_SPEC.loader.exec_module(FINDER)
RUN = FINDER.RUN
UNIT = 'airaider-e0450-production.service'
STOP = Event()


def state():
    output = subprocess.run(
        ['systemctl', '--user', 'show', UNIT, '-p', 'InvocationID', '-p', 'ActiveState'],
        check=True, text=True, capture_output=True,
    ).stdout
    return dict(line.split('=', 1) for line in output.splitlines() if '=' in line)


def active(invocation):
    if STOP.is_set() or (RUN / 'repair.stop').exists() or (RUN / 'pause').exists():
        return False
    unit = state()
    return unit.get('InvocationID') == invocation and unit.get('ActiveState') == 'active'


def direction(candidate):
    key = candidate['look']
    plan = HERE / 'raw/repair-triage/plans' / f'{key}.json'
    if plan.is_file():
        entry = FINDER.read(plan)
        if entry.get('status') != 'ready' or entry.get('roles') != ['idle-b'] or entry.get('look') != key:
            return None
        expected = entry.get('baseline', {}).get('sha256', {}).get('review.json')
        if expected and expected != candidate['review_sha256']:
            return None
        return entry['edits']['idle-b']
    return (
        f'Raise and visibly bend the tool arm into a distinct ready stance. Preserve the exact {candidate["gear"]} '
        'and its original grip; keep the same adult silhouette, face, outfit and both feet planted.'
    )


def draw(work, candidate, edit):
    scope = work / 'repair/idle-b'
    completed = subprocess.run(
        [sys.executable, str(HERE / 'draw-repair.py'), candidate['look'], '--pose', f'idle-b={edit}', '--draw'],
        cwd=FINDER.REPO, check=False,
    )
    receipt = scope / 'receipt.json'
    if not receipt.is_file():
        raise RuntimeError(f'{candidate["look"]}: missing native receipt after edit')
    result = FINDER.read(receipt)
    if completed.returncode == 0 and result.get('status') == 'native-ready':
        return scope
    if result.get('status') in ('moderation-hold', 'native-needs-review'):
        print(f'{candidate["look"]}: {result["status"]}', flush=True)
        return None
    raise RuntimeError(f'{candidate["look"]}: draw paused for {result.get("status", "unknown status")}')


def assemble(work, scope):
    status = subprocess.run(
        [sys.executable, str(FINDER.TOOLS / 'repair.py'), str(work), str(scope / 'replacement.png'), '--install'],
        cwd=FINDER.REPO, check=False,
    )
    result = scope / 'assembled/repair-result.json'
    if not result.is_file():
        raise RuntimeError(f'{work.name}: registration, effects or provider step needs attention')
    final = FINDER.read(result)
    if status.returncode and final.get('stage') == 'calibrated geometry' and final.get('approved') is False:
        print(f'{final["look"]}: held at calibrated geometry ({final["reason"]})', flush=True)
        return
    if status.returncode:
        review = scope / 'assembled/review.json'
        if final.get('stage') != 'delivered review' or not review.is_file():
            raise RuntimeError(f'{work.name}: delivered review or publication needs attention')
        scored = FINDER.read(review)
        if scored.get('ok') is not False or not (
            scored.get('gate') == 'near-duplicate pairs'
            or scored.get('model') == 'gpt-6-luna' and all(field in scored for field in FINDER.REVIEW_FIELDS)
        ):
            raise RuntimeError(f'{work.name}: delivered review lacks a complete receipt')
    print(f'{final["look"]}: {"installed" if final.get("installed") else "held after delivered review"}', flush=True)


def follow(invocation):
    if not active(invocation):
        raise RuntimeError('The chosen E-0450 production invocation is inactive or paused')
    source = FINDER.read(RUN / 'active-cohort.json')['selected']
    models = FINDER.read(FINDER.TOOLS / 'looks.json')
    fresh = {key for key, row in models.items() if not row['legacyKey']}
    if not source or len(fresh) != 1261 or not set(source) <= fresh:
        raise RuntimeError('The chosen cohort does not match the finite E-0450 catalog')
    selected = tuple(dict.fromkeys(source))
    print(f'Following {invocation} for idle-only repairs across {len(selected)} selected looks.', flush=True)
    while active(invocation):
        installed = FINDER.read(FINDER.TOOLS / 'installed.json')
        for key in selected:
            work = RUN / key
            if key in installed or not (work / 'result.json').is_file() or not (work / 'review.json').is_file():
                continue
            try:
                candidate = FINDER.candidate(work, installed)
            except (OSError, ValueError, KeyError, TypeError):
                continue
            if not candidate or not (edit := direction(candidate)):
                continue
            if not active(invocation):
                return
            if shutil.disk_usage(RUN).free < 2 * 1024**3 + 8 * 1024**2:
                raise RuntimeError('The working disk reserve was reached')
            with (work / 'process.lock').open('a') as lock:
                try:
                    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    continue
                if FINDER.candidate(work, FINDER.read(FINDER.TOOLS / 'installed.json')) != candidate:
                    continue
                scope = draw(work, candidate, edit)
                if scope and active(invocation):
                    assemble(work, scope)
        STOP.wait(45)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('invocation', help='Active E-0450 production service InvocationID')
    args = parser.parse_args()
    if not re.fullmatch('[0-9a-f]{32}', args.invocation):
        parser.error('Invalid production invocation ID')
    signal.signal(signal.SIGINT, lambda *_: STOP.set())
    signal.signal(signal.SIGTERM, lambda *_: STOP.set())
    with (RUN / 'idle-repair-lane.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            follow(args.invocation)
        except (OSError, ValueError, KeyError, RuntimeError, subprocess.SubprocessError) as error:
            print(f'Idle repair lane halted: {error}', file=sys.stderr, flush=True)
            return 75
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
