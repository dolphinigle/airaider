"""Publish a verified recovery batch without modifying its original deliveries."""

import fcntl
from functools import partial
import importlib.util
import json
import math
import os
from pathlib import Path
import re
import sys
from tempfile import NamedTemporaryFile


HERE = Path(__file__).resolve().parent
EXPERIMENTS = HERE.parent
KEY = re.compile(r'(merc|thrall)/([a-z]+-(?:man|woman)/[a-z0-9-]+)')
SHA = re.compile(r'[a-f0-9]{64}')
COMMIT = re.compile(r'[a-f0-9]{40}')
SHARED = Path('v6/merc-looks')
MERC_CATALOG = 'v6/tools/merc-looks/looks.json'
THRALL_MAPPING = 'v6/tools/thrall-looks/mapping.json'
ROLES = ('idle idle-b walk walk-b work work-b rest rest-b leisure serious celebrate hurt '
         'windup attack splash face face-happy face-serious face-shocked').split()
EXPORTS = {'spec.json', 'u.fx.json', *(f'u-{role}.webp' for role in ROLES)}


def helper(experiment, name):
    path = next(EXPERIMENTS.glob(f'E-{experiment}-*')) / f'{name}.py'
    spec = importlib.util.spec_from_file_location('recovery_' + name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def plain(path):
    if path.is_symlink() or not path.is_file():
        raise ValueError(f'Expected a regular evidence file: {path}')
    return path


def read(path):
    return json.loads(plain(path).read_text())


def runtime_for(root):
    candidates = (root / 'runtime', root.parent / 'runtime')
    valid = [path for path in candidates if (path / 'v6/tools/merc-looks/install.py').is_file()]
    if len(valid) != 1:
        raise ValueError('Expected exactly one frozen recovery runtime')
    return valid[0].resolve(strict=True)


def verify_delivery(checkpoint, runtime, kind, look, work):
    if kind == 'thrall':
        script = runtime / 'v6/tools/thrall-looks/thrall_review.py'
        command = [str(script), 'verify', str(work)]
    else:
        directory = runtime / 'v6/tools/merc-looks'
        script = """
import json
from pathlib import Path
import sys
sys.path.insert(0, sys.argv[1])
from install import digest, verified_delivery
key, work = sys.argv[2], Path(sys.argv[3])
metadata, files = verified_delivery(key, work)
print(json.dumps({'look': key, 'cm': metadata['cm'], 'drawn_cm': metadata['drawnCm'],
                  'portraits': metadata['portraitReview'],
                  'sha256': {path.name: digest(path) for path in files}}))
"""
        command = ['-c', script, str(directory), look, str(work)]
    return json.loads(checkpoint.run(sys.executable, '-B', *command).stdout)


def delivery(checkpoint, root, runtime, key):
    kind, look = KEY.fullmatch(key).groups()
    work = root / key
    if work.resolve(strict=True) != work:
        raise ValueError(f'{key}: linked work directory')
    result_path = plain(work / 'result.json')
    result = read(result_path)
    if result.get('look') not in (key, look) or result.get('stage') != 'verified':
        raise ValueError(f'{key}: recovery did not verify')
    prepared = read(work / 'prepared.json')
    inputs = prepared['prepared_sha256']
    if (prepared['look'] != key or set(inputs) != {'spec.json', 'concept.json', 'template.png',
                                                  'splash-prompt.txt', 'sheet-prompt.txt'}
            or any(checkpoint.digest(plain(work / name)) != sha for name, sha in inputs.items())):
        raise ValueError(f'{key}: recovery preparation changed')
    source_hashes = {}
    for role in ('splash', 'sheet'):
        native = plain(work / f'{role}.png')
        receipt = read(work / f'{role}-outcome.json')
        digest = checkpoint.digest(native)
        if receipt.get('returncode') != 0 or receipt.get('sha256', {}).get(native.name) != digest:
            raise ValueError(f'{key}: {role} differs from its admitted source receipt')
        source_hashes[native.name] = digest
    proof = verify_delivery(checkpoint, runtime, kind, look, work)
    cm, drawn = proof['cm'], proof['drawn_cm']
    if (proof['look'] != look or proof['portraits'] != 'pending' or set(proof['sha256']) != EXPORTS
            or not all(type(value) in (int, float) and math.isfinite(value) for value in (cm, drawn))
            or not 0 < drawn <= cm):
        raise ValueError(f'{key}: incomplete recovery delivery proof')
    flat = {}
    for name, sha in proof['sha256'].items():
        source = plain(work / name)
        if not SHA.fullmatch(sha) or checkpoint.digest(source) != sha:
            raise ValueError(f'{key}: reviewed export differs: {name}')
        suffix = '.spec.json' if name == 'spec.json' else name[1:]
        flat[str(SHARED / (look + suffix))] = (source, sha)
    row = {'base': f'img/units/shared/{look}', 'cm': cm, 'drawnCm': drawn, 'canvas': 'v3',
           'source': 'E-0536:' + key, 'portraitReview': 'pending'}
    proof = {'result_sha256': checkpoint.digest(result_path), 'sources': source_hashes,
             'review_sha256': checkpoint.digest(plain(work / 'sprite-read.json')),
             'files': {path: sha for path, (_, sha) in flat.items()}, 'registry': row}
    return proof, flat


def remote_registry(checkpoint, tip, entries):
    remote = checkpoint.remote_registry(tip)
    kinds = {key.split('/', 1)[0] for key in entries}
    mercs = json.loads(checkpoint.git('show', f'{tip}:{MERC_CATALOG}')) if 'merc' in kinds else {}
    thralls = json.loads(checkpoint.git('show', f'{tip}:{THRALL_MAPPING}'))['groups'] if 'thrall' in kinds else {}
    for key, proof in entries.items():
        kind, look = KEY.fullmatch(key).groups()
        if kind == 'merc':
            eligible = look in mercs
        else:
            group = thralls.get(look.rsplit('-', 1)[0], {})
            eligible = look in group.get('looks', []) and look in group.get('dispositions', {}).values()
        if not eligible:
            raise ValueError(f'{key}: recovery ID absent from shipped catalog or mapping')
        if look in remote and checkpoint.row_data(remote[look]) != checkpoint.row_data(proof['registry']):
            raise ValueError(f'{key}: occupied registry row')
    return remote


def publish_media(checkpoint, stage_file, files):
    assets = checkpoint.ASSET_REPO
    paths = list(files)
    if any('\n' in str(source) for source, _ in files.values()):
        raise ValueError('Invalid newline in a work path')
    blob_ids = checkpoint.run('git', 'hash-object', '--no-filters', '--stdin-paths', cwd=assets,
                              input=''.join(f'{source}\n' for source, _ in files.values())).stdout.splitlines()
    expected = dict(zip(paths, blob_ids, strict=True))
    tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=assets)
    if any(expected[path] != blob for path, blob in checkpoint.media_tree(tip, paths).items()):
        raise ValueError('Assets main already contains different shared art')
    for path, (_, sha) in files.items():
        target = assets / path
        if (target.resolve() != target or target.is_symlink()
                or target.exists() and (not target.is_file() or checkpoint.digest(target) != sha)):
            raise ValueError(f'Occupied shared export: {path}')
    for path, (source, sha) in files.items():
        target = assets / path
        if not target.is_file():
            stage_file(source, target, checkpoint.digest, sha)
    if files:
        checkpoint.publish_media({path: sha for path, (_, sha) in files.items()})
    tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=assets)
    if checkpoint.media_tree(tip, paths) != expected:
        raise ValueError('Assets main lacks the exact recovery bytes')
    return tip


def publish_registry(checkpoint, entries, previous, tip):
    for _ in range(4):
        remote = remote_registry(checkpoint, tip, entries)
        if any(remote.get(key.split('/', 1)[1]) != proof['registry'] for key, proof in previous.items()):
            raise ValueError('Code main lost a previously installed recovery row')
        rows = {key.split('/', 1)[1]: entry['registry'] for key, entry in entries.items()
                if key.split('/', 1)[1] not in remote}
        if not rows:
            return tip
        with checkpoint.isolated_worktree(tip) as work:
            checkpoint.validate_clean_record_base(work)
            (work / checkpoint.REGISTRY).write_text(json.dumps({**remote, **rows}, indent=2, sort_keys=True) + '\n')
            if checkpoint.git('diff', '--name-only', cwd=work) != checkpoint.REGISTRY:
                raise ValueError('Unrelated tracked changes in registry worktree')
            checkpoint.git('add', '--', checkpoint.REGISTRY, cwd=work)
            if checkpoint.git('diff', '--cached', '--name-only', cwd=work) != checkpoint.REGISTRY:
                raise ValueError('Unrelated staged changes in registry worktree')
            checkpoint.git('commit', '-m', f'v5: publish {len(rows)} recovered unit looks', cwd=work)
            commit = checkpoint.git('rev-parse', 'HEAD', cwd=work)
            if checkpoint.git('rev-parse', 'HEAD^', cwd=work) != tip:
                raise ValueError('Recovery registry commit is not based on the fetched tip')
            result = checkpoint.run('git', 'push', 'origin', 'HEAD:refs/heads/main', cwd=work, check=False)
            if not result.returncode:
                return commit
            if not checkpoint.PUSH_RACE.search(result.stderr):
                raise RuntimeError('Recovery registry push failed: ' + result.stderr.strip())
        next_tip = checkpoint.remote_tip()
        if next_tip == tip or checkpoint.run('git', 'merge-base', '--is-ancestor', tip, next_tip,
                                             check=False).returncode:
            raise RuntimeError('Registry origin/main did not advance linearly')
        tip = next_tip
    raise RuntimeError('Registry origin/main advanced through all four recovery attempts')


def write_receipt(path, value):
    with NamedTemporaryFile(dir=path.parent, mode='w', delete=False) as stream:
        temp = Path(stream.name)
        try:
            json.dump(value, stream, indent=2, sort_keys=True)
            stream.write('\n')
            stream.flush()
            os.fsync(stream.fileno())
            temp.replace(path)
        finally:
            temp.unlink(missing_ok=True)


def publish_batch(workroot, keys, checkpoint, stage_file):
    root = Path(workroot).resolve(strict=True)
    keys = sorted(set(keys))
    if any(not KEY.fullmatch(key) for key in keys) or len({key.split('/', 1)[1] for key in keys}) != len(keys):
        raise ValueError('Invalid or overlapping recovery look IDs')
    checkpoint.PRIVATE.mkdir(parents=True, exist_ok=True)
    with (checkpoint.PRIVATE / 'watch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        path = root / 'installation.json'
        saved = read(path) if path.exists() or path.is_symlink() else {}
        previous = saved.get('entries', {})
        if saved and (saved.get('verified') != sorted(previous)
                      or any(not COMMIT.fullmatch(saved.get(field, '')) for field in ('media_commit', 'registry_commit'))
                      or any(not KEY.fullmatch(key) or row['registry']['source'] != 'E-0536:' + key
                             for key, row in previous.items())):
            raise ValueError('Malformed cumulative recovery receipt')
        if not keys:
            return saved or {'verified': [], 'entries': {}}
        runtime = runtime_for(root)
        entries, files = {}, {}
        for key in keys:
            proof, flat = delivery(checkpoint, root, runtime, key)
            if key in previous and previous[key] != proof:
                raise ValueError(f'{key}: recovery evidence changed after installation')
            entries[key] = proof
            files.update(flat)
        cumulative = {**previous, **entries}
        if len({key.split('/', 1)[1] for key in cumulative}) != len(cumulative):
            raise ValueError('Recovery batch overlaps a previously installed look ID')
        tip = checkpoint.remote_tip()
        remote = remote_registry(checkpoint, tip, cumulative)
        if any(remote.get(key.split('/', 1)[1]) != proof['registry'] for key, proof in previous.items()):
            raise ValueError('Code main lost a previously installed recovery row')
        media = publish_media(checkpoint, stage_file, files)
        registry = publish_registry(checkpoint, cumulative, previous, tip)
        receipt = {'verified': sorted(cumulative), 'entries': cumulative,
                   'media_commit': media, 'registry_commit': registry}
        if receipt != saved:
            write_receipt(path, receipt)
        return receipt


def publish(workroot: Path, keys: list[str]):
    """Publish verified prefixed keys while holding the shared publisher lock."""
    checkpoint = helper('0450', 'checkpoint')
    checkpoint.run = partial(checkpoint.run, timeout=1200)
    installer = helper('0530', 'install_thralls')
    return publish_batch(workroot, keys, checkpoint, installer.stage_file)
