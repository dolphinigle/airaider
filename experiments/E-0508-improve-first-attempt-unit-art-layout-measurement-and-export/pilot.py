#!/usr/bin/env python3
"""Freeze, verify and run the eight first-attempt E-0508 looks."""

import argparse
from concurrent.futures import ThreadPoolExecutor
import fcntl
from html import escape
from importlib import import_module
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from threading import Event

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/first-attempt-pilot-v1').resolve()
RUNTIME = RUN / 'runtime'
PLAN = RUN / 'plan.json'
DRAIN = HERE / 'raw/production-drain.json'
DRAIN_SHA = '921a1273037899439158222ba9fcdf9ef988a0ff001244f11699590d77b42a52'
RENDER = HERE / 'raw/layout-v1/index.json'
SLOTS = Path.home() / 'airaider-data/art-image-slots'
KINDS = ('merc', 'thrall')
MODEL = 'gpt-6.2-sol'
LAYOUT = 'inset-layout-v1'
STOP = Event()
ASSETS = Path.home() / 'airaider/assets/v6'


def experiment(number):
    return next(HERE.parent.glob(f'E-{number}-*'))


sys.path.insert(0, str(experiment('0499')))
previous = import_module('merc-resume')
receipt, trial, producer = previous.receipt, previous.trial, previous.producer
checkpoint = previous.checkpoint
read, digest, hashes, once = previous.read, previous.digest, previous.hashes, previous.claim
OPERATOR = trial.OPERATOR.relative_to(REPO)
ROLES = receipt.ROLES
CASES = HERE / 'pilot-looks.json'
HELPER = HERE / 'combined-review-preflight.py'
TEMPLATE = Path('v6/tools/merc-looks/t-inset-mag.png')


def command(*args, **kwargs):
    return subprocess.run(args, cwd=REPO, env=producer.ENV, check=True, text=True, **kwargs)


def roster():
    looks = read(CASES)
    drain = read(DRAIN)
    if digest(DRAIN) != DRAIN_SHA or set(looks) != set(KINDS):
        raise ValueError('Production drain or pilot candidate groups changed')
    for kind in KINDS:
        keys = [row['id'] for row in looks[kind]]
        if len(keys) != 4 or len(set(keys)) != 4 or not set(keys) <= set(drain[kind]['untouched_ids']):
            raise ValueError(f'{kind}: four distinct untouched IDs required')
    return looks


def tool_path(kind):
    return Path('v6/tools') / f'{kind}-looks'


def check_untouched(looks):
    captures = {
        'merc': [experiment('0505') / 'raw' / root / 'window-1'
                 for root in ('vignette-v1', 'vignette-v2-fair')],
        'thrall': [experiment('0506') / 'raw' / root for root in ('vignette-v1', 'vignette-v2')],
    }
    remote = checkpoint.remote_registry(checkpoint.remote_tip())
    media_tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=checkpoint.ASSET_REPO)
    assets = checkpoint.git('ls-tree', '-r', '--name-only', media_tip, '--',
                            'v6/merc-looks', 'v6/thrall-looks', cwd=checkpoint.ASSET_REPO)
    media_paths = set(assets.splitlines())
    installed, _ = previous.live_state()
    for kind, rows in looks.items():
        catalog = read(REPO / tool_path(kind) / 'looks.json')
        for row in rows:
            key = row['id']
            target = ASSETS / f'{kind}-looks' / key
            relative = str(target.relative_to(checkpoint.ASSET_REPO))
            overlaps = any(path.startswith((relative + '/', relative + '.', relative + '-'))
                           for path in media_paths)
            if (overlaps or any(receipt.exists(path / key) for path in captures[kind])
                    or not catalog.get(key) or catalog[key].get('legacyKey')
                    or catalog[key].get('designerApproved') or receipt.exists(target)
                    or any(target.parent.glob(f'{target.name}.*'))
                    or any(target.parent.glob(f'{target.name}-*.webp'))
                    or (kind == 'merc' and (key in installed or key in remote))
                    or (kind == 'thrall' and catalog[key].get('origin') != 'new')):
                raise ValueError(f'{kind}/{key}: production, registry or canonical media overlaps')


def stopped_units():
    names = command('systemctl', '--user', 'list-units', '--state=active,activating',
                    '--no-legend', 'airaider-e050[56]-*', capture_output=True).stdout.splitlines()
    if any(('.service' in row and 'gallery' not in row) or '.timer' in row for row in names):
        raise ValueError('Earlier production is active or scheduled')
    stopped = read(DRAIN)['sources_sha256']
    if any(digest(REPO / filename) != sha for filename, sha in stopped.items()):
        raise ValueError('A receipt from the stopped production changed')


def publication_code():
    wrapper = experiment('0506') / 'media.py'
    dependencies = (wrapper, *(Path(module.__file__) for module in
                    (previous, receipt, trial, producer, previous.publish, checkpoint)),
                    *(REPO / tool_path('merc')).glob('*.py'))
    return tuple(path.relative_to(REPO) for path in dependencies)


def dependency_roots():
    return ('v5/src', 'v5/package.json', 'v5/tsconfig.json', 'v5/server/unitart',
            'v6/tools/merc-looks', 'v6/tools/thrall-looks', 'tools/art_vision.py', 'tools/fx-read.py',
            OPERATOR, trial.TEMPLATE.relative_to(REPO), trial.TEMPLATE.with_name('t-v76-idle.png').relative_to(REPO),
            (experiment('0492') / 'recovery-webp.c').relative_to(REPO),
            HERE.relative_to(REPO) / 'pilot.py', CASES.relative_to(REPO), HELPER.relative_to(REPO),
            *publication_code())


def freeze():
    roots = dependency_roots()
    command('git', 'diff', '--quiet', 'HEAD', '--', *roots)
    files = command('git', 'ls-files', '--', *roots, capture_output=True).stdout.splitlines()
    required = {str(path) for path in (TEMPLATE, tool_path('merc') / 'alpha_export.py',
                tool_path('merc') / 'scale_review.py', HELPER.relative_to(REPO), 'tools/fx-read.py')}
    if missing := required - set(files):
        raise ValueError(f'Commit the pending procedure dependencies first: {", ".join(sorted(missing))}')
    manifest = hashes(REPO, files)
    RUN.mkdir(parents=True, exist_ok=False)
    for name in files:
        target = RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(REPO / name, target)
    if hashes(RUNTIME, files) != manifest or hashes(REPO, files) != manifest:
        raise ValueError('Procedure changed during snapshot')
    (RUNTIME / 'v5/node_modules').symlink_to((REPO / 'v5/node_modules').resolve(strict=True))
    for exp in ('0505', '0506'):
        old = experiment(exp)
        target = RUNTIME / old.relative_to(REPO) / 'raw'
        target.parent.mkdir(parents=True, exist_ok=True)
        target.symlink_to((old / 'raw').resolve(strict=True), target_is_directory=True)
    return manifest


def prepare_look(kind, key, render):
    work = RUN / kind / key
    command(RUNTIME / 'v5/node_modules/.bin/tsx', RUNTIME / tool_path(kind) / 'prepare.ts',
            key, work, '--inset-layout', capture_output=True)
    inputs = hashes(work, (*trial.PREPARED, *(('prepared.json',) if kind == 'thrall' else ())))
    spec = read(work / 'spec.json')
    concept = read(work / 'concept.json')
    pose = spec['poses']['splash']
    if (spec['_offlineArtLayout'] != LAYOUT or not pose.strip() or not spec['vignette'].strip()
            or spec['vignette'] != concept['vignette'].strip() or spec['vignette'] in pose
            or digest(work / 'template.png') != digest(RUNTIME / TEMPLATE)
            or (kind == 'thrall' and read(work / 'prepared.json')['renderer'] != LAYOUT)
            or any(inputs[f'{role}-prompt.txt'] != render[role]['sha256'] for role in ROLES)):
        raise ValueError(f'{kind}/{key}: exact inset, vignette or prompt check failed')
    return {'inputs': inputs, 'words': {role: render[role]['insetWords'] for role in ROLES}}


def capture():
    looks = roster()
    stopped_units()
    check_untouched(looks)
    render = {(row['kind'], row['id']): row for row in read(RENDER)}
    manifest = freeze()
    rows = {}
    for kind, candidates in looks.items():
        rows[kind] = {row['id']: prepare_look(kind, row['id'], render[kind, row['id']]) for row in candidates}
    plan = {'at': trial.timestamp(), 'checkout': command('git', 'rev-parse', 'HEAD',
            capture_output=True).stdout.strip(), 'drain_sha256': DRAIN_SHA,
            'render_index_sha256': digest(RENDER), 'source_sha256': manifest, 'looks': rows,
            'publication_sha256': {str(path): manifest[str(path)] for path in publication_code()},
            'layout': LAYOUT, 'maximum_image_calls': 16, 'maximum_luna_reads': 8}
    once(PLAN, plan)
    print(digest(PLAN), flush=True)


def check_plan(expected):
    plan = read(PLAN)
    looks = roster()
    if (digest(PLAN) != expected or plan['drain_sha256'] != DRAIN_SHA or plan['layout'] != LAYOUT
            or plan['render_index_sha256'] != digest(RENDER)
            or hashes(RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(REPO, plan['publication_sha256']) != plan['publication_sha256']
            or set(plan['looks']) != set(KINDS)
            or plan['maximum_image_calls'] != 16 or plan['maximum_luna_reads'] != 8):
        raise ValueError('Prepared capture or procedure changed')
    for kind in KINDS:
        if list(plan['looks'][kind]) != [row['id'] for row in looks[kind]]:
            raise ValueError(f'{kind}: captured order differs from pilot allowlist')
        for key, row in plan['looks'][kind].items():
            if hashes(RUN / kind / key, row['inputs']) != row['inputs']:
                raise ValueError(f'{kind}/{key}: prepared inputs changed')
    return plan


def verify_exports(directory):
    """Check the all-frame delivery and bind its serialized combined-read evidence."""
    script = RUNTIME / tool_path('thrall') / 'thrall_review.py'
    result = command(sys.executable, script, 'verify', directory, capture_output=True)
    proof = json.loads(result.stdout)
    if (len(proof['sha256']) != 21 or proof['portraits'] != 'pending'
            or hashes(directory, proof['sha256']) != proof['sha256']):
        raise ValueError('Expected fourteen sprites, five splash/face cutouts, FX and spec')
    return proof


def preflight(expected):
    check_plan(expected)
    folder = RUN / 'offline-preflight'
    result = command(sys.executable, RUNTIME / HELPER.relative_to(REPO), folder, capture_output=True)
    manifest = read(folder / 'manifest.json')
    passed = folder / 'thrall-normal'
    proof = verify_exports(passed)
    if (manifest['provider_calls'] or manifest['combined_reads_simulated'] != 1
            or len(manifest['captures']) != 4
            or not manifest['legacy_prompts_byte_exact'] or not manifest['normalization_replayed']):
        raise ValueError('Missing combined review offline proof')
    sample = passed / 'u-attack.webp'
    original = sample.read_bytes()
    try:
        sample.write_bytes(original + b'tampered')
        test_rejected = subprocess.run([sys.executable, RUNTIME / tool_path('thrall') / 'thrall_review.py',
                                        'verify', passed], stdout=subprocess.DEVNULL,
                                       stderr=subprocess.DEVNULL, env=producer.ENV).returncode
        if test_rejected != 65:
            raise ValueError('The receipt check accepted a modified export')
    finally:
        sample.write_bytes(original)
    verified = {'plan_sha256': expected, 'manifest_sha256': digest(folder / 'manifest.json'),
                'delivery_proof': proof, 'mutated_export_rejected': True,
                'receipt_sha256': digest(passed / 'sprite-read.json'),
                'log': result.stdout}
    once(RUN / 'preflight.json', verified)
    print(digest(RUN / 'preflight.json'), flush=True)


def stopped():
    return STOP.is_set() or (RUN / 'stop').exists()


def record(work, stage, detail=''):
    once(work / 'pilot-result.json', {'at': trial.timestamp(), 'stage': stage, 'detail': detail[-4000:]})
    return stage


def draw_role(work, key, role, inputs, operator):
    ordered = receipt.refs(work, role)
    if any(receipt.exists(work / name) for name in receipt.role_files(role)):
        raise ValueError(f'{key}/{role}: existing image evidence')
    once(work / f'{role}-request.json', {'at': trial.timestamp(), 'model': MODEL, 'transparent': role == 'splash',
         'prompt_sha256': inputs[f'{role}-prompt.txt'], 'references_in_order': ordered})
    code, output = producer.run_phase(work, 'draw', ['bash', '-c', operator, RUNTIME / OPERATOR, work, role])
    once(work / f'{role}-outcome.json', {'at': trial.timestamp(), 'returncode': code,
         'sha256': hashes(work, receipt.saved(work, role))})
    if inputs != hashes(work, inputs) or receipt.refs(work, role) != ordered:
        raise ValueError(f'{key}/{role}: image request or reference changed')
    if code == 0:
        receipt.completed(work, role, inputs)
        return None
    if code == 65 and (work / f'{role}.candidate.png').is_file() and not (work / f'{role}.hold').exists():
        return record(work, 'source hold', output)
    STOP.set()
    return record(work, 'provider or unresolved source stop', output)


def review(work, kind):
    tool = RUNTIME / tool_path(kind)
    if kind == 'merc':
        prep = [tool / 'sprite_review.py', work, '--prepare-only']
        draw = [tool / 'sprite_review.py', work]
    else:
        prep = [tool / 'thrall_review.py', 'prepare', work]
        draw = [tool / 'thrall_review.py', 'read', work]
    code, output = producer.run_phase(work, 'sprite-code', [sys.executable, *prep])
    if code == 65:
        return record(work, 'native hold', output)
    if code:
        raise ValueError(f'Offline sprite code failed with exit {code}: {output[-400:]}')
    code_evidence = read(work / 'sprite-prepared.json')
    if code_evidence['view_format'] != 'cropped-attack-v1' or any((work / name).exists() for name in
            ('sprite-read.json', 'sprite-read-inflight.json')):
        raise ValueError('The code gate did not stage a fresh combined review')
    if stopped():
        return record(work, 'deferred')
    once(work / 'sprite-review-request.json', {'at': trial.timestamp(), 'model': 'gpt-6-luna', 'effort': 'medium',
         'code_evidence_sha256': digest(work / 'sprite-prepared.json')})
    code, output = producer.run_phase(work, 'sprite-review', [sys.executable, *draw])
    if code == 65 and (work / 'sprite-read.json').is_file() and not producer.PROVIDER_LIMIT.search(output):
        return record(work, 'sprite hold', output)
    if code or not (work / 'sprite-read.json').is_file():
        raise ValueError(f'Combined read outcome needs reconciliation, exit {code}: {output[-400:]}')
    if kind == 'thrall':
        verify_exports(work)
    else:
        trial.verified_delivery(read(work / 'concept.json')['id'], work)
    return record(work, 'verified')


def run_look(kind, key, row, slot, operator):
    if stopped():
        return 'unstarted'
    work = RUN / kind / key
    with (SLOTS / f'slot-{slot}.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if stopped():
                return 'unstarted'
            if hashes(work, row['inputs']) != row['inputs']:
                raise ValueError('Prepared inputs changed before the first image request')
            once(work / 'claim.json', {'at': trial.timestamp(), 'slot': slot, 'look': key, 'inputs': row['inputs']})
            for role in ROLES:
                if stopped():
                    return record(work, 'deferred')
                result = draw_role(work, key, role, row['inputs'], operator)
                if result:
                    return result
            return review(work, kind)
        except (OSError, KeyError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
            STOP.set()
            return record(work, 'blocked', str(error))


def publish(plan):
    if hashes(REPO, plan['publication_sha256']) != plan['publication_sha256']:
        raise ValueError('Publication code changed after capture')
    sys.path.insert(0, str(experiment('0506')))
    thrall_media = import_module('media')
    trial.RUN = RUN / 'merc'
    approved = {}
    for kind in KINDS:
        for key in plan['looks'][kind]:
            work = RUN / kind / key
            if read(work / 'pilot-result.json', {}).get('stage') != 'verified':
                continue
            for role in ROLES:
                receipt.completed(work, role, plan['looks'][kind][key]['inputs'])
            if kind == 'merc':
                approved[key], _ = trial.verified_delivery(key, work)
            else:
                thrall_media.publish(RUN, key, work, producer, checkpoint)
    if approved:
        previous.publish.publish(approved)


def gallery(plan):
    merc = read(RUN / 'merc/publication.json', {}).get('verified', [])
    thrall = read(RUN / 'verified-index.json', {})
    entries, cards = {}, []
    for kind in KINDS:
        entries[kind] = {}
        for key in plan['looks'][kind]:
            work = RUN / kind / key
            row = read(work / 'pilot-result.json', {'stage': 'unstarted', 'detail': ''})
            files = [*sorted(work.glob('*-request.json')), *sorted(work.glob('*-outcome.json')), *sorted(work.glob('*.candidate.png')),
                     *(work / name for name in ('splash.png', 'sheet.png', 'sprite-read.json',
                       'report.json', 'review.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png',
                       'spec.json', 'concept.json', 'u.fx.json', 'sprite-prepared.json', 'sprite-review-prompt.txt',
                       'game-strip.jpg')), *sorted(work.glob('u-*.webp'))]
            files = [path for path in files if path.is_file()]
            entries[kind][key] = {**row, 'published': key in (merc if kind == 'merc' else thrall),
                                  'files_sha256': hashes(RUN, [str(path.relative_to(RUN)) for path in files])}
            links = ' · '.join(f'<a href="{escape(str(path.relative_to(RUN)))}">{escape(path.name)}</a>' for path in files)
            views = ''.join(f'<img alt="{name}" src="{escape(str((work / name).relative_to(RUN)))}">'
                            for name in ('splash.png', 'sheet.png', 'u-splash.webp', 'game-strip.jpg')
                            if (work / name).is_file())
            cards.append(f'<article><h2>{kind} · {escape(key)}</h2><p>{escape(row["stage"])}</p>{views}'
                         f'<p>{links}</p></article>')
    producer.marker(RUN / 'receipt-index.json', entries)
    (RUN / 'index.html').write_text('<!doctype html><meta charset="utf-8"><title>E-0508 first attempts</title>'
        '<style>body{font:16px system-ui;background:#222;color:#eee;max-width:1160px;margin:auto;padding:20px}'
        'img{max-width:48%;max-height:520px;margin:8px 1% 0 0}a{color:#abd9ff}article{margin:32px 0}</style>'
        '<h1>E-0508 first-attempt pilot</h1>' + ''.join(cards))
    return entries


def run(expected, checked):
    with (RUN / 'run.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        plan = check_plan(expected)
        check = read(RUN / 'preflight.json')
        folder = RUN / 'offline-preflight'
        if (check['plan_sha256'] != expected or digest(RUN / 'preflight.json') != checked
                or digest(folder / 'manifest.json') != check['manifest_sha256']
                or digest(folder / 'thrall-normal/sprite-read.json') != check['receipt_sha256']
                or verify_exports(folder / 'thrall-normal') != check['delivery_proof']):
            raise ValueError('Offline preflight hash does not match the reviewed pilot')
        if (RUN / 'started.json').exists() or any(RUN.glob('*/*/*/*-request.json')) or stopped():
            raise ValueError('A pilot attempt or stop already exists')
        stopped_units()
        check_untouched(roster())
        SLOTS.mkdir(parents=True, exist_ok=True)
        producer.RUN = RUN
        producer.ENV['PYTHONDONTWRITEBYTECODE'] = '1'
        once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': expected, 'preflight_sha256': checked})
        operator = (RUNTIME / OPERATOR).read_text()
        merc = list(plan['looks']['merc'].items())
        thrall = list(plan['looks']['thrall'].items())

        def worker(kind, rows, slot):
            for key, row in rows:
                if stopped():
                    break
                print(kind, key, run_look(kind, key, row, slot, operator), flush=True)

        error = None
        try:
            worker('merc', merc[:1], 0)
            with ThreadPoolExecutor(max_workers=3) as pool:
                jobs = (pool.submit(worker, 'merc', merc[1::2], 0), pool.submit(worker, 'merc', merc[2::2], 1),
                        pool.submit(worker, 'thrall', thrall, 2))
                for job in jobs:
                    job.result()
        finally:
            try:
                publish(plan)
            except (OSError, KeyError, ValueError, RuntimeError, subprocess.SubprocessError) as failure:
                error = str(failure)
            results = gallery(plan)
            once(RUN / 'finished.json', {'at': trial.timestamp(), 'stopped': stopped(), 'publication_error': error,
                 'results': {kind: {key: row['stage'] for key, row in rows.items()}
                             for kind, rows in results.items()}})
        return 75 if error or stopped() else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('roster', 'capture', 'preflight', 'run', 'status'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('preflight_sha', nargs='?')
    args = parser.parse_args()
    if args.action == 'roster':
        print(json.dumps(roster(), indent=2))
    elif args.action == 'capture':
        capture()
    elif args.action == 'preflight':
        preflight(args.plan_sha)
    elif args.action == 'run':
        return run(args.plan_sha, args.preflight_sha)
    else:
        print(json.dumps(read(RUN / 'finished.json', {'prepared': PLAN.exists(),
                         'started': (RUN / 'started.json').exists()}), indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
