"""Requeue the receipt-proved Dec 16 weekly refusals under the active E-0536 controller."""

import argparse
from contextlib import ExitStack
from datetime import datetime
import fcntl
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess
from time import time


HERE = Path(__file__).resolve().parent
RUN = (HERE / 'raw/recovery-v1').resolve()
WORK = RUN / 'work'
ARCHIVE = RUN / 'weekly-refusals-20261216'
ROSTER = HERE / 'weekly-refusal-20261216.json'
CAPTURE = '645efc0862d042c68ceab42a9060fdd4b43ff05109a2de581491cbaccdad90e6'
STATUS = '1439fc9a27a1eb4e4773bb87a0534718cd4b649ace68762b9295d5acefb97414'
UNIT = 'airaider-e0536-recovery.service'
INSTANCE = {
    'MainPID': '692472', 'NRestarts': '0', 'ActiveState': 'active',
    'ExecMainStartTimestampMonotonic': '3006700201333',
    'InvocationID': '6934671d1fc148c2a0c476b5c445cdc8',
}
MIXED = 'merc/wolfkin-man/draconic-5'
MODEL = 'gpt-6.2-sol'
INPUTS = {'spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png'}
SHEET_FILES = {'sheet-worker.log', 'sheet-worker.txt', 'sheet.attempt'}
FILES = INPUTS | SHEET_FILES | {
    'prepared.json', 'recovery.json', 'result.json', 'splash.png', 'splash.attempt',
    'splash-request.json', 'splash-outcome.json', 'splash-worker.log', 'splash-worker.txt',
    'sheet-request.json', 'sheet-outcome.json', 'draw.log', 'draw.lock',
}
SESSION = re.compile(r'^session id: ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$', re.M)
REFUSAL = ('ERROR: You’ve hit your usage limit. Visit https://chatgpt.com/settings/usage '
           'to purchase more credits or try again at Dec 22nd, 2026 6:19 AM.')


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def digest(path):
    require(path.is_file() and not path.is_symlink(), f'Expected a regular file at {path}')
    return sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def epoch(stamp):
    return datetime.fromisoformat(stamp).timestamp()


def unchanged_status(last_thralls):
    require(digest(RUN / 'status.json') == STATUS, 'The current thrall group changed')
    require(not any((RUN / name).exists() for name in (
        'stop', 'finished.json', 'source-access-wait.json', 'official-wait.json',
    )), 'The controller entered a protected state')
    require(all(not (WORK / key).exists() for key in last_thralls),
            'The thrall group has reached its final jobs')


def live_controller(last_thralls):
    properties = subprocess.run(
        ['systemctl', '--user', 'show', UNIT, *(f'--property={name}' for name in INSTANCE)],
        capture_output=True, text=True, check=True, timeout=5,
    ).stdout
    require(dict(line.split('=', 1) for line in properties.splitlines()) == INSTANCE,
            'The active recovery controller instance changed')
    argv = (Path('/proc') / INSTANCE['MainPID'] / 'cmdline').read_bytes().split(b'\x00')
    require(argv[1:] == [b'-B', bytes(HERE / 'controller.py'), b'run', b''],
            'The active process is not the reviewed controller')
    unchanged_status(last_thralls)


def cache_clear(cache_roots, session, key):
    for root in cache_roots:
        directory = root / session
        if directory.exists() or directory.is_symlink():
            require(not directory.is_symlink() and directory.is_dir() and not any(directory.iterdir()),
                    f'{key} has possible generated-image cache evidence')


def signature(directory):
    files = {}
    for path in directory.iterdir():
        require(path.is_file() and not path.is_symlink(), f'Unexpected entry at {path}')
        info = path.stat()
        files[path.name] = (info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns)
    return files


def refusal(job, expected, cache_roots, published, locks):
    key = job['key']
    directory = WORK / key
    require(key.startswith('merc/') and key != MIXED and job['priority'] in (0, 1)
            and key not in published and directory.resolve(strict=True) == directory,
            f'{key} cannot be requeued')
    files = signature(directory)
    require(set(files) == FILES, f'{key} has unexpected or missing evidence')
    lock = locks.enter_context((directory / 'draw.lock').open('rb'))
    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    result = read(directory / 'result.json')
    require(result == {'look': key, 'stage': 'ambiguous source hold', 'role': 'sheet',
                       'returncode': 76, 'original_result_sha256': job['sha256']},
            f'{key} has a different terminal result')

    original = Path(job['source'])
    binding = read(directory / 'recovery.json')
    prepared = read(directory / 'prepared.json')
    inputs = prepared['prepared_sha256']
    require(digest(original / 'result.json') == job['sha256']
            and prepared == read(original / 'prepared.json') and prepared['look'] == key
            and set(inputs) == INPUTS
            and all(binding[field] == job[field] for field in ('key', 'source', 'stage', 'sha256'))
            and binding['prepared_sha256'] == binding['draw_inputs'] == inputs
            and binding['mode'] == 'replacement' and binding['draw_roles'] == ['sheet']
            and binding['terminal_stage'] is None and binding['original_roles']['splash'] == 'admitted',
            f'{key} no longer binds a sheet-only replacement')
    splash = read(directory / 'splash-outcome.json')
    require(splash == read(original / 'splash-outcome.json') and splash['returncode'] == 0
            and splash['sha256']['splash.png'] == binding['original_native']['splash']
            and read(directory / 'splash-request.json') == read(original / 'splash-request.json'),
            f'{key} has no matching admitted original splash receipt')

    request = read(directory / 'sheet-request.json')
    outcome = read(directory / 'sheet-outcome.json')
    require(digest(directory / 'sheet-outcome.json') == expected[1] and outcome['returncode'] == 76
            and outcome['sha256'] == {name: digest(directory / name) for name in SHEET_FILES}
            and outcome['sha256']['sheet-worker.log'] == expected[0]
            and (directory / 'sheet-worker.txt').stat().st_size == 0,
            f'{key} has a different refusal outcome')
    require(request['model'] == MODEL and request['transparent'] is False
            and request['prompt_sha256'] == inputs['sheet-prompt.txt']
            and list(request['references_in_order'].items()) == [
                ('template.png', inputs['template.png']),
                ('splash.png', binding['original_native']['splash']),
            ], f'{key} has a different failed request')
    attempt = epoch((directory / 'sheet.attempt').read_text().strip())
    requested, finished = epoch(request['at']), epoch(outcome['at'])
    require(epoch('2026-12-16T11:09:47+00:00') <= requested
            and requested - 1 <= attempt <= finished
            and requested <= finished < epoch('2026-12-16T11:13:15+00:00'),
            f'{key} falls outside the refusal window')

    log = (directory / 'sheet-worker.log').read_text()
    lines = log.splitlines()
    sessions = SESSION.findall(log)
    require(len(sessions) == 1 and len(lines) == 17 and lines[12] == 'user'
            and lines[15:] == [REFUSAL, REFUSAL] and 'generated_images/' not in log,
            f'{key} does not have the startup-only refusal transcript')
    cache_clear(cache_roots, sessions[0], key)
    require(signature(directory) == files, f'{key} changed during proof collection')
    return directory, files, sessions[0]


def main(apply):
    require(not ARCHIVE.exists() and not ARCHIVE.is_symlink(), 'A refusal archive already exists')
    require(digest(ROSTER) == 'e83a82fb72f1c5bb06d67966e432e0138d9bd24d24489b5f1cd99a7b083ebdd2'
            and digest(RUN / 'capture.json') == CAPTURE
            and read(RUN / 'capture-seal.json') == {'sha256': CAPTURE},
            'The captured roster or refusal allowlist changed')
    require(digest(HERE / 'controller.py') ==
            '7d33ef6e059d5e49a7d6116c0494ae4f6ed6a4f6e98820147f78ec96d15d369f'
            and digest(HERE / 'worker.py') ==
            'fb3db767fd183d75be1ed666ac2844f8444c8fbe71271d1e000505ad04ca9b22',
            'The reviewed recovery code changed')
    refresh = RUN / 'window-refresh-20261216'
    require(digest(refresh / 'meter.json') ==
            'f4ee0af959d9f35597624d311efb85c4ac0e0e422bd6e2ddd5c36a664146bfe5'
            and digest(refresh / 'official-wait.json') ==
            '9676d0e1698f3e31d7a012862f42a4bfb20b2313e41848efe6ea86725d5c0788',
            'The approved weekly quota reset evidence changed')
    meter = read(refresh / 'meter.json')
    wait = read(refresh / 'official-wait.json')
    status = read(RUN / 'status.json')
    require(meter['used_percent'] == 0 and meter['limit_id'] == 'codex'
            and meter['ordinary_usage_allowed'] is True and wait['state'] == 'weekly quota wait'
            and time() < wait['after'] < meter['resets_at'] == status['reset_epoch']
            and epoch(meter['observed_at']) < status['at_epoch'] <= time(),
            'The controller is outside the approved renewed quota window')

    roster = read(ROSTER)
    plan = read(RUN / 'capture.json')
    jobs = {job['key']: job for job in plan['jobs']}
    last_thralls = [job['key'] for job in plan['jobs'][-4:] if job['priority'] == 2]
    require(len(roster) == 69 and MIXED not in roster and len(last_thralls) == 4,
            'The cohort does not match the known refusal and live thrall groups')
    mixed = read(WORK / MIXED / 'result.json')
    require(mixed['stage'] == 'ambiguous source hold' and mixed['returncode'] == 76,
            'The mixed transcript no longer has its preserved ambiguous hold')
    cache_roots = {
        Path.home() / '.codex/generated_images',
        Path(plan['handoff']['service_environment']['CODEX_HOME']) / 'generated_images',
    }
    live_controller(last_thralls)
    installed = read(WORK / 'installation.json')
    published = set(installed['verified']) | set(installed['entries'])
    with ExitStack() as locks:
        approved = [refusal(jobs[key], expected, cache_roots, published, locks)
                    for key, expected in roster.items()]
        require(len({session for _, _, session in approved}) == len(approved),
                'The refusal transcripts reuse a session ID')
        live_controller(last_thralls)
        if not apply:
            print(f'Dry run verified {len(approved)} startup-only sheet refusals. No directories moved.')
            return

        ARCHIVE.mkdir()
        (ARCHIVE / ROSTER.name).write_bytes(ROSTER.read_bytes())
        for directory, files, session in approved:
            relative = directory.relative_to(WORK)
            destination = ARCHIVE / relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            require(signature(directory) == files and not destination.exists(),
                    f'{relative} changed after validation')
            cache_clear(cache_roots, session, str(relative))
            unchanged_status(last_thralls)
            directory.rename(destination)
            print(f'Preserved and requeued {relative}', flush=True)
        print(f'Requeued {len(approved)} sheets. Preserved all refusal directories in {ARCHIVE}.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true', help='Move the validated refusal directories')
    try:
        main(parser.parse_args().apply)
    except (KeyError, OSError, TypeError, ValueError, subprocess.SubprocessError) as error:
        parser.exit(1, f'Stopped: {error}\n')
