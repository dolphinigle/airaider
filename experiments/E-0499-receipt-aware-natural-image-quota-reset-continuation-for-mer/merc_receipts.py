"""Proof of a first-attempt native source or an image tool refusal without a source."""

from datetime import datetime
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil

ROLES = ('splash', 'sheet')
PREPARED = ('spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')
MODEL = 'gpt-6.2-sol'
DAY = 24 * 60 * 60
QUOTA_REASON = 'provider usage or worker lock hold'
ROUTER = re.compile(
    r'^(\S+) ERROR codex_core::tools::router: error=image generation failed: http 429\b.*?Some\((.+)\)$',
    re.M,
)
SESSION = re.compile(r'^session id: ([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$', re.M)
GENERATED = re.compile(r'generated_images/[^\s"\x27]+\.png', re.I)


def read(path):
    return json.loads(path.read_text())


def digest(path):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f'Expected a regular receipt or source file: {path}')
    return sha256(path.read_bytes()).hexdigest()


def hashes(directory, names):
    return {name: digest(directory / name) for name in names}


def exists(path):
    return os.path.lexists(path)


def epoch(value):
    iso = value.strip()
    if iso.endswith('Z'):
        iso = iso[:-1] + '+00:00'
    stamp = datetime.fromisoformat(iso)
    if stamp.tzinfo is None:
        raise ValueError('Image tool receipt must have a timezone')
    return stamp.timestamp()


def prepared(directory, key):
    marker = read(directory / 'prepared.json')
    actual = hashes(directory, PREPARED)
    if marker['look'] != key or marker['prepared_sha256'] != actual:
        raise ValueError(f'{key}: frozen prepared inputs changed')
    return actual


def refs(directory, role):
    return hashes(directory, ('template.png', 'splash.png')) if role == 'sheet' else {}


def role_files(role):
    return {f'{role}{suffix}' for suffix in ('.png', '.candidate.png', '.attempt', '.limit', '.hold',
                                             '-worker.txt', '-worker.log')}


def saved(directory, role):
    return sorted(name for name in role_files(role) if exists(directory / name))


def outcome(directory, role, inputs):
    request = read(directory / f'{role}-request.json')
    result = read(directory / f'{role}-outcome.json')
    references = refs(directory, role)
    if (request['model'] != MODEL or request['transparent'] is not (role == 'splash')
            or request['prompt_sha256'] != inputs[f'{role}-prompt.txt']
            or request['references_in_order'] != references
            or list(request['references_in_order']) != list(references)
            or hashes(directory, saved(directory, role)) != result['sha256']):
        raise ValueError(f'{directory.name}/{role}: draw request or source hashes changed')
    return request, result


def completed(directory, role, inputs):
    _, result = outcome(directory, role, inputs)
    name = f'{role}.png'
    if (result['returncode'] != 0 or name not in result['sha256']
            or any(exists(directory / f'{role}{suffix}') for suffix in ('.candidate.png', '.hold', '.limit'))):
        raise ValueError(f'{directory.name}/{role}: no uniquely admitted native source')
    return result['sha256'][name]


def reset_from_tool(log, request_at, finished_at):
    rows = ROUTER.findall(log)
    if len(rows) != 1 or log.count('ERROR codex_core::tools::router: error=image generation failed:') != 1:
        raise ValueError('Expected one structured image tool refusal')
    observed = epoch(rows[0][0])
    encoded, length = json.JSONDecoder().raw_decode(rows[0][1])
    if length != len(rows[0][1]) or not isinstance(encoded, str):
        raise ValueError('Invalid structured image tool response')
    error = json.loads(encoded)['error']
    reset, remaining = error['resets_at'], error.get('resets_in_seconds')
    if (error['type'] != 'usage_limit_reached' or error['limit_window_minutes'] != 1440
            or type(reset) is not int or not request_at <= observed <= finished_at
            or not observed < reset <= observed + DAY
            or (remaining is not None and (type(remaining) is not int or not 0 <= remaining <= DAY
                                            or abs(reset - observed - remaining) > 2))):
        raise ValueError('Image tool did not provide a valid natural daily reset')
    return reset, rows[0][0], error


def refusal(directory, key, role, inputs, cache_roots):
    marker = read(directory / 'result.json')
    request, result = outcome(directory, role, inputs)
    if (marker != {'look': key, 'stage': role, 'returncode': 75, 'reason': QUOTA_REASON}
            or result['returncode'] != 75
            or set(saved(directory, role)) != {f'{role}.limit', f'{role}-worker.txt', f'{role}-worker.log'}):
        raise ValueError(f'{key}/{role}: no unambiguous image-free daily refusal')
    log = (directory / f'{role}-worker.log').read_text()
    report = (directory / f'{role}-worker.txt').read_text()
    sessions = SESSION.findall(log)
    if len(sessions) != 1 or GENERATED.search(log) or GENERATED.search(report):
        raise ValueError(f'{key}/{role}: possible generated image or ambiguous session')
    for root in cache_roots:
        session = root / sessions[0]
        if exists(session) and (session.is_symlink() or not session.is_dir() or any(session.iterdir())):
            raise ValueError(f'{key}/{role}: image session cache needs reconciliation')
    requested, finished = epoch(request['at']), epoch(result['at'])
    attempted = epoch((directory / f'{role}.limit').read_text())
    if not requested - 1 <= attempted <= finished <= requested + 1201:
        raise ValueError(f'{key}/{role}: request and tool receipt times disagree')
    reset, observed, error = reset_from_tool(log, max(requested, attempted), finished)
    return {'look': key, 'role': role, 'session': sessions[0], 'observed_at': observed,
            'resets_at': reset, 'provider_error': error,
            'sha256': hashes(directory, ['result.json', f'{role}-request.json', f'{role}-outcome.json',
                                         *sorted(result['sha256'])])}


def partial(directory, key, cache_roots):
    """An interrupted look may carry admitted roles, bare inputs or one proven refusal."""
    inputs = prepared(directory, key)
    marker = read(directory / 'result.json')
    if marker.get('look') != key:
        raise ValueError(f'{key}: mismatched result receipt')
    stage = marker.get('stage')
    if stage != 'deferred' and stage not in ROLES:
        raise ValueError(f'{key}: result is not a resumable interrupted look')
    known = {*PREPARED, 'prepared.json', 'claimed.json', 'result.json', 'prepare.log', 'draw.log', 'draw.lock'}
    preserved = {}
    rejected = None
    for role in ROLES:
        if exists(directory / f'{role}.png'):
            if role == stage or (role == 'sheet' and 'splash' not in preserved):
                raise ValueError(f'{key}/{role}: unexpected native source for interrupted look')
            preserved[role] = completed(directory, role, inputs)
        elif role == stage:
            if role == 'sheet' and 'splash' not in preserved:
                raise ValueError(f'{key}: sheet refusal has no admitted splash')
            rejected = refusal(directory, key, role, inputs, cache_roots)
        else:
            continue
        known.update((f'{role}-request.json', f'{role}-outcome.json', *saved(directory, role)))
    if any(path.is_symlink() or not path.is_file() or path.name not in known for path in directory.iterdir()):
        raise ValueError(f'{key}: unknown image, draw or review evidence must be reconciled')
    return {'prepared_sha256': inputs, 'completed_roles': preserved, 'refusal': rejected,
            'directory_sha256': hashes(directory, sorted(path.name for path in directory.iterdir()))}


def carry(source, destination, key, proof, cache_roots):
    if partial(source, key, cache_roots) != proof:
        raise ValueError(f'{key}: previous prepared inputs, native source or refusal changed')
    files = [*PREPARED, 'prepared.json']
    roles = proof['completed_roles']
    for role in roles:
        files.extend((f'{role}-request.json', f'{role}-outcome.json', *saved(source, role)))
    for name in files:
        shutil.copyfile(source / name, destination / name)
    inputs = prepared(destination, key)
    if inputs != proof['prepared_sha256'] or any(
            completed(destination, role, inputs) != sha for role, sha in roles.items()):
        raise ValueError(f'{key}: carried inputs or completed source changed during the copy')
    return inputs
