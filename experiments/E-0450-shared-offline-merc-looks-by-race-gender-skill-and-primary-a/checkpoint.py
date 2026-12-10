"""Publish verified E-0450 registry additions from an isolated detached worktree."""
import argparse
from contextlib import contextmanager
import fcntl
import json
import math
import os
import posixpath
from pathlib import Path
import re
import signal
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from threading import Event
from time import monotonic
from urllib.parse import unquote


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOL_DIR = REPO / 'v6/tools/merc-looks'
REGISTRY = 'v6/tools/merc-looks/installed.json'
LOOKS = 'v6/tools/merc-looks/looks.json'
RUN = (HERE / 'raw/draws').resolve()
PRIVATE = Path.home() / 'airaider-data/e0450-checkpoints'
ASSET_REPO = Path.home() / 'airaider/assets'
ASSET_REF = 'refs/airaider-checkpoint/e0450-assets-origin-main'
PUSH_RACE = re.compile(r'non-fast-forward|fetch first|stale info|cannot lock ref', re.I)
REMOTE_REF = 'refs/airaider-checkpoint/e0450-origin-main'
UNIT = 'airaider-e0450-production.service'
STOP = Event()
ENV = {key: value for key, value in os.environ.items()
       if key not in {'GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR',
                      'OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL'}}
ENV['GIT_TERMINAL_PROMPT'] = '0'
sys.path.insert(0, str(TOOL_DIR))
from install import CANONICAL, completed_height_read, delivery_drawn_cm, digest, validate, verified_delivery
from reconcile_lowered_work import qualify


def run(*args, cwd=REPO, check=True, input=None, timeout=300):
    result = subprocess.run(args, cwd=cwd, env=ENV, text=True, capture_output=True, input=input, timeout=timeout)
    if check and result.returncode:
        raise RuntimeError(f'{args[0]} {args[1]} failed: {result.stderr.strip() or result.stdout.strip()}')
    return result


def git(*args, cwd=REPO):
    return run('git', *args, cwd=cwd).stdout.strip()


def read(path):
    return json.loads(path.read_text())


def row_data(value):
    return json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False)


def additions(local, remote):
    overlap = set(local) & set(remote)
    different = sorted(key for key in overlap if row_data(local[key]) != row_data(remote[key]))
    if different:
        raise ValueError('Local and origin/main disagree on existing registry keys: ' + ', '.join(different))
    return {key: value for key, value in local.items() if key not in remote
            and value.get('source', '').startswith('E-0450:')}


def remote_tip(ref=REMOTE_REF, cwd=REPO):
    # A large asset pack can take longer than five minutes of continuous transfer.
    # Let Git abort a stalled connection and clean up its own temporary pack.
    run('git', '-c', 'http.lowSpeedLimit=1024', '-c', 'http.lowSpeedTime=300',
        'fetch', '--no-tags', '--no-write-fetch-head', 'origin', f'refs/heads/main:{ref}', cwd=cwd, timeout=None)
    return git('rev-parse', '--verify', f'{ref}^{{commit}}', cwd=cwd)


def remote_registry(tip):
    return json.loads(git('show', f'{tip}:{REGISTRY}'))


def publication_evidence(key):
    base = RUN / key
    generic_marker = base / 'repair/approved.json'
    marker = generic_marker if generic_marker.is_file() else base / 'repair/idle-b/approved.json'
    if marker.is_file():
        approved = read(marker)
        roles = approved.get('approved_roles')
        patch_id = approved.get('patch_id', 'idle-b')
        allowed = set('idle idle-b walk walk-b work work-b rest rest-b leisure serious hurt celebrate windup attack'.split())
        if (approved.get('look') != key or not isinstance(roles, list) or not roles
            or len(roles) != len(set(roles)) or not set(roles) <= allowed
            or not re.fullmatch(r'[a-z0-9+-]+', patch_id)):
            raise ValueError(f'{key}: invalid repair approval address or roles')
        repair = base / 'repair' / patch_id
        directory = repair / 'assembled'
        if not directory.resolve(strict=True).is_relative_to(base.resolve(strict=True)):
            raise ValueError(f'{key}: repair evidence lies outside the original look')
        for file, proof_key in [('report.json', 'report_sha256'), ('review.json', 'review_sha256'), ('u.fx.json', 'effect_sha256')]:
            if digest(directory / file) != approved.get(proof_key):
                raise ValueError(f'{key}: repaired {file} changed after approval')
        report, review = (read(directory / name) for name in ('report.json', 'review.json'))
        proof = report['repair']
        if marker == generic_marker:
            plan_path = Path(proof['plan']).resolve(strict=True)
            if (plan_path != repair / 'triage-plan.json'
                and not plan_path.is_relative_to(RUN.parent / 'repair-triage/plans')):
                raise ValueError(f'{key}: invalid repair plan address')
            plan = read(plan_path)
            review_path = Path(plan['baseline']['review_source']).resolve(strict=True)
            if (plan.get('look') != key or set(plan['roles']) != set(roles)
                or not review_path.is_relative_to(RUN.parent) or digest(plan_path) != proof['plan_sha256']
                or digest(repair / 'patch.json') != proof['manifest_sha256']):
                raise ValueError(f'{key}: patched roles or baseline evidence changed since approval')
        else:
            review_path = base / 'review.json'
        original = read(review_path)['sha256']
        replacements = {f'u-{role}.webp' for role in roles}
        unchanged = {name: sha for name, sha in original.items() if name not in replacements}
        if (set(proof.get('roles', [proof.get('role')])) != set(roles) or proof.get('retained_sha256') != unchanged
            or len(original) != 19 or set(original) != set(review['sha256'])
            or {name: sha for name, sha in review['sha256'].items() if name not in replacements} != unchanged
            or any(review['sha256'][name] == original[name] for name in replacements)
            or digest(repair / 'replacement.png') != proof['native_sha256']
            or digest(directory / 'spec.json') != digest(base / 'spec.json')
            or any(digest(base / name) != sha for name, sha in original.items())):
            raise ValueError(f'{key}: repaired publication does not preserve the baseline exports')
        old_fx, new_fx = (read(folder / 'u.fx.json') for folder in (base, directory))
        others = lambda sidecar: {name: frame for name, frame in sidecar['frames'].items() if name not in roles}
        endpoints = {b for a, b in [('windup', 'attack'), ('work', 'work-b')] if {a, b}.intersection(roles)}
        kept_arcs = lambda sidecar: {name: arc for name, arc in sidecar['arcs'].items() if name.split(':')[0] not in endpoints}
        effect_proof = new_fx.get('repair', {})
        role_hashes = effect_proof.get('hashes', {'idle-b': effect_proof.get('sha256')})
        if (others(old_fx) != others(new_fx) or kept_arcs(old_fx) != kept_arcs(new_fx)
            or role_hashes != {role: review['sha256'][f'u-{role}.webp'] for role in roles}):
            raise ValueError(f'{key}: repaired effects do not match unchanged roles and exact replacements')
        return directory, report, review
    reconciliation = base / 'authored-stance-reconciliation.json'
    if reconciliation.is_file():
        ledger = read(reconciliation)
        report, review, _, proof = qualify(base, read(base / 'report.json'))
        if ledger.get('look') != key or ledger.get('stage') != 'installed' or any(ledger.get(k) != v for k, v in proof.items()):
            raise ValueError(f'{key}: reconciled publication no longer matches its first-attempt evidence')
        return base, report, review
    # The first independently reviewed stance recovery predates the reusable
    # ledger. Its saved evidence lives at this single known experiment path.
    if key == 'orc-man/athletics-4':
        directory = RUN.parent / 'anatomy-scale/real-orc-athletics'
        if not directory.resolve(strict=True).is_relative_to(RUN.parent.resolve(strict=True)):
            raise ValueError(f'{key}: first recovery evidence points outside E-0450')
        report, review = (read(directory / name) for name in ('report.json', 'review.json'))
        proof = report['authored_stance_reclassification']
        previous = directory / 'before-authored-stance-correction'
        if (proof['prior_report'] != 'before-authored-stance-correction/report.json'
            or proof['prior_review'] != 'before-authored-stance-correction/review.json'
            or read(previous / 'review.json')['sha256'] != review['sha256']
            or digest(directory / 'spec.json') != digest(base / 'spec.json')
            or digest(directory / 'sheet.png') != digest(base / 'sheet.png')
            or digest(directory / 'splash.png') != digest(base / 'splash.png')
            or {p.name: digest(p) for p in validate(directory / 'u')} != proof['unchanged_exports_sha256']):
            raise ValueError(f'{key}: first recovery no longer matches its saved evidence')
        return directory, report, review
    return base, read(base / 'report.json'), read(base / 'review.json')


def verify_soft_edge_replay(key, directory, report):
    proof = report.get('soft_edge_replay')
    proof_file = directory / 'soft-edge-proof.json'
    if proof is None and not proof_file.is_file():
        return
    if proof != read(proof_file) or proof.get('look') != key or proof.get('all_native_ink_preserved') is not True:
        raise ValueError(f'{key}: soft-edge proof does not match the accepted report')
    archived = directory / 'soft-edge-original/report.json'
    expected_assessment = RUN.parent / 'repair-triage/assessments' / key / 'baseline.json'
    if (not archived.resolve(strict=True).is_relative_to(directory.resolve(strict=True))
        or Path(proof['baseline_path']).resolve(strict=True) != expected_assessment.resolve(strict=True)
        or digest(archived) != proof['archived_report_sha256'] or digest(expected_assessment) != proof['baseline_sha256']
        or {name: digest(directory / name) for name in ('sheet.png', 'splash.png')} != proof['source_png_sha256']):
        raise ValueError(f'{key}: soft-edge source, archived hold or assessment changed')
    contacts = proof['contacts']
    original_flags = read(archived)['checks']['flags']
    roles = original_flags[0].removeprefix('Some frames touch their edge: ').split(', ') if len(original_flags) == 1 else []
    if (not original_flags or not original_flags[0].startswith('Some frames touch their edge: ')
        or original_flags != proof['accepted_original_flags'] or not 1 <= len(roles) <= 3 or set(roles) != set(contacts)
        or proof['rule'] != {'maximum_alpha': 64, 'maximum_contact_pixels_per_role': 8}):
        raise ValueError(f'{key}: unexpected original soft-edge flags or roles')
    for role, sides in contacts.items():
        if (not sides or not set(sides) <= {'top', 'left', 'right'} or role not in report['checks']['frames']
            or not all(type(info['count']) is int and 0 < info['count'] <= 8
                       and type(info['maximum_alpha']) is int and 40 < info['maximum_alpha'] <= 64 for info in sides.values())
            or sum(info['count'] for info in sides.values()) > 8):
            raise ValueError(f'{key}: {role} no longer qualifies for the soft-edge proof')


def verified_assets(key, row, looks):
    if not re.fullmatch(r'[a-z]+-(?:man|woman)/[a-z0-9-]+', key) or key not in looks or looks[key]['legacyKey']:
        raise ValueError(f'{key}: expected a known fresh offline look on origin/main')
    expected = {'source': f'E-0450:{key}', 'canvas': 'v3', 'base': f'img/units/shared/{key}'}
    if any(row.get(name) != value for name, value in expected.items()):
        raise ValueError(f'{key}: unexpected generated asset address or source')
    directory, report, review = publication_evidence(key)
    verify_soft_edge_replay(key, directory, report)
    if report.get('sprite_policy') or review.get('policy') or 'portraitReview' in row:
        approved, _ = verified_delivery(key, directory)
        if row_data(approved) != row_data(row):
            raise ValueError(f'{key}: registry differs from the verified sprite delivery')
    else:
        spec = read(directory / 'spec.json')
        if read(directory / 'concept.json').get('id') != key:
            raise ValueError(f'{key}: review provenance identifies a different look')
        if not report['checks']['ok'] or not completed_height_read(report['read']):
            raise ValueError(f'{key}: required native cut and Luna height checks did not pass')
        if review.get('ok') is not True or review.get('model') != 'gpt-6-luna':
            raise ValueError(f'{key}: no approved Luna visual review')
        cm, drawn = row['cm'], row['drawnCm']
        if (not isinstance(cm, (int, float)) or not isinstance(drawn, (int, float))
            or not math.isfinite(cm) or not math.isfinite(drawn) or not 0 < drawn <= cm
            or cm != spec['height_cm'] or cm != report['height_cm']
            or drawn != delivery_drawn_cm(report, spec)
            or spec.get('_offlinePoseDelivery') != report.get('pose_delivery')):
            raise ValueError(f'{key}: registry and approved spec, fitted height or pose delivery disagree')
    prefix = CANONICAL / key
    if not prefix.parent.resolve(strict=True).is_relative_to(CANONICAL.resolve(strict=True)):
        raise ValueError(f'{key}: canonical asset directory points outside the shared store')
    assets = [*validate(prefix), Path(str(prefix) + '.spec.json')]
    verified = {}
    for asset in assets:
        if asset.is_symlink():
            raise ValueError(f'{key}: expected a regular immutable canonical asset: {asset.name}')
        suffix = asset.name[len(prefix.name):]
        if asset.suffix == '.webp':
            expected_digest = review['sha256'].get('u' + suffix)
        else:
            expected_digest = digest(directory / ('spec.json' if suffix == '.spec.json' else 'u.fx.json'))
        if expected_digest != digest(asset):
            raise ValueError(f'{key}: canonical {asset.name} differs from reviewed work')
        verified[asset.relative_to(ASSET_REPO).as_posix()] = expected_digest
    return verified


class MediaPublicationPending(RuntimeError):
    """Retry the checkpoint when the media repository can be published."""


def media_tree(tip, paths):
    listing = git('ls-tree', '-r', '-z', tip, '--', *paths, cwd=ASSET_REPO)
    result = {}
    for line in listing.split('\0'):
        if not line:
            continue
        info, path = line.split('\t', 1)
        mode, kind, blob = info.split()
        if kind != 'blob' or mode != '100644':
            raise ValueError(f'{path}: expected a regular media file on the remote')
        result[path] = blob
    return result


def verify_local_media_commits(base, paths, tip):
    """Allow retrying our unpushed media, without pushing other local history."""
    commits = git('rev-list', f'{base}..{tip}', cwd=ASSET_REPO).splitlines()
    allowed = set(paths)
    for commit in commits:
        parents = git('rev-list', '--parents', '-1', commit, cwd=ASSET_REPO).split()
        if len(parents) != 2:
            raise MediaPublicationPending('Local media history contains an unpublished merge.')
        changes = git('diff-tree', '--no-commit-id', '--name-status', '--no-renames',
                      '-r', commit, cwd=ASSET_REPO).splitlines()
        if not changes or any(not line.startswith('A\t') or line[2:] not in allowed for line in changes):
            raise MediaPublicationPending('Local media history contains commits outside this checkpoint.')


def publish_media(verified):
    paths = sorted(verified)
    for path in paths:
        if digest(ASSET_REPO / path) != verified[path]:
            raise ValueError(f'{path}: canonical media changed after verification')
    blobs = run('git', 'hash-object', '--no-filters', '--stdin-paths', cwd=ASSET_REPO,
                input=''.join(f'{path}\n' for path in paths)).stdout.splitlines()
    expected = dict(zip(paths, blobs, strict=True))
    try:
        for _ in range(4):
            tip = remote_tip(ASSET_REF, cwd=ASSET_REPO)
            tracked = media_tree(tip, paths)
            if any(blob != expected[path] for path, blob in tracked.items()):
                raise ValueError('Remote media contains different bytes at a reviewed path.')
            if tracked == expected:
                return
            if git('symbolic-ref', '--short', 'HEAD', cwd=ASSET_REPO) != 'main':
                raise MediaPublicationPending('The media checkout must be on main.')
            for marker in ('rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD'):
                git_path = Path(git('rev-parse', '--git-path', marker, cwd=ASSET_REPO))
                if (ASSET_REPO / git_path).exists():
                    raise MediaPublicationPending(f'Media checkout has an active {marker}.')
            head = git('rev-parse', 'HEAD', cwd=ASSET_REPO)
            common = git('merge-base', tip, head, cwd=ASSET_REPO)
            if common != head:
                verify_local_media_commits(common, paths, head)
            if common == head and head != tip:
                git('merge', '--ff-only', tip, cwd=ASSET_REPO)
            elif common not in (tip, head):
                if git('status', '--porcelain', '--untracked-files=no', cwd=ASSET_REPO):
                    raise MediaPublicationPending('Media main advanced while tracked work is dirty.')
                pending = run('git', '-c', 'rebase.updateRefs=false', 'rebase', '--no-autostash', tip,
                              cwd=ASSET_REPO, check=False)
                if pending.returncode:
                    run('git', 'rebase', '--abort', cwd=ASSET_REPO, check=False)
                    raise MediaPublicationPending(pending.stderr.strip())
            local = media_tree('HEAD', paths)
            if any(blob != expected[path] for path, blob in local.items()):
                raise ValueError('Local media contains different bytes at a reviewed path.')
            missing = sorted(expected.keys() - local.keys())
            if missing:
                git('add', '--', *missing, cwd=ASSET_REPO)
                if any(digest(ASSET_REPO / path) != verified[path] for path in missing):
                    raise ValueError('Canonical media changed before commit.')
                git('commit', '--only', '-m', f'v5: publish {len(missing)} reviewed merc assets',
                    '--', *missing, cwd=ASSET_REPO)
            commit = git('rev-parse', 'HEAD', cwd=ASSET_REPO)
            if media_tree(commit, paths) != expected:
                raise ValueError('Committed media bytes differ from the reviewed exports.')
            if git('merge-base', tip, commit, cwd=ASSET_REPO) != tip:
                raise MediaPublicationPending('The local media head changed during checkpoint.')
            verify_local_media_commits(tip, paths, commit)
            pushed = run('git', 'push', 'origin', f'{commit}:refs/heads/main', cwd=ASSET_REPO,
                         check=False, timeout=None)
            if not pushed.returncode:
                return
            if not PUSH_RACE.search(pushed.stderr):
                raise MediaPublicationPending(f'Media push failed: {pushed.stderr.strip()}')
        raise MediaPublicationPending('Media origin/main advanced through all four checkpoint attempts.')
    except RuntimeError as error:
        if isinstance(error, MediaPublicationPending):
            raise
        raise MediaPublicationPending(str(error)) from error


def markdown_at(tip, paths):
    # One cat-file process reads all Markdown so a sparse check can include real
    # link targets without checking out any unrelated game assets.
    requests = ''.join(f'{tip}:{path}\n' for path in paths).encode()
    batch = subprocess.run(['git', 'cat-file', '--batch'], cwd=REPO, env=ENV, check=True,
                           input=requests, capture_output=True, timeout=120).stdout
    offset = 0
    for path in paths:
        end = batch.index(b'\n', offset)
        _, kind, size = batch[offset:end].split()
        if kind != b'blob':
            raise ValueError(f'Tracked Markdown is not a blob: {path}')
        start = end + 1
        offset = start + int(size) + 1
        yield path, batch[start:offset - 1].decode(errors='replace')


def sparse_paths(tip):
    # Record checks read all Markdown and test its repo-relative links. Include
    # those real payloads plus the record system, never placeholder files.
    listing = run('git', 'ls-tree', '-r', '-l', '-z', tip).stdout
    inventory = {}
    for row in listing.split('\0'):
        if not row:
            continue
        info, path = row.split('\t', 1)
        size = info.rsplit(None, 1)[-1]
        inventory[path] = int(size) if size.isdigit() else 0
    root_files = {REGISTRY, 'README.md', '.gitignore', 'tools/rec.mjs', 'tools/assets.txt',
                  'tools/githooks/pre-commit', 'v5/src/engine/params.ts'}
    included = root_files | {path for path in inventory if path.startswith('docs/')}
    markdown = sorted(path for path in inventory if path.endswith('.md')
                      and not path.startswith(('docs/archive/', '.claude/worktrees/')))
    included.update(markdown)
    descendants = {}
    for path in inventory:
        folder = posixpath.dirname(path)
        while folder:
            choice = descendants.get(folder)
            if choice is None or inventory[path] < inventory[choice]:
                descendants[folder] = path
            folder = posixpath.dirname(folder)
    for source, text in markdown_at(tip, markdown):
        text = re.sub(r'```[\s\S]*?```', '', text)
        text = re.sub(r'`[^`\n]*`', '', text)
        for target in re.findall(r'\]\(([^)\s]+)\)', text):
            if re.match(r'^(?:[a-z]+:|#)', target):
                continue
            path = posixpath.normpath(posixpath.join(posixpath.dirname(source), unquote(target.split('#')[0])))
            if path in inventory:
                included.add(path)
            elif path in descendants:
                included.add(descendants[path])
    selected = sorted(included & inventory.keys())
    projected = sum(inventory[path] for path in selected)
    if shutil.disk_usage(PRIVATE).free < 2 * 1024**3 + 2 * projected:
        raise ValueError(f'Checkpoint would use the production disk reserve ({projected} tracked bytes)')
    # Non-cone patterns match individual repository-root paths.
    escaped = [re.sub(r'([\\!?*\[\]])', r'\\\1', path) for path in selected]
    return ''.join('/' + path + '\n' for path in escaped), projected


@contextmanager
def isolated_worktree(tip):
    paths, projected = sparse_paths(tip)
    print(f'Checking records in isolated worktree ({projected} tracked bytes).', file=sys.stderr, flush=True)
    with TemporaryDirectory(dir=PRIVATE, prefix='publish-') as temp:
        worktree = Path(temp) / 'tree'
        git('worktree', 'add', '--detach', '--no-checkout', str(worktree), tip)
        try:
            run('git', 'sparse-checkout', 'set', '--no-cone', '--stdin', cwd=worktree, input=paths)
            git('read-tree', '-mu', 'HEAD', cwd=worktree)
            if git('status', '--porcelain', cwd=worktree):
                raise ValueError('The private detached worktree must start clean')
            yield worktree
        finally:
            # Any modifications belong to this one-use detached worktree only.
            git('worktree', 'remove', '--force', str(worktree))


def validate_records(work):
    run('node', 'tools/rec.mjs', 'links', cwd=work)
    run('node', 'tools/rec.mjs', 'index', cwd=work)
    run('node', 'tools/rec.mjs', 'check', cwd=work)


def validate_clean_record_base(work):
    validate_records(work)
    changed = git('status', '--porcelain', '--untracked-files=no', cwd=work)
    if changed:
        raise ValueError('Fetched origin/main has tracked record drift before publication:\n' + changed)


def publish(snapshot, skip):
    previous = None
    for _ in range(4):
        tip = remote_tip()
        if previous is not None:
            if tip == previous or run('git', 'merge-base', '--is-ancestor', previous, tip, check=False).returncode:
                raise RuntimeError('Push rejected and origin/main did not advance linearly')
        remote = remote_registry(tip)
        new = {key: row for key, row in additions(snapshot, remote).items() if key not in skip}
        if not new:
            return tip, []
        looks = json.loads(git('show', f'{tip}:{LOOKS}'))
        media = {}
        for key, row in new.items():
            media.update(verified_assets(key, row, looks))
        publish_media(media)
        with isolated_worktree(tip) as work:
            validate_clean_record_base(work)
            (work / REGISTRY).write_text(json.dumps({**remote, **new}, indent=2, sort_keys=True) + '\n')
            changes = git('diff', '--name-only', cwd=work).splitlines()
            if changes != [REGISTRY]:
                raise ValueError(f'Unexpected tracked changes after staging the registry: {changes}')
            git('add', '--', REGISTRY, cwd=work)
            if git('diff', '--cached', '--name-only', cwd=work).splitlines() != [REGISTRY]:
                raise ValueError('Checkpoint index contains unexpected files')
            git('commit', '-m', f'v5: publish {len(new)} verified E-0450 merc looks', cwd=work)
            commit = git('rev-parse', 'HEAD', cwd=work)
            if git('rev-parse', 'HEAD^', cwd=work) != tip:
                raise ValueError('Checkpoint parent differs from the fetched origin/main tip')
            pushed = run('git', 'push', 'origin', 'HEAD:refs/heads/main', cwd=work, check=False)
            if pushed.returncode == 0:
                print(json.dumps({'published': list(new), 'commit': commit, 'parent': tip}), flush=True)
                return commit, list(new)
            if not PUSH_RACE.search(pushed.stderr):
                raise RuntimeError(f'Checkpoint push failed: {pushed.stderr.strip()}')
            print('origin/main advanced. Revalidating the registry against its new tip.', flush=True)
            previous = tip
    raise RuntimeError('origin/main advanced through all four checkpoint attempts')


def production_state():
    status = run('systemctl', '--user', 'show', UNIT, '-p', 'ActiveState', '-p', 'InvocationID')
    return dict(line.split('=', 1) for line in status.stdout.splitlines() if '=' in line)


def watch(invocation, skip, period, interval, batch):
    signal.signal(signal.SIGTERM, lambda *_: STOP.set())
    signal.signal(signal.SIGINT, lambda *_: STOP.set())
    cache = remote_registry(remote_tip())
    last_flush = monotonic()
    print(json.dumps({'watching': UNIT, 'invocation': invocation, 'skip': sorted(skip)}), flush=True)
    while True:
        state = production_state()
        running = (state.get('ActiveState') in {'active', 'activating', 'deactivating'}
                   and state.get('InvocationID') == invocation)
        snapshot = read(REPO / REGISTRY)
        waiting = set(additions(snapshot, cache)) - skip
        finishing = STOP.is_set() or not running
        elapsed = monotonic() - last_flush
        if waiting and (len(waiting) >= batch or elapsed >= period or finishing):
            try:
                tip, _ = publish(snapshot, skip)
            except MediaPublicationPending as error:
                print(f'Media publication pending; registry checkpoint held: {error}', file=sys.stderr, flush=True)
                if finishing:
                    raise
            else:
                cache = remote_registry(tip)
                last_flush = monotonic()
        if finishing:
            print('E-0450 production invocation ended. Final checkpoint scan complete.', flush=True)
            return
        STOP.wait(interval)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--dry-run', action='store_true')
    mode.add_argument('--publish', action='store_true', help='Publish one verified registry snapshot and exit')
    mode.add_argument('--watch', metavar='INVOCATION_ID')
    parser.add_argument('--check-worktree', action='store_true', help='Exercise record checks with a clean detached tree in dry-run mode')
    parser.add_argument('--verify', action='append', default=[], metavar='LOOK_ID',
                        help='Validate these local published rows even if already present on origin/main')
    parser.add_argument('--skip', action='append', default=[], metavar='LOOK_ID',
                        help='Leave these known rows to the current coordinator checkpoint')
    parser.add_argument('--batch', type=int, default=10)
    parser.add_argument('--period', type=float, default=1800, help='Maximum seconds between pending checkpoints')
    parser.add_argument('--interval', type=float, default=30, help='Seconds between local registry scans')
    args = parser.parse_args()
    if args.batch < 1 or args.period <= 0 or args.interval <= 0:
        parser.error('Batch, period and interval must be positive.')
    if args.check_worktree and not args.dry_run:
        parser.error('--check-worktree is a dry-run option.')
    if args.watch and not re.fullmatch(r'[0-9a-f]{32}', args.watch):
        parser.error('Provide the systemd E-0450 production invocation ID.')
    PRIVATE.mkdir(parents=True, exist_ok=True)
    with (PRIVATE / ('dry-run.lock' if args.dry_run else 'watch.lock')).open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        if args.dry_run:
            tip = remote_tip(REMOTE_REF + '-dry-run')
            snap = read(REPO / REGISTRY)
            remote = remote_registry(tip)
            looks = json.loads(git('show', f'{tip}:{LOOKS}'))
            pending = additions(snap, remote)
            selected = dict.fromkeys([*pending, *args.verify])
            checked = {key: {'files': len(verified_assets(key, snap[key], looks)), 'on_main': key in remote}
                       for key in selected}
            if args.check_worktree:
                with isolated_worktree(tip) as work:
                    validate_clean_record_base(work)
            print(json.dumps({'mode': 'dry-run', 'worktree_checked': args.check_worktree, 'origin_main': tip, 'checked': checked,
                              'pending': sorted(set(pending) - set(args.skip))}, indent=2))
        elif args.publish:
            publish(read(REPO / REGISTRY), set(args.skip))
        else:
            watch(args.watch, set(args.skip), args.period, args.interval, args.batch)


if __name__ == '__main__':
    main()
