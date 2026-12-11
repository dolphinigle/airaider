#!/usr/bin/env python3
"""Continue untouched E-0508 looks after explicit acceptance of the bounded pilot."""

import argparse
from concurrent.futures import ThreadPoolExecutor, wait
import fcntl
from importlib import import_module
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from time import time

import pilot

queue, receipt = pilot.previous, pilot.receipt
read, hashes, digest, once = pilot.read, pilot.hashes, pilot.digest, pilot.once
producer, trial, checkpoint = pilot.producer, pilot.trial, pilot.checkpoint
SCRIPT = Path(__file__).resolve()
followup = import_module('pilot-followup')
grounded = import_module('pilot-grounded')
INITIAL_PILOT_ROOT = pilot.RUN
INITIAL_PILOT_PLAN = pilot.PLAN
SECOND_PILOT_ROOT = followup.RUN
SECOND_PILOT_PLAN = followup.PLAN
PILOT_ROOT = grounded.RUN
PILOT_PLAN = grounded.PLAN
RECONCILED = PILOT_ROOT.with_name('grounded-first-read-v1')
RECONCILED_PLAN = RECONCILED / 'plan.json'
RUN = PILOT_ROOT.with_name('fresh-production-v4')
CAPTURE = RUN / 'capture.json'
PREFIX = 'airaider-e0508-fresh-production-v4-w'
prepare_source = followup.prepare
SLOTS = {'merc': (0, 1), 'thrall': (2,)}
SCOPE = {'both': tuple(SLOTS), 'merc': ('merc',)}
COHORT_SIZE = {'merc': 1583, 'thrall': 1447}
EDGE_POLICY = 'registered-divider-blend-v1'
REVIEW_FILES = ('v6/tools/merc-looks/sprite_review.py', 'v6/tools/thrall-looks/thrall_review.py')
sys.path.insert(0, str(pilot.experiment('0506')))
media = import_module('media')


def prepared_pilot():
    original = read(PILOT_PLAN)
    original_terminal = read(PILOT_ROOT / 'finished.json')
    plan = read(RECONCILED_PLAN)
    outcome = read(RECONCILED / 'finished.json')
    started = read(RECONCILED / 'started.json')
    if (original['initial_evidence'] != grounded.evidence()
            or original['visual_view'] != grounded.VIEW
            or original['review_format'] != followup.FORMAT or original['thrall_profile'] != followup.PROFILE
            or hashes(PILOT_ROOT / 'runtime', original['source_sha256']) != original['source_sha256']
            or started['plan_sha256'] != digest(RECONCILED_PLAN)
            or hashes(PILOT_ROOT, plan['prior_evidence_sha256']) != plan['prior_evidence_sha256']
            or plan['maximum_image_calls'] != 0 or plan['maximum_luna_reads'] != 2
            or plan['native_edge_policy'] != EDGE_POLICY or plan['visual_view'] != grounded.VIEW
            or plan['review_format'] != followup.FORMAT or outcome['source_image_calls'] != 0
            or outcome['first_review_requests'] != 2 or outcome['first_review_receipts'] != 2
            or outcome.get('problem') or outcome.get('publication_error')
            or hashes(RECONCILED / 'runtime', plan['source_sha256']) != plan['source_sha256']
            or any(plan['source_sha256'][str(path.relative_to(pilot.REPO))] != digest(path)
                   for path in (PILOT_SOURCE, FOLLOWUP_SOURCE, GROUNDED_SOURCE))):
        raise ValueError('Expected completed first reads and the exact corrected runtime')
    for kind, rows in original['looks'].items():
        if (outcome['results'][kind].keys() != rows.keys() or plan['looks'][kind].keys() != rows.keys()
                or {'unstarted', 'blocked'} & set(outcome['results'][kind].values())):
            raise ValueError(f'{kind}: all original pilot candidates need an accounted first-read outcome')
        for key, row in rows.items():
            work = RECONCILED / kind / key
            prior = PILOT_ROOT / kind / key
            if original_terminal['results'][kind][key] != 'native hold':
                raise ValueError(f'{key}: original version was not a native hold')
            if hashes(work, row['inputs']) != row['inputs']:
                raise ValueError(f'{key}: original prepared sources changed')
            for role in ROLES:
                source_hash = receipt.completed(prior, role, row['inputs'])
                if receipt.completed(work, role, row['inputs']) != source_hash or any(
                        digest(work / f'{role}-{name}.json') != digest(prior / f'{role}-{name}.json')
                        for name in ('request', 'outcome')):
                    raise ValueError(f'{key}/{role}: source or receipt changed in reconciliation')
            verify_native_edge_policy(work)
            staged = read(work / 'sprite-read.json')
            grounded.check_view(work, staged)
            if (digest(work / 'sprite-cut-report.json') != plan['looks'][kind][key]['cleanup']['sha256']
                    or digest(work / 'sprite-cut-report.json') != staged['cut_sha256']):
                raise ValueError(f'{key}: review did not use its exact corrected code evidence')
    fixture = PILOT_ROOT / 'offline-preflight/thrall-normal'
    grounded.check_view(fixture, read(fixture / 'sprite-read.json'))
    return plan, {'original_plan': digest(PILOT_PLAN), 'original_terminal': digest(PILOT_ROOT / 'finished.json'),
                  'plan': digest(RECONCILED_PLAN), 'started': digest(RECONCILED / 'started.json'),
                  'finished': digest(RECONCILED / 'finished.json'),
                  'receipt_index': digest(RECONCILED / 'receipt-index.json')}


def available(key, installed, catalog):
    kind, look = key.split('/', 1)
    target = pilot.ASSETS / f'{kind}-looks' / look
    row = catalog[kind].get(look)
    return (row and not row.get('legacyKey') and not row.get('designerApproved') and not receipt.exists(target)
            and not any(target.parent.glob(f'{target.name}.*'))
            and not any(target.parent.glob(f'{target.name}-*.webp'))
            and (row.get('origin') == 'new' if kind == 'thrall' else look not in installed))


def render_files(kinds):
    files = {'merc': pilot.RENDER, 'thrall': followup.GEAR_RENDER}
    return {kind: files[kind] for kind in kinds}


def render_index(kinds=pilot.KINDS):
    return {(kind, row['id']): row for kind, path in render_files(kinds).items()
            for row in read(path) if row['kind'] == kind}


def render_hashes(kinds=pilot.KINDS):
    return {kind: digest(path) for kind, path in render_files(kinds).items()}


def untouched(kinds, retired):
    if digest(pilot.DRAIN) != pilot.DRAIN_SHA:
        raise ValueError('The reconciled drain inventory changed')
    ledger = read(pilot.DRAIN)
    earlier = [read(path)['looks'] for path in (INITIAL_PILOT_PLAN, SECOND_PILOT_PLAN)]
    candidates = {}
    for kind in kinds:
        used = set().union(retired[kind], *(rows[kind] for rows in earlier))
        keys = [f'{kind}/{look}' for look in ledger[kind]['untouched_ids'] if look not in used]
        if len(keys) != COHORT_SIZE[kind] or len(set(keys)) != len(keys):
            raise ValueError(f'{kind}: the exact untouched inventory changed')
        candidates[kind] = keys
    return candidates


def runtime_revision(prior, revision):
    overrides = {}
    if revision:
        if len(revision) != 40 or subprocess.check_output(
                ['git', 'rev-parse', f'{revision}^{{commit}}'], cwd=pilot.REPO, text=True).strip() != revision:
            raise ValueError('Use the full reviewed source commit')
        for path in REVIEW_FILES:
            overrides[path] = subprocess.check_output(['git', 'show', f'{revision}:{path}'], cwd=pilot.REPO)
    source = {**prior['source_sha256'], **{path: sha256(blob).hexdigest() for path, blob in overrides.items()}}
    publication = {path: source[path] for path in prior['publication_sha256']}
    committed = {**publication, **{path: source[path] for path in REVIEW_FILES}}
    if hashes(pilot.REPO, committed) != committed:
        raise ValueError('The live review or publication helper differs from the captured revision')
    return source, publication, overrides


def freeze_runtime(source, overrides):
    for path in source:
        target = RUN / 'runtime' / path
        target.parent.mkdir(parents=True, exist_ok=True)
        if path in overrides:
            target.write_bytes(overrides[path])
        else:
            shutil.copyfile(RECONCILED / 'runtime' / path, target)
    runtime = RUN / 'runtime'
    (runtime / 'v5/node_modules').symlink_to((RECONCILED / 'runtime/v5/node_modules').resolve(strict=True))
    if hashes(runtime, source) != source:
        raise ValueError('The future runtime snapshot changed during capture')


def capture(expected_pilot_terminal, kind='both', review_commit=None):
    plan, evidence = prepared_pilot()
    if expected_pilot_terminal != evidence['finished']:
        raise ValueError('Capture requires the explicitly accepted pilot terminal hash')
    pilot.stopped_units()
    kinds = SCOPE[kind]
    source, publication, overrides = runtime_revision(plan, review_commit)
    inventory = untouched(kinds, plan['looks'])
    expected_window = read(pilot.experiment('0505') / 'raw/vignette-v2-fair/window-1/finished.json')
    expected_weekly = expected_window['quota_after']['resets_at']
    meter = queue.read_snapshot()
    queue.account_window(meter, expected_weekly)
    remote = checkpoint.remote_registry(checkpoint.remote_tip())
    installed = {**remote, **read(pilot.REPO / checkpoint.REGISTRY)}
    media_tip = checkpoint.remote_tip(checkpoint.ASSET_REF, cwd=checkpoint.ASSET_REPO)
    media_paths = checkpoint.git('ls-tree', '-r', '--name-only', media_tip, '--',
                                 *(f'v6/{name}-looks' for name in kinds), cwd=checkpoint.ASSET_REPO)
    media_files = set(media_paths.splitlines())
    catalog = {name: read(pilot.REPO / pilot.tool_path(name) / 'looks.json') for name in kinds}
    keys, occupied = [], []
    for name, candidates in inventory.items():
        for key in candidates:
            look = key.split('/', 1)[1]
            relative = f'v6/{name}-looks/{look}'
            in_media = any(path.startswith((relative + '/', relative + '.', relative + '-')) for path in media_files)
            (keys if not in_media and available(key, installed, catalog) else occupied).append(key)
    reviewed = render_index(kinds)
    if any(tuple(key.split('/', 1)) not in reviewed for key in keys):
        raise ValueError('An untouched look lacks its reviewed inset render')
    RUN.mkdir(parents=True, exist_ok=False)
    freeze_runtime(source, overrides)
    data = {'kind': kind, 'slots': {name: list(SLOTS[name]) for name in kinds},
            'pending': keys, 'occupied': occupied, 'pilot_evidence_sha256': evidence,
            'renderer_index_sha256': render_hashes(kinds), 'preflight_quota': meter,
            'review_commit': review_commit, 'runtime_source_sha256': source, 'publication_sha256': publication,
            'weekly_resets_at': expected_weekly, 'original_refusals': {},
            'first_earliest_epoch': int(time()) + 60,
            'maximum_unique_image_roles': len(keys) * 2, 'maximum_combined_luna_reads': len(keys),
            'code_sha256': hashes(pilot.REPO, map(str, (
                path.relative_to(pilot.REPO) for path in (
                    SCRIPT, QUEUE_SOURCE, PILOT_SOURCE, FOLLOWUP_SOURCE, GROUNDED_SOURCE, MEDIA_SOURCE))))}
    # Use the original observed provider image reset, not a derived weekly date.
    data['first_daily_reset'] = read(pilot.experiment('0505') / 'raw/vignette-v2-fair/capture.json')['first_daily_reset']
    once(CAPTURE, data)
    print(json.dumps({'capture_sha256': digest(CAPTURE), 'kind': kind, 'pending': len(keys), 'occupied': len(occupied),
                      'roles': len(keys) * 2}), flush=True)


def capture_slots(capture):
    kinds = SCOPE[capture['kind']]
    slots = {kind: SLOTS[kind] for kind in kinds}
    if capture['slots'] != {kind: list(numbers) for kind, numbers in slots.items()}:
        raise ValueError('Captured worker slots differ from the selected cohort')
    return slots


def check_capture(expected):
    data = read(CAPTURE)
    plan, evidence = prepared_pilot()
    slots = capture_slots(data)
    expected_keys = {key for keys in untouched(slots, plan['looks']).values() for key in keys}
    keys = data['pending'] + data['occupied']
    source, publication, _ = runtime_revision(plan, data['review_commit'])
    if (digest(CAPTURE) != expected or evidence != data['pilot_evidence_sha256']
            or data['renderer_index_sha256'] != render_hashes(slots)
            or source != data['runtime_source_sha256'] or publication != data['publication_sha256']
            or hashes(RUN / 'runtime', source) != source
            or hashes(pilot.REPO, data['code_sha256']) != data['code_sha256']
            or len(keys) != len(set(keys)) or set(keys) != expected_keys
            or data['maximum_unique_image_roles'] != 2 * len(data['pending'])
            or data['maximum_combined_luna_reads'] != len(data['pending'])):
        raise ValueError('Captured production scope or controller changed')
    queue.account_window(data['preflight_quota'], data['weekly_resets_at'])
    return data, data


def prepare(key, work, carry, render):
    kind, look = key.split('/', 1)
    if carry:
        return receipt.carry(queue.folder(carry['window']) / key, work, key, carry['proof'], queue.CACHE_ROOTS)
    data = prepare_source(kind, look, render[kind, look])
    inputs = {name: data['inputs'][name] for name in trial.PREPARED}
    marker = work / 'prepared.json'
    contents = read(marker, {})
    binding = {'look': key, 'prepared_sha256': inputs}
    if contents:
        producer.marker(marker, {**contents, **binding})
    else:
        once(marker, binding)
    return inputs


def draw(key, work, role, operator, inputs):
    references = receipt.refs(work, role)
    if any(receipt.exists(work / name) for name in receipt.role_files(role)):
        raise ValueError(f'{key}/{role}: source evidence already exists')
    once(work / f'{role}-request.json', {'at': trial.timestamp(), 'model': receipt.MODEL,
         'transparent': role == 'splash', 'prompt_sha256': inputs[f'{role}-prompt.txt'],
         'references_in_order': references})
    code, output = producer.run_phase(work, 'draw', ['bash', '-c', operator, pilot.RUNTIME / pilot.OPERATOR, work, role])
    once(work / f'{role}-outcome.json', {'at': trial.timestamp(), 'returncode': code,
         'sha256': hashes(work, receipt.saved(work, role))})
    if receipt.prepared(work, key) != inputs or receipt.refs(work, role) != references:
        raise ValueError(f'{key}/{role}: source or prompt changed while drawing')
    if code == 0:
        receipt.completed(work, role, inputs)
        return None
    if code == 75:
        queue.terminal(key, work, role, returncode=75, reason=receipt.QUOTA_REASON)
        producer.STOP.set()
        receipt.partial(work, key, queue.CACHE_ROOTS)
        return 'daily refusal'
    if code == 65 and (work / f'{role}.candidate.png').is_file() and not (work / f'{role}.hold').exists():
        return queue.terminal(key, work, 'source hold', role=role, returncode=code)
    raise ValueError(f'{key}/{role}: provider or ambiguous source stop, exit {code}: {output[-350:]}')


def bind_native_edge_policy(work, inputs):
    sheet_sha = receipt.completed(work, 'sheet', inputs)
    once(work / 'native-edge-policy.json', {'policy': EDGE_POLICY, 'sheet_sha256': sheet_sha})


def verify_native_edge_policy(work):
    marker = work / 'native-edge-policy.json'
    expected = {'policy': EDGE_POLICY, 'sheet_sha256': digest(work / 'sheet.png')}
    divider = read(work / 'sprite-cut-report.json')['divider_blend']
    if (read(marker) != expected or any(divider[name] != value for name, value in expected.items())
            or divider['request_sha256'] != digest(marker)
            or divider['removed_pixels'] != sum(component['size'] for component in divider['components'])):
        raise ValueError('Divider cleanup report does not bind the admitted native sheet')
    return divider


def phase(work, name, command):
    if name == 'sprite-review':
        verify_native_edge_policy(work)
    return grounded.phase(work, name, command)


def look(key, slot, directory, window, catalog, remote, render, operator, weekly_reset):
    if queue.stop_requested():
        return 'unstarted'
    kind, _ = key.split('/', 1)
    work = directory / key
    with (pilot.SLOTS / f'slot-{slot}.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if queue.stop_requested():
                return 'unstarted'
            installed = remote if kind == 'thrall' else {**remote, **read(pilot.REPO / checkpoint.REGISTRY)}
            if not available(key, installed, catalog):
                work.mkdir(parents=True, exist_ok=False)
                return queue.terminal(key, work, 'existing art')
            if producer.free_space() < producer.RESERVE + 3 * producer.PAIR_BUDGET:
                raise ValueError('Working disk reserve reached')
            carry = window['carry'].get(key)
            if carry:
                work.mkdir(parents=True, exist_ok=False)
            inputs = prepare(key, work, carry, render)
            once(work / 'claimed.json', {'look': key, 'at': trial.timestamp(), 'slot': slot, 'carry': carry})
            kept = carry['proof']['completed_roles'] if carry else {}
            for role in ROLES:
                if queue.stop_requested():
                    return queue.terminal(key, work, 'deferred')
                if time() >= weekly_reset:
                    raise ValueError('The captured weekly subscription window ended')
                if role not in kept:
                    result = draw(key, work, role, operator, inputs)
                    if result:
                        return result
            if queue.stop_requested():
                return queue.terminal(key, work, 'deferred')
            if time() >= weekly_reset:
                raise ValueError('The captured weekly subscription window ended')
            bind_native_edge_policy(work, inputs)
            stage = pilot.review(work, kind)
            return queue.terminal(key, work, 'deferred after code gate' if stage == 'deferred' else stage)
        except queue.FAILURES as error:
            producer.STOP.set()
            work.mkdir(parents=True, exist_ok=True)
            once(work / 'blocked.json', {'at': trial.timestamp(), 'error': str(error)})
            return 'blocked'


def publish(directory, keys, remote, code_sha256, final=False):
    current = read(directory / 'publication.json', {})
    merc_root = directory / 'merc'
    merc_checkpoint = read(merc_root / 'publication.json', {})
    thrall_checkpoint = read(directory / 'verified-index.json', {})
    results = {key for key in keys if read(directory / key / 'result.json', {}).get('stage') == 'verified'}
    published = {f'merc/{key}' for key in merc_checkpoint.get('verified', [])}
    published.update(f'thrall/{key}' for key in thrall_checkpoint)
    pending = results - published
    if not pending or (not final and current and len(pending) < queue.BATCH
                       and time() < receipt.epoch(current['at']) + queue.PERIOD):
        return current
    publication = read(CAPTURE)['publication_sha256']
    if (hashes(pilot.REPO, publication) != publication
            or hashes(pilot.REPO, code_sha256) != code_sha256):
        raise ValueError('Media checkpoint procedure changed')
    approved = {}
    trial.RUN = merc_root
    for key in sorted(results):
        kind, look_id = key.split('/', 1)
        work = directory / key
        inputs = receipt.prepared(work, key)
        for role in ROLES:
            receipt.completed(work, role, inputs)
        if kind == 'merc':
            approved[look_id], _ = trial.verified_delivery(look_id, work)
        elif key in pending:
            media.publish(directory, look_id, work, producer, checkpoint)
    if approved and any(key.startswith('merc/') for key in pending):
        merc_checkpoint = queue.publish.publish(approved)
    thrall_checkpoint = read(directory / 'verified-index.json', {})
    result = {'at': trial.timestamp(), 'merc': merc_checkpoint, 'thrall': list(thrall_checkpoint)}
    producer.marker(directory / 'publication.json', result)
    return result


def drive(directory, window, original, remote, weekly_reset, code_sha256):
    enabled = capture_slots(original)
    if any(key.split('/', 1)[0] not in enabled for key in window['keys']):
        raise ValueError('Window contains a look outside its captured worker scope')
    (directory / 'runtime').symlink_to(pilot.RUNTIME, target_is_directory=True)
    pilot.RUN = followup.RUN = directory
    pilot.STOP = producer.STOP
    pilot.SLOTS.mkdir(parents=True, exist_ok=True)
    render = render_index(enabled)
    catalog = {kind: read(pilot.REPO / pilot.tool_path(kind) / 'looks.json') for kind in enabled}
    operator = (pilot.RUNTIME / pilot.OPERATOR).read_text()
    outcomes = {}
    pending = iter(window['keys'])

    def worker(keys, slot):
        for key in keys:
            if queue.stop_requested():
                break
            stage = look(key, slot, directory, window, catalog, remote, render, operator, weekly_reset)
            if stage != 'unstarted':
                outcomes[key] = stage
                print(key, stage, flush=True)

    for key in pending:
        if queue.stop_requested():
            break
        worker([key], enabled[key.split('/', 1)[0]][0])
        publish(directory, window['keys'], remote, code_sha256)
        carried = window['carry'].get(key, {}).get('proof', {}).get('completed_roles', {})
        if any(role not in carried and (directory / key / f'{role}-request.json').is_file() for role in ROLES):
            break
    keys = {kind: [] for kind in enabled}
    for key in pending:
        keys[key.split('/', 1)[0]].append(key)
    with ThreadPoolExecutor(max_workers=sum(map(len, enabled.values()))) as pool:
        jobs = {pool.submit(worker, keys[kind][i::len(slots)], slot)
                for kind, slots in enabled.items() for i, slot in enumerate(slots)}
        while jobs:
            done, jobs = wait(jobs, timeout=queue.CHECKPOINT_POLL)
            for completed in done:
                completed.result()
            publish(directory, window['keys'], remote, code_sha256)
    return outcomes


ROLES = receipt.ROLES
QUEUE_SOURCE = Path(queue.__file__).resolve()
PILOT_SOURCE = Path(pilot.__file__).resolve()
FOLLOWUP_SOURCE = Path(followup.__file__).resolve()
GROUNDED_SOURCE = Path(grounded.__file__).resolve()
MEDIA_SOURCE = Path(media.__file__).resolve()


def configure_queue():
    queue.RUN, queue.CAPTURE, queue.UNIT_PREFIX = RUN, CAPTURE, PREFIX
    queue.check_capture, queue.drive, queue.check_publication = check_capture, drive, publish
    queue.__file__ = str(SCRIPT)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('capture', 'arm', 'run', 'status'))
    parser.add_argument('sha', nargs='?')
    parser.add_argument('window', nargs='?', type=int)
    parser.add_argument('window_sha', nargs='?')
    parser.add_argument('--kind', choices=SCOPE, help='Capture cohort, default both')
    parser.add_argument('--review-commit', help='Freeze the two reviewed review helpers from this full commit')
    args = parser.parse_args()
    if (args.kind or args.review_commit) and args.action != 'capture':
        parser.error('Worker scope and review revision are set at capture and retained for arm and run.')
    if args.action == 'status':
        plan = read(CAPTURE, {})
        windows = {}
        for directory in sorted(RUN.glob('window-*')):
            window = read(directory / 'window.json')
            finished = read(directory / 'finished.json', {})
            windows[directory.name] = {
                'files': queue.file_counts(directory, window),
                'started': read(directory / 'started.json', {}),
                'terminal': {key: finished.get(key) for key in ('at', 'state', 'counts')},
                'publication': read(directory / 'publication.json', {}),
            }
        print(json.dumps({'kind': plan.get('kind'), 'captured': len(plan.get('pending', [])), 'windows': windows}, indent=2))
        return 0
    if not args.sha:
        parser.error('Supply the approved terminal or capture hash.')
    pilot.RUNTIME = RUN / 'runtime'
    producer.run_phase = phase
    with (trial.PRODUCTION / 'cohort.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        pilot.stopped_units()
        if args.action == 'capture':
            capture(args.sha, args.kind or 'both', args.review_commit)
            return 0
        configure_queue()
        if args.action == 'arm':
            plan, _ = check_capture(args.sha)
            queue.arm(queue.initial_window(plan), args.sha)
            return 0
        return queue.run(args.sha, args.window, args.window_sha)


if __name__ == '__main__':
    raise SystemExit(main())
