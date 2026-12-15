"""Publish already-verified thrall deliveries to the game's shared art store."""
import fcntl
import json
import math
import os
from pathlib import Path
import re
import shutil
import sys
from tempfile import TemporaryDirectory


MAPPING = 'v6/tools/thrall-looks/mapping.json'
ARCHIVE = Path('v6/thrall-looks')
SHARED = Path('v6/merc-looks')
LOOK = re.compile(r'[a-z]+-(?:man|woman)/thrall-[a-z0-9-]+-[1-9][0-9]*')
SHA = re.compile(r'[a-f0-9]{64}')
COMMIT = re.compile(r'[a-f0-9]{40}')
ROLES = ('idle idle-b walk walk-b work work-b rest rest-b leisure serious celebrate hurt '
         'windup attack splash face face-happy face-serious face-shocked').split()
EXPORTS = {'spec.json', 'u.fx.json', *(f'u-{role}.webp' for role in ROLES)}


def read(path):
    return json.loads(path.read_text())


def delivery(checkpoint, runtime, root, key, index):
    nested = root / 'thrall' / key
    direct = root / key
    work = nested if nested.is_dir() else direct
    if (nested.is_dir() and direct.is_dir()) or work.resolve(strict=True) != work:
        raise ValueError(f'{key}: ambiguous or linked evidence directory')
    terminal = read(work / 'result.json')
    if terminal.get('look') not in (key, f'thrall/{key}') or terminal.get('stage') != 'verified':
        raise ValueError(f'{key}: expected a verified terminal result')
    verify = runtime / 'v6/tools/thrall-looks/thrall_review.py'
    proof = json.loads(checkpoint.run(sys.executable, '-B', str(verify), 'verify', str(work)).stdout)
    if proof['look'] != key or set(proof['sha256']) != EXPORTS:
        raise ValueError(f'{key}: expected exactly 21 reviewed exports')
    for name, sha in proof['sha256'].items():
        path = work / name
        if not SHA.fullmatch(sha) or path.is_symlink() or checkpoint.digest(path) != sha:
            raise ValueError(f'{key}: reviewed export changed: {name}')
    for role in ('splash', 'sheet'):
        path = work / f'{role}.png'
        outcome = read(work / f'{role}-outcome.json')
        if (path.is_symlink() or outcome['returncode'] != 0
                or checkpoint.digest(path) != outcome['sha256'][path.name]):
            raise ValueError(f'{key}: native role differs from its admitted outcome')
    if (not COMMIT.fullmatch(index['mediaCommit']) or index['source'] != f'E-0506:{key}'
            or index['media'] != str(ARCHIVE / key)
            or index['sha256'] != proof['sha256'] or index['cm'] != proof['cm']
            or index['drawnCm'] != proof['drawn_cm']
            or index['portraitReview'] != proof['portraits'] or proof['portraits'] != 'pending'
            or not all(type(value) in (int, float) and math.isfinite(value) and value > 0
                       for value in (proof['cm'], proof['drawn_cm']))):
        raise ValueError(f'{key}: verified index differs from the current delivery proof')
    row = {'base': f'img/units/shared/{key}', 'cm': proof['cm'], 'drawnCm': proof['drawn_cm'],
           'canvas': 'v3', 'source': index['source'], 'portraitReview': proof['portraits']}
    return row, {name: (work / name, sha) for name, sha in proof['sha256'].items()}


def registry_state(checkpoint, tip, rows):
    mapping = json.loads(checkpoint.git('show', f'{tip}:{MAPPING}'))['groups']
    registry = checkpoint.remote_registry(tip)
    for key, row in rows.items():
        group = mapping.get(key.rsplit('-', 1)[0], {})
        if key not in group.get('looks', []) or key not in group.get('dispositions', {}).values():
            raise ValueError(f'{key}: absent from the shipped thrall mapping')
        if key in registry and checkpoint.row_data(registry[key]) != checkpoint.row_data(row):
            raise ValueError(f'{key}: occupied game registry row')
    return registry


def stage_file(source, target, digest, sha):
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent, prefix='.thrall-install-') as directory:
        staged = Path(directory) / target.name
        shutil.copyfile(source, staged)
        if digest(staged) != sha:
            raise ValueError(f'{source}: changed during staging')
        try:
            os.link(staged, target)
        except FileExistsError:
            if target.is_symlink() or digest(target) != sha:
                raise ValueError(f'{target}: occupied shared export') from None


def install_media(checkpoint, index, files):
    assets = checkpoint.ASSET_REPO
    archived, shared = {}, {}
    for key, delivery_files in files.items():
        for name, pair in delivery_files.items():
            archived[str(ARCHIVE / key / name)] = pair
            suffix = '.spec.json' if name == 'spec.json' else name[1:]
            shared[str(SHARED / f'{key}{suffix}')] = pair
    distinct_sources = dict.fromkeys(source for source, _ in archived.values())
    blobs = checkpoint.run('git', 'hash-object', '--no-filters', '--stdin-paths', cwd=assets,
                           input=''.join(f'{path}\n' for path in distinct_sources)).stdout.splitlines()
    hashes = dict(zip(distinct_sources, blobs, strict=True))
    tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=assets)
    for commit in {index[key]['mediaCommit'] for key in files}:
        if checkpoint.run('git', 'merge-base', '--is-ancestor', commit, tip,
                          cwd=assets, check=False).returncode:
            raise ValueError('Archived media checkpoint is absent from assets main')
    if checkpoint.media_tree(tip, list(archived)) != {path: hashes[source] for path, (source, _) in archived.items()}:
        raise ValueError('Assets main lacks exact archived thrall bytes')
    expected = {path: hashes[source] for path, (source, _) in shared.items()}
    if any(expected[path] != blob for path, blob in checkpoint.media_tree(tip, list(shared)).items()):
        raise ValueError('Assets main contains different shared bytes')
    for path, (_, sha) in shared.items():
        target = assets / path
        if (target.resolve() != target or target.is_symlink()
                or target.exists() and (not target.is_file() or checkpoint.digest(target) != sha)):
            raise ValueError(f'{target}: occupied or linked shared export')
    for path, (source, sha) in shared.items():
        target = assets / path
        if not target.is_file():
            stage_file(source, target, checkpoint.digest, sha)
    checkpoint.publish_media({path: sha for path, (_, sha) in shared.items()})
    pushed = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=assets)
    if checkpoint.media_tree(pushed, list(shared)) != expected:
        raise ValueError('Assets main lacks exact shared exports')
    return pushed


def publish_registry(checkpoint, rows, tip):
    for _ in range(4):
        registry = registry_state(checkpoint, tip, rows)
        new = {key: row for key, row in rows.items() if key not in registry}
        if not new:
            return tip
        with checkpoint.isolated_worktree(tip) as work:
            checkpoint.validate_clean_record_base(work)
            (work / checkpoint.REGISTRY).write_text(
                json.dumps({**registry, **new}, indent=2, sort_keys=True) + '\n')
            if checkpoint.git('diff', '--name-only', cwd=work) != checkpoint.REGISTRY:
                raise ValueError('Registry checkpoint has unrelated tracked changes')
            checkpoint.git('add', '--', checkpoint.REGISTRY, cwd=work)
            if checkpoint.git('diff', '--cached', '--name-only', cwd=work) != checkpoint.REGISTRY:
                raise ValueError('Registry checkpoint has unrelated staged changes')
            checkpoint.git('commit', '-m', f'v5: publish {len(new)} verified thrall looks', cwd=work)
            commit = checkpoint.git('rev-parse', 'HEAD', cwd=work)
            if checkpoint.git('rev-parse', 'HEAD^', cwd=work) != tip:
                raise ValueError('Registry checkpoint parent differs from the fetched tip')
            pushed = checkpoint.run('git', 'push', 'origin', 'HEAD:refs/heads/main', cwd=work, check=False)
            if pushed.returncode == 0:
                return commit
            if not checkpoint.PUSH_RACE.search(pushed.stderr):
                raise RuntimeError(f'Thrall registry push failed: {pushed.stderr.strip()}')
        next_tip = checkpoint.remote_tip()
        if tip == next_tip or checkpoint.run('git', 'merge-base', '--is-ancestor', tip, next_tip,
                                             check=False).returncode:
            raise RuntimeError('Registry push rejected and origin/main did not advance linearly')
        tip = next_tip
    raise RuntimeError('Registry main advanced through all four thrall publication attempts')


def publish(work_root, look_ids, checkpoint, *, runtime=None):
    """Publish this batch of E-0506 verified-index IDs, with no provider requests."""
    root = Path(work_root).resolve(strict=True)
    if runtime is None:
        runtime = root / 'runtime'
    runtime = Path(runtime).resolve(strict=True)
    keys = sorted({key.removeprefix('thrall/') for key in look_ids})
    if not keys or any(not LOOK.fullmatch(key) for key in keys):
        raise ValueError('Provide at least one valid thrall look ID')
    checkpoint.PRIVATE.mkdir(parents=True, exist_ok=True)
    with (checkpoint.PRIVATE / 'watch.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        index = read(root / 'verified-index.json')
        rows, files = {}, {}
        for key in keys:
            rows[key], files[key] = delivery(checkpoint, runtime, root, key, index[key])
        tip = checkpoint.remote_tip()
        registry_state(checkpoint, tip, rows)
        media = install_media(checkpoint, index, files)
        registry = publish_registry(checkpoint, rows, tip)
    return {'verified': keys, 'media_commit': media, 'registry_commit': registry}
