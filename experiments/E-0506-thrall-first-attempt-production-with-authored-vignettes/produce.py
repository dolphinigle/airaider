#!/usr/bin/env python3
"""Run the untouched thrall catalog through the reviewed vignette renderer."""

import argparse
from collections import Counter
from contextlib import contextmanager
import fcntl
from pathlib import Path
import shutil
import signal
import subprocess
import sys

sys.dont_write_bytecode = True
SCRIPT = Path(__file__).resolve()
HERE = SCRIPT.parent
REPO = HERE.parents[1]


def experiment(number):
    return next(HERE.parent.glob(f'E-{number}-*'))


sys.path.insert(0, str(experiment('0497')))
import pilot
import checkpoint

trial, producer = pilot.trial, pilot.producer
digest, hashes, once, read = pilot.digest, pilot.hashes, pilot.once, pilot.read
TOOLS = Path('v6/tools/thrall-looks')
FIRST_START = (HERE / 'raw/vignette-v1').resolve()
RUN = (HERE / 'raw/vignette-v2').resolve()
RUNTIME = RUN / 'runtime'
PLAN = RUN / 'plan.json'
PILOT = experiment('0497')
FORGE = experiment('0502')
REVIEWED = experiment('0501') / 'raw/render-v5/index.json'
REVIEWED_SHA = '6ac367467ba6007b487be7bed397b6d8563ef933d902d2c173c0446549c6ae7a'
CATALOG_SHA = 'cb1094ff6df77dbf6662fee03bb495d2f80a39c50d5fd7864a27ba7d7a52c52e'
PRIMARY = 'westerner-woman/thrall-smithing-2'
OPERATOR = trial.OPERATOR.relative_to(REPO)
TEMPLATE = trial.TEMPLATE.relative_to(REPO)
MEDIA = Path('v6/thrall-looks')
SLOTS = Path.home() / 'airaider-data/art-image-slots'
INPUTS = (*trial.PREPARED, 'prepared.json')
RENDER_HASHES = {
    'concept.json': 'conceptSha256', 'spec.json': 'specSha256',
    'splash-prompt.txt': 'splashSha256', 'sheet-prompt.txt': 'sheetSha256',
}


def old_evidence():
    records = [PILOT / 'pilot-v5-completion.json', FORGE / 'pilot-completion.json']
    files = {str(path): digest(path) for path in records}
    sources = {}
    for key, row in read(records[0])['looks'].items():
        sources[key] = (PILOT / 'raw/thrall-pilot-v5' / key, row['sources'])
    forge = read(records[1])['cases']['forge']
    sources[forge['look']] = (FORGE / 'raw/vignette-pilot-v1/forge', {'splash': forge['source_sha256']})
    if len(sources) != 9:
        raise ValueError('Expected eight archived pilot pairs and one archived forge splash')
    for key, (directory, roles) in sources.items():
        if read(directory / 'concept.json')['id'] != key:
            raise ValueError(f'{key}: retained art has a different concept ID')
        for role, sha in roles.items():
            native = directory / f'{role}.png'
            outcome = directory / f'{role}-outcome.json'
            if digest(native) != sha or read(outcome)['sha256'][native.name] != sha:
                raise ValueError(f'{key}: retained {role} differs from its receipt')
            files.update(hashes(Path('/'), [str(native), str(outcome)]))
    return sorted(sources), files


def check_unused(key):
    if (checkpoint.ASSET_REPO / MEDIA / key).exists():
        raise ValueError(f'{key}: existing shared art takes priority')
    legacy = REPO / 'v5/public/img/units' / key
    if any(legacy.parent.glob(f'{legacy.name}-*.webp')):
        raise ValueError(f'{key}: existing legacy files take priority')


def stopped_first_start():
    terminal = FIRST_START / 'finished.json'
    outcome = read(terminal)
    if (not (FIRST_START / 'stop').is_file() or outcome['reason'] != 'operator stop'
            or any(outcome['requests'].values()) or any(outcome['native'].values())
            or outcome['combined_reads'] or outcome['stages'] != {'unstarted': 1504}
            or any(FIRST_START.glob('*/*/claim.json'))):
        raise ValueError('The first scheduler must finish without claiming any provider work')
    return hashes(Path('/'), [str(FIRST_START / name) for name in
                              ('plan.json', 'started.json', 'finished.json', 'stop')])


def snapshot():
    python = [REPO / 'tools/art_vision.py', REPO / 'tools/fx-read.py',
              experiment('0492') / 'recovery-webp.c']
    paths = subprocess.check_output(
        ['git', 'ls-files', '--', 'v5/src', 'v5/package.json', 'v5/tsconfig.json', 'v5/server/unitart',
         'v6/tools/merc-looks', str(TOOLS), OPERATOR, TEMPLATE, *python], cwd=REPO, text=True
    ).splitlines()
    before = hashes(REPO, paths)
    for name in paths:
        target = RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(REPO / name, target)
    (RUNTIME / 'v5/node_modules').symlink_to((REPO / 'v5/node_modules').resolve(strict=True))
    if hashes(RUNTIME, before) != before:
        raise ValueError('Source changed during capture')
    return before


def capture():
    if digest(REVIEWED) != REVIEWED_SHA or digest(REPO / TOOLS / 'looks.json') != CATALOG_SHA:
        raise ValueError('The reviewed catalog or render index changed')
    old_keys, old_files = old_evidence()
    old_files.update(stopped_first_start())
    catalog = read(REPO / TOOLS / 'looks.json')
    old_keys = set(old_keys)
    keys = {key for key, look in catalog.items() if look['origin'] == 'new'}
    if len(catalog) != 1890 or len(keys) != 1513 or not old_keys <= keys:
        raise ValueError('Catalog does not match the reviewed inventory')
    keys -= old_keys
    ordered = [PRIMARY, *sorted(keys - {PRIMARY}, key=lambda key: (catalog[key]['slot'], key.split('/')[1], key))]
    if set(ordered) != keys or len(ordered) != 1504:
        raise ValueError('Expected exactly 1,504 untouched candidates')
    for key in ordered:
        check_unused(key)
        if not catalog[key]['vignette'].strip() or not catalog[key]['splash'].strip():
            raise ValueError(f'{key}: a separate vignette and pose are required')
    reviewed = {row['id']: row for row in read(REVIEWED) if row['kind'] == 'thrall' and row['id'] in keys}
    if reviewed.keys() != keys:
        raise ValueError('An untouched look lacks a reviewed preparation')
    RUN.mkdir(parents=True, exist_ok=False)
    manifest = snapshot()
    if manifest[str(TOOLS / 'looks.json')] != CATALOG_SHA:
        raise ValueError('Frozen catalog differs from the reviewed catalog')
    plan = {'at': trial.timestamp(), 'look_ids': ordered, 'excluded_prior_art': sorted(old_keys),
            'prior_sha256': old_files, 'reviewed_index_sha256': REVIEWED_SHA, 'reviewed': reviewed,
            'source_sha256': manifest, 'controller_sha256': hashes(REPO, [
                str(path.relative_to(REPO)) for path in
                (SCRIPT, HERE / 'media.py', Path(pilot.__file__), Path(trial.__file__),
                 Path(producer.__file__), Path(checkpoint.__file__))
            ]), 'maximum_image_requests': 2 * len(ordered), 'maximum_combined_reads': len(ordered),
            'workers': 1, 'shared_worker_limit': 3, 'draw_model': 'gpt-6.2-sol',
            'vision_model': 'gpt-6-luna', 'vision_effort': 'medium', 'paid_api_usd': 0}
    once(PLAN, plan)
    prepare_look(PRIMARY, plan)
    print(digest(PLAN), flush=True)


def check_plan(expected):
    plan = read(PLAN)
    ids = plan['look_ids']
    if (digest(PLAN) != expected or len(set(ids)) != len(ids) or len(ids) != 1504
            or ids[0] != PRIMARY or set(ids) != plan['reviewed'].keys()
            or set(ids) & set(plan['excluded_prior_art'])
            or plan['maximum_image_requests'] != 3008 or plan['maximum_combined_reads'] != 1504
            or hashes(Path('/'), plan['prior_sha256']) != plan['prior_sha256']
            or hashes(RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(REPO, plan['controller_sha256']) != plan['controller_sha256']):
        raise ValueError('The frozen plan, prior receipts or controller differs')
    return plan


def prepare_look(key, plan):
    check_unused(key)
    work = RUN / key
    if not work.exists():
        subprocess.run([pilot.NODE_BIN / 'node', RUNTIME / 'v5/node_modules/.bin/tsx',
                        RUNTIME / TOOLS / 'prepare.ts', key, work],
                       cwd=RUNTIME, env=producer.ENV, check=True, capture_output=True, text=True)
    if sorted(path.name for path in work.iterdir()) != sorted(INPUTS):
        raise ValueError(f'{key}: only untouched prepared directories can enter the queue')
    spec, concept = [read(work / name) for name in ('spec.json', 'concept.json')]
    prepared = read(work / 'prepared.json')
    inputs = hashes(work, INPUTS)
    vignette = spec.get('vignette', '')
    if (concept['id'] != key or concept['origin'] != 'new' or not vignette
            or concept['vignette'].strip() != vignette or vignette in spec['poses']['splash']
            or prepared['sha256'] != {name: inputs[name] for name in trial.PREPARED}
            or inputs['template.png'] != plan['source_sha256'][str(TEMPLATE)]
            or any(inputs[name] != plan['reviewed'][key][field] for name, field in RENDER_HASHES.items())):
        raise ValueError(f'{key}: preparation does not match the independently reviewed version')
    return inputs


def stopped():
    return producer.STOP.is_set() or (RUN / 'stop').exists()


def slot_timeout(_signal, _frame):
    raise TimeoutError('Checking the shared slot stop marker')


@contextmanager
def image_slot():
    SLOTS.mkdir(parents=True, exist_ok=True)
    with (SLOTS / 'slot-2.lock').open('a') as lock:
        previous = signal.signal(signal.SIGALRM, slot_timeout)
        try:
            while not stopped():
                signal.setitimer(signal.ITIMER_REAL, 30)
                try:
                    fcntl.flock(lock, fcntl.LOCK_EX)
                except TimeoutError:
                    continue
                break
        finally:
            signal.setitimer(signal.ITIMER_REAL, 0)
            signal.signal(signal.SIGALRM, previous)
        yield None if stopped() else 2


def status(plan):
    work = [RUN / key for key in plan['look_ids']]
    stages = Counter(read(path / 'result.json', {}).get('stage', 'unstarted') for path in work)
    return {'planned': len(work), 'stages': dict(stages),
            'requests': {role: sum((path / f'{role}-request.json').exists() for path in work)
                         for role in trial.ROLES},
            'native': {role: sum((path / f'{role}.png').exists() for path in work) for role in trial.ROLES},
            'combined_reads': sum((path / 'sprite-read.json').exists() for path in work),
            'published': len(read(RUN / 'verified-index.json', {}))}


def run(expected):
    from media import publish

    with (RUN / 'run.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        plan = check_plan(expected)
        if (RUN / 'started.json').exists() or any(RUN.glob('*/*/*-request.json')):
            raise ValueError('This capture already has a production claim')
        pilot.worker_env()
        pilot.RUN, pilot.TOOLS = RUN, RUNTIME / TOOLS
        trial.OPERATOR = RUNTIME / OPERATOR
        operator = trial.OPERATOR.read_text()
        signals = (signal.SIGINT, signal.SIGTERM)
        for sig in signals:
            signal.signal(sig, producer.request_stop)
        once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': expected})
        trial.quota_snapshot(RUN / 'quota-before.json')
        reason = 'inventory exhausted'
        try:
            for key in plan['look_ids']:
                if stopped():
                    reason = 'operator stop'
                    break
                if shutil.disk_usage(RUN).free < producer.RESERVE + 4 * producer.PAIR_BUDGET:
                    raise ValueError('Draw would cross the working disk reserve')
                inputs = prepare_look(key, plan)
                with image_slot() as slot:
                    if slot is None:
                        reason = 'operator stop'
                        break
                    work = RUN / key
                    once(work / 'claim.json', {'at': trial.timestamp(), 'look': key, 'slot': slot,
                                              'prepared_sha256': inputs})
                    stage, code, detail = pilot.run_look(key, inputs, operator)
                once(work / 'result.json', {'look': key, 'stage': stage, 'returncode': code,
                                            'detail': detail})
                print(key, stage, code, flush=True)
                if stage == 'verified':
                    publish(RUN, key, work, producer, checkpoint)
                elif code != 65 or stage in trial.ROLES or producer.PROVIDER_LIMIT.search(detail):
                    reason = f'{key}: {stage}, exit {code}'
                    return code or 75
                elif stage in ('read', 'verify') and not (work / 'sprite-read.json').exists():
                    raise ValueError(f'{key}: a combined read returned without a receipt')
            return 0
        except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
            reason = str(error)
            raise
        finally:
            trial.quota_snapshot(RUN / 'quota-after.json')
            once(RUN / 'finished.json', {'at': trial.timestamp(), 'reason': reason, **status(plan)})


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('action', choices=('capture', 'run', 'status'))
    args.add_argument('--plan-sha256')
    options = args.parse_args()
    if options.action == 'capture':
        capture()
    elif options.action == 'status':
        print(status(read(PLAN)))
    elif options.plan_sha256:
        return run(options.plan_sha256)
    else:
        args.error('Run requires the captured plan SHA-256.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
