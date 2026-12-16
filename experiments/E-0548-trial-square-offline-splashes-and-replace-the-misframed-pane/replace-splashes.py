"""Replace the E-0547 standalone splash panels with one subscription edit per look."""

import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
import csv
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
import importlib.util
import json
import os
from pathlib import Path
import re
import shutil
import signal
import subprocess
from tempfile import NamedTemporaryFile
from threading import Event, Lock
from time import time

from PIL import Image


HERE = Path(__file__).resolve().parent
RUN = (HERE / 'raw/replacements').resolve()
ORIGINALS = HERE / 'raw/originals'
EXPERIMENTS = HERE.parent
AFFECTED = next(EXPERIMENTS.glob('E-0547-*/affected.csv'))
MODEL = 'gpt-6.2-sol'
SLOTS = 4
LOOK = re.compile(r'[a-z]+-(?:man|woman)/[a-z0-9-]+')
PROMPT = (
    'Expand this painted character splash horizontally on both sides into one opaque 1152 × 1536 '
    'pixel panel, aspect ratio 3:4. Continue the existing scene naturally to every edge. Keep the same '
    'character, face, clothing, lighting, paint style and pose. Show the full figure, including feet and '
    'held gear, with clear space around the silhouette.\n'
)
SESSION = re.compile(r'^session id: ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$', re.M)


def load(number, name):
    path = next(EXPERIMENTS.glob(f'E-{number}-*/{name}.py'))
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def digest(path):
    with path.open('rb') as source:
        return sha256(source.read()).hexdigest()


def read(path):
    try:
        return json.loads(path.read_text())
    except FileNotFoundError:
        return None


def write(path, row):
    with NamedTemporaryFile(mode='w', dir=path.parent, delete=False) as temp:
        staged = Path(temp.name)
        try:
            json.dump(row, temp, indent=2)
            temp.write('\n')
            temp.flush()
            os.fsync(temp.fileno())
            staged.replace(path)
            descriptor = os.open(path.parent, os.O_DIRECTORY)
            try:
                os.fsync(descriptor)
            finally:
                os.close(descriptor)
        finally:
            staged.unlink(missing_ok=True)


@contextmanager
def queue_lock():
    RUN.mkdir(parents=True, exist_ok=True)
    with (RUN / '.queue.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield


def cohort():
    with AFFECTED.open(newline='') as source:
        reader = csv.DictReader(source)
        rows = [(r['look'], (int(r['width']), int(r['height']))) for r in reader]
    if len(rows) != 405 or len(dict(rows)) != len(rows) or any(not LOOK.fullmatch(k) for k, _ in rows):
        raise ValueError('The affected roster changed or contains invalid keys')
    return dict(rows)


def environment():
    env = {key: value for key, value in os.environ.items() if key not in {
        'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'OPENAI_API_BASE', 'CODEX_THREAD_ID',
    }}
    binary = env.get('CODEX_BIN') or shutil.which('codex', path=env.get('PATH'))
    if not binary or not os.access(binary, os.X_OK):
        raise ValueError('No executable Codex subscription CLI in CODEX_BIN or PATH')
    env['CODEX_BIN'] = binary
    return env


def meter(env):
    quota = load('0499', 'merc_quota')
    observed = quota.read_quota(env)
    reset = observed.get('resets_at', 0)
    if not isinstance(reset, int) or reset <= time() or observed.get('ordinary_usage_allowed') is not True:
        raise ValueError('The current weekly subscription allowance could not be verified')
    return observed


def active_pause(observed):
    for state in ('access', 'daily', 'weekly'):
        saved = read(RUN / f'pause-{state}.json')
        if saved is None:
            continue
        if state == 'access' or time() < saved['after']:
            if state != 'weekly' or saved['weekly_reset'] == observed['resets_at']:
                return saved
    if observed['used_percent'] >= 100:
        return {'state': 'weekly', 'after': observed['resets_at'] + 60, 'weekly_reset': observed['resets_at']}
    return None


def image_properties(path, expected_format):
    with Image.open(path) as image:
        image.load()
        if image.format != expected_format or image.convert('RGBA').getchannel('A').getextrema() != (255, 255):
            raise ValueError(f'{path.name} must be an opaque {expected_format}')
        return image.size


def publish_file(directory, generated, new_size):
    target = directory / 'u-splash.webp'
    with Image.open(generated) as image:
        rgb = image.convert('RGB')
        if target.exists():
            with Image.open(target) as existing:
                if (existing.size != new_size or existing.format != 'WEBP'
                        or existing.mode != 'RGB' or existing.tobytes() != rgb.tobytes()):
                    raise ValueError('Existing ready WebP does not match the saved PNG')
        else:
            with NamedTemporaryFile(dir=directory) as temp:
                rgb.save(temp, format='WEBP', lossless=True, method=4, exact=True)
                temp.flush()
                os.fsync(temp.fileno())
                os.link(temp.name, target)
    return digest(target)


def cached_native(directory, session):
    if session is None:
        return None
    roots = {Path.home() / '.codex', Path(os.environ.get('CODEX_HOME', Path.home() / '.codex'))}
    candidates = {
        source.resolve() for root in roots
        for source in (root / 'generated_images' / session).glob('exec-*.png')
        if source.is_file() and not source.is_symlink()
    }
    if len(candidates) > 1:
        raise ValueError(f'{directory.name} generated multiple native candidates')
    return next(iter(candidates), None)


def completed(directory, key, size, expected_original):
    request_file = directory / 'request.json'
    request = read(request_file)
    original = directory / 'original.webp'
    if (request['look'] != key or request['model'] != MODEL or request['reasoning'] != 'low'
            or request['original_sha256'] != digest(original)
            or request['prompt_sha256'] != digest(directory / 'prompt.txt')
            or (directory / 'prompt.txt').read_text() != PROMPT
            or image_properties(original, 'WEBP') != size
            or expected_original.is_file() and digest(expected_original) != request['original_sha256']):
        raise ValueError(f'{key} has a mismatched source or request')
    result_file = directory / 'receipt.json'
    saved = read(result_file)
    generated = directory / 'generated.png'
    if saved:
        if (saved['request_sha256'] != digest(request_file)
                or saved.get('generated_sha256') != (digest(generated) if generated.is_file() else None)
                or (saved['state'] == 'ready' and saved['ready_sha256'] != digest(directory / 'u-splash.webp'))):
            raise ValueError(f'{key} has a mismatched completed receipt')
        return saved
    log = directory / 'worker.log'
    report = directory / 'worker.txt'
    exit_marker = directory / 'exit-code'
    outcome = {'look': key, 'request_sha256': digest(request_file),
               'original_sha256': request['original_sha256'], 'original_size': size,
               'worker_sha256': {path.name: digest(path) for path in (log, report, exit_marker)
                                 if path.is_file()}}
    if not exit_marker.is_file():
        return {**outcome, 'state': 'unresolved', 'reason': 'Prior request lacks an exit receipt'}
    outcome['returncode'] = int(exit_marker.read_text())
    text = log.read_text(errors='replace') if log.is_file() else ''
    sessions = SESSION.findall(text)
    if len(sessions) == 1:
        outcome['session'] = sessions[0]

    try:
        cached = cached_native(directory, outcome.get('session'))
        if cached and not generated.exists():
            with NamedTemporaryFile(dir=directory) as temp, cached.open('rb') as source:
                shutil.copyfileobj(source, temp)
                temp.flush()
                os.fsync(temp.fileno())
                os.link(temp.name, generated)
        if cached and digest(cached) != digest(generated):
            raise ValueError('Saved image differs from the native image in the recorded session')
    except (OSError, ValueError) as error:
        outcome.update(state='held', reason=str(error))
        if generated.is_file():
            outcome['generated_sha256'] = digest(generated)
        write(result_file, outcome)
        return outcome

    if generated.is_file():
        outcome['generated_sha256'] = digest(generated)
        try:
            if cached is None:
                raise ValueError('Saved image has no matching native file in the recorded session')
            outcome['native_cache_name'] = cached.name
            width, height = image_properties(generated, 'PNG')
            outcome['generated_size'] = [width, height]
            if not 0.95 <= (width / height) / (3 / 4) <= 1.05:
                raise ValueError('Native aspect differs from 3:4 by more than 5%')
            if width * height < size[0] * size[1]:
                raise ValueError('Native panel has fewer pixels than the original')
            outcome['ready_sha256'] = publish_file(directory, generated, (width, height))
            outcome['state'] = 'ready'
        except (OSError, ValueError) as error:
            outcome.update(state='held', reason=str(error))
    elif outcome['returncode'] == 124:
        outcome.update(state='held', reason='Subscription worker timed out with no saved source')
    elif 'error=image generation failed: http 429' in text:
        try:
            receipts = load('0499', 'merc_receipts')
            outcome['reset_epoch'] = receipts.reset_from_tool(text, receipts.epoch(request['at']), time())[0]
            outcome.update(state='daily', reason='Official image-tool refusal')
        except (KeyError, TypeError, ValueError):
            outcome.update(state='access', reason='Image quota refusal without a verified daily reset')
    elif 'You’ve hit your usage limit.' in text or 'You\'ve hit your usage limit.' in text:
        outcome.update(state='weekly', reason='Explicit account usage-limit refusal')
    elif 'moderation_blocked' in text:
        outcome.update(state='held', reason='Provider moderation refusal')
    elif not sessions or re.search(r'authentication failed|not logged in|http 401\b', text, re.I):
        outcome.update(state='access', reason='Subscription startup or authentication failed')
    else:
        outcome.update(state='held', reason='The prior request produced no admitted local source')
    write(result_file, outcome)
    return outcome


def create_request(directory, key, original, env, before_launch, quota):
    reference = directory / 'original.webp'
    if reference.exists():
        if digest(reference) != digest(original):
            raise ValueError(f'{key} already has different preserved source bytes')
    else:
        with NamedTemporaryFile(dir=directory) as temp:
            with original.open('rb') as source:
                shutil.copyfileobj(source, temp)
            temp.flush()
            os.fsync(temp.fileno())
            os.link(temp.name, reference)
    prompt = directory / 'prompt.txt'
    prompt.write_text(PROMPT)
    brief = (
        'Use the built-in Codex image tool exactly once on the ChatGPT subscription to edit the '
        f'attached original WebP. Pass "{reference}" as the sole absolute referenced_image_paths '
        f'entry, with transparent_background false. Read "{prompt}" verbatim as the image prompt. '
        f'Copy the unmodified returned PNG from output_hint to "{directory / "generated.png"}". '
        'Report the saved path or exact provider error.'
    )
    cmd = [
        env['CODEX_BIN'], 'exec', '--ignore-user-config', '--ignore-rules', '--skip-git-repo-check',
        '--ephemeral', '--enable', 'code_mode', '--enable', 'image_generation', '-m', MODEL,
        '-c', 'model_reasoning_effort="low"', '-c', 'forced_login_method="chatgpt"',
        '-c', 'model_provider="openai"', '-s', 'danger-full-access',
        '--image', str(reference), '--', brief,
    ]
    lock, paused = before_launch
    with lock:
        if paused.is_set() or time() >= quota['resets_at']:
            return False
        write(directory / 'request.json', {
            'look': key, 'model': MODEL, 'reasoning': 'low',
            'at': datetime.now(timezone.utc).isoformat(), 'weekly_reset': quota['resets_at'],
            'original_sha256': digest(reference), 'prompt_sha256': digest(prompt), 'brief': brief,
        })
        with (directory / 'worker.txt').open('xb') as report, (directory / 'worker.log').open('xb') as log:
            process = subprocess.Popen(cmd, cwd=directory, env=env, stdin=subprocess.DEVNULL,
                                       stdout=report, stderr=log, start_new_session=True)
    try:
        exit_code = process.wait(timeout=1200)
    except subprocess.TimeoutExpired:
        try:
            os.killpg(process.pid, signal.SIGKILL)
        except ProcessLookupError:
            pass
        process.wait()
        exit_code = 124
    for name in ('worker.txt', 'worker.log'):
        with (directory / name).open('rb') as stream:
            os.fsync(stream.fileno())
    write(directory / 'exit-code', exit_code)
    return True


def run(keys, env, quota):
    stop = Event()
    lock = Lock()

    def pause_for(key, result, request):
        state = result['state']
        after = result.get('reset_epoch', request.get('weekly_reset', 0)) + 60
        with lock:
            if (state == 'daily' and time() >= after
                    or state == 'weekly' and request.get('weekly_reset') != quota['resets_at']):
                return
            stop.set()
            pause_file = RUN / f'pause-{state}.json'
            previous = read(pause_file)
            if previous is None or after > previous['after']:
                write(pause_file, {'state': state, 'after': after,
                                   'weekly_reset': quota['resets_at'], 'look': key,
                                   'reason': result['reason']})

    def process(key, size, *, dispatch):
        directory = RUN / key
        request_path = directory / 'request.json'
        original = ORIGINALS / f'{key}-splash.webp'
        if dispatch:
            if image_properties(original, 'WEBP') != size:
                raise ValueError(f'{key} preserved source size differs from the affected roster')
            directory.mkdir(parents=True, exist_ok=True)
            if any(path.name not in {'original.webp', 'prompt.txt'} for path in directory.iterdir()):
                raise ValueError(f'{key} has unresolved work without its original request receipt')
            if not create_request(directory, key, original, env, (lock, stop), quota):
                return 'waiting'
        result = completed(directory, key, size, original)
        state = result['state']
        print(f'{key} {state}' + (f' ({result["reason"]})' if 'reason' in result else ''), flush=True)
        if state in ('daily', 'weekly', 'access'):
            pause_for(key, result, read(request_path))
        return state

    remaining = []
    for key, size in keys.items():
        if (RUN / key / 'request.json').exists():
            process(key, size, dispatch=False)
        else:
            remaining.append((key, size))
    totals = Counter()

    def shard(rows):
        for key, size in rows:
            if stop.is_set():
                return
            try:
                state = process(key, size, dispatch=True)
            except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
                state = 'unresolved'
                print(f'{key} {state} ({error})', flush=True)
            with lock:
                totals[state] += 1

    with ThreadPoolExecutor(max_workers=SLOTS) as pool:
        tasks = [pool.submit(shard, remaining[slot::SLOTS]) for slot in range(min(len(remaining), SLOTS))]
        for task in tasks:
            task.result()
    print(json.dumps(dict(totals), sort_keys=True))


def main(args):
    rows = cohort()
    if args.look:
        rows = {args.look: rows[args.look]}
    with queue_lock():
        if args.run:
            env = environment()
            quota = meter(env)
            paused = active_pause(quota)
            if paused:
                print(json.dumps(paused))
                return
            run(rows, env, quota)
            return
        totals = Counter()
        for key, size in rows.items():
            directory = RUN / key
            if (directory / 'request.json').is_file():
                result = completed(directory, key, size, ORIGINALS / f'{key}-splash.webp')
                totals[result['state']] += 1
                if args.look:
                    print(json.dumps(result, indent=2))
            else:
                totals['untouched'] += 1
        print(json.dumps(dict(totals), sort_keys=True))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--look', help='Restrict the operation to one exact affected ID')
    parser.add_argument('--run', action='store_true', help='Launch subscription edits for untouched looks')
    try:
        main(parser.parse_args())
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as error:
        parser.exit(1, f'Stopped: {error}\n')
