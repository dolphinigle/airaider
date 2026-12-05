"""Run a finite, resumable cohort of offline merc looks on the Codex subscription."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
import json
import os
from pathlib import Path
import random
import re
import shutil
import signal
import subprocess
from tempfile import NamedTemporaryFile, TemporaryDirectory
from threading import Event
import time

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / 'v6/tools/merc-looks'
RUN = (HERE / 'raw/draws').resolve()
CANONICAL = Path.home() / 'airaider-assets/v6/merc-looks'
ENV = {key: value for key, value in os.environ.items()
       if key not in {'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID'}}
ENV.update(OPENBLAS_NUM_THREADS='1', OMP_NUM_THREADS='1')
PYTHON = os.environ.get('PYTHON', 'python3')
PREPARED = ('spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')
RESERVE = 2 * 1024**3
PAIR_BUDGET = 8 * 1024**2
STOP = Event()
STOP_REQUESTED = Event()
PROVIDER_LIMIT = re.compile(
    r'usage limit|rate limit|usage_limit|rate_limit|quota exceeded|credits exhausted|too many requests',
    re.IGNORECASE,
)


def read(path, default=None):
    if default is not None and not path.is_file():
        return default
    return json.loads(path.read_text())


def marker(path, value):
    with NamedTemporaryFile('w', dir=path.parent, prefix=f'.{path.name}.', delete=False) as temp:
        json.dump(value, temp, indent=2)
        temp.write('\n')
        temp.flush()
        os.fsync(temp.fileno())
    Path(temp.name).replace(path)


def pause(reason, key=None):
    STOP.set()
    if not (RUN / 'pause').exists():
        marker(RUN / 'pause', {'reason': reason, 'look': key})


def request_stop(_signal, _frame):
    STOP_REQUESTED.set()
    STOP.set()


def sources(work):
    def fingerprint(name):
        info = (work / name).stat()
        return [info.st_ino, info.st_size, info.st_mtime_ns]
    return {name: fingerprint(name) for name in ('splash.png', 'sheet.png', 'spec.json')}


def free_space():
    return shutil.disk_usage(RUN).free


def run_phase(work, name, command):
    log_path = work / f'{name}.log'
    with log_path.open('a+') as log:
        log.write(f'\n--- {time.strftime("%Y-%m-%d %H:%M:%S %z")} ---\n')
        log.flush()
        start = log.tell()
        with TemporaryDirectory(prefix='airaider-merc-phase-') as temp:
            env = {**ENV, 'TMPDIR': temp}
            with subprocess.Popen(command, cwd=REPO, env=env, stdout=log, stderr=subprocess.STDOUT,
                                  start_new_session=True) as process:
                try:
                    code = process.wait(timeout=1200 if name in ('draw', 'height-and-fx') else 600)
                except subprocess.TimeoutExpired:
                    os.killpg(process.pid, signal.SIGKILL)
                    process.wait()
                    log.write('Local subprocess timeout; recover any completed artifacts before retrying.\n')
                    log.flush()
                    code = 124
        log.seek(start)
        return code, log.read()


def hold(key, work, stage, code, reason, halt=False):
    marker(work / 'result.json', {'look': key, 'stage': stage, 'returncode': code, 'reason': reason})
    if halt:
        pause(reason, key)
    return key, f'{stage}: {reason}'


def run_look(key, workers):
    if STOP.is_set() or (RUN / 'pause').exists():
        return key, 'paused'
    work = RUN / key
    work.mkdir(exist_ok=True, parents=True)
    with (work / 'process.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return key, 'already working'
        if key in read(TOOLS / 'installed.json'):
            return key, 'installed'
        if STOP.is_set() or (RUN / 'pause').exists():
            return key, 'paused'
        if free_space() < RESERVE + workers * PAIR_BUDGET:
            pause('working reserve reached', key)
            return key, 'paused for disk capacity'

        phases = []
        if not all((work / part).is_file() for part in PREPARED):
            if any(work.glob('*.attempt')) or any((work / part).exists() for part in ('sheet.png', 'splash.png')):
                return hold(key, work, 'prepare', 1, 'prepared inputs incomplete after drawing started', halt=True)
            phases.append(('prepare', [REPO / 'v5/node_modules/.bin/tsx', TOOLS / 'prepare.ts', key, work]))
        operator = HERE / 'draw-pair.sh'
        # Bash parses a pathname incrementally. Pass a complete snapshot so
        # changes to the producer script cannot alter an in-flight draw.
        phases.extend([
            ('draw', ['bash', '-c', operator.read_text(), operator, work]),
            ('cut', [PYTHON, TOOLS / 'cut.py', work]),
            ('height-and-fx', [PYTHON, TOOLS / 'cut.py', work, '--vision']),
            ('review', [PYTHON, TOOLS / 'review.py', work]),
            ('publish', [PYTHON, TOOLS / 'install.py', '--install-look', key, work]),
        ])

        checkpoint_path = work / 'checkpoint.json'
        checkpoint = read(checkpoint_path, {})
        for name, command in phases:
            if STOP.is_set() or (RUN / 'pause').exists():
                return key, 'paused'
            if name == 'draw' and free_space() < RESERVE + workers * PAIR_BUDGET:
                pause('working reserve reached', key)
                return key, 'paused for disk capacity'

            fingerprints = None if name in ('prepare', 'draw') else sources(work)
            if name in ('cut', 'height-and-fx', 'review') and checkpoint.get('sources') == fingerprints:
                if name in checkpoint['completed']:
                    continue
            if name == 'cut':
                checkpoint = {'sources': fingerprints, 'completed': []}
                marker(checkpoint_path, checkpoint)
            try:
                code, output = run_phase(work, name, command)
            except OSError as error:
                return hold(key, work, name, 1, str(error), halt=True)
            if code:
                if name == 'draw':
                    if code == 65:
                        return hold(key, work, name, code, 'source alpha or moderation hold')
                    reason = 'provider usage or worker lock hold' if code == 75 else 'draw outcome needs recovery'
                    return hold(key, work, name, code, reason, halt=True)
                if name == 'publish' and code == os.EX_DATAERR:
                    return hold(key, work, name, code, 'delivered cutout alpha needs review')
                if PROVIDER_LIMIT.search(output):
                    return hold(key, work, name, code, 'provider usage limit', halt=True)
                if name in ('cut', 'height-and-fx') and (work / 'report.json').is_file():
                    report = read(work / 'report.json')
                    if report.get('checks', {}).get('flags'):
                        return hold(key, work, name, code, 'art checks rejected the cut')
                if name == 'cut' and code in (1, 2, 4) and any(message in output for message in (
                        'interior separators', 'Separators outside expected slots', 'needs a transparent canvas',
                        'needs an alpha channel',
                        'the idle cell is empty', 'cells found,')):
                    return hold(key, work, name, code, 'native art layout needs review')
                if name == 'review' and (work / 'review.json').is_file():
                    return hold(key, work, name, code, 'visual review rejected the cut')
                return hold(key, work, name, code, 'required production step failed', halt=True)
            if name in ('cut', 'height-and-fx', 'review'):
                checkpoint['completed'].append(name)
                marker(checkpoint_path, checkpoint)
        marker(work / 'result.json', {'look': key, 'stage': 'installed'})
        return key, 'installed'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('look', nargs='*', help='Process these known fresh looks, including prior technical holds')
    parser.add_argument('--limit', type=int, help='Process at most this many looks from the current queue')
    parser.add_argument('--workers', type=int, default=2)
    args = parser.parse_args()
    if args.workers not in (1, 2, 3) or (args.limit is not None and args.limit < 1) or (args.look and args.limit):
        parser.error('Choose one to three workers and either an explicit cohort or a positive queue limit.')

    RUN.mkdir(exist_ok=True, parents=True)
    looks = read(TOOLS / 'looks.json')
    fresh = [key for key, row in looks.items() if not row['legacyKey']]
    installed = read(TOOLS / 'installed.json')
    outstanding = [key for key in fresh if key not in installed and not (RUN / key / 'result.json').exists()]
    if not args.look and args.limit is None:
        ready = sum(key in installed for key in fresh)
        splashes = sum((RUN / key / 'splash.png').is_file() for key in fresh)
        sheets = sum((RUN / key / 'sheet.png').is_file() for key in fresh)
        replacements = {path.parents[2].relative_to(RUN).as_posix()
                        for path in RUN.glob('*/*/repair/*/replacement.png')}
        repaired = {path.parents[2].relative_to(RUN).as_posix()
                    for path in RUN.glob('*/*/repair/*/approved.json')}
        repaired.update(path.parents[1].relative_to(RUN).as_posix()
                        for path in RUN.glob('*/*/repair/approved.json'))
        print(json.dumps(dict(planned=len(looks), installed=len(installed),
                              stock_installed=len(installed) - ready, fresh_installed=ready,
                              planned_fresh=len(fresh), sources_drawn=splashes + sheets,
                              targeted_edit_sources=len(replacements),
                              targeted_edits_installed=len(repaired.intersection(installed)),
                              source_draws_remaining=2 * len(fresh) - splashes - sheets,
                              attempted_holds=len(fresh) - ready - len(outstanding),
                              queue_remaining=len(outstanding), paused=(RUN / 'pause').exists(),
                              free_bytes=free_space(), pair_budget_bytes=PAIR_BUDGET,
                              reserve_bytes=RESERVE)))
        return 0

    signal.signal(signal.SIGTERM, request_stop)
    signal.signal(signal.SIGINT, request_stop)
    random.Random(450).shuffle(outstanding)
    selected = list(dict.fromkeys(args.look)) or outstanding[:args.limit]
    if any(key not in fresh for key in selected):
        parser.error('Use known fresh look IDs.')

    with (RUN / 'cohort.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            parser.exit(75, 'A production cohort is already running.\n')
        if (RUN / 'pause').exists():
            parser.exit(75, f'Production paused. See {RUN / "pause"}.\n')
        pending = sum(key not in installed for key in selected)
        canonical = next(path for path in (CANONICAL, *CANONICAL.parents) if path.is_dir())
        if RUN.stat().st_dev != canonical.stat().st_dev:
            parser.exit(75, 'The run and installed art must share a filesystem for the cohort budget.\n')
        if pending and free_space() < RESERVE + PAIR_BUDGET * min(pending, args.workers):
            parser.exit(75, 'This cohort needs space for its active workers plus the working reserve.\n')
        marker(RUN / 'active-cohort.json', {'selected': selected, 'workers': args.workers})
        outcomes = {}
        with ThreadPoolExecutor(max_workers=args.workers) as executor:
            for key, outcome in executor.map(lambda key: run_look(key, args.workers), selected):
                outcomes[key] = outcome
                if outcome != 'paused':
                    print(key, outcome, flush=True)
        marker(RUN / 'last-cohort.json', {'selected': selected, 'outcomes': outcomes,
                                          'free_bytes': free_space(), 'stop_requested': STOP_REQUESTED.is_set()})
        (RUN / 'active-cohort.json').unlink(missing_ok=True)
        return 75 if STOP.is_set() else 0


if __name__ == '__main__':
    raise SystemExit(main())
