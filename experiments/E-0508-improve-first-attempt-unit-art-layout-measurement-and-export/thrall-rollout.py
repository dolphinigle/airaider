#!/usr/bin/env python3
"""Capture the thrall successor against the expressly approved catalog and pilot."""

import argparse
from functools import lru_cache
from importlib import import_module
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import re
from time import time

runner = import_module('thrall-production')
cp, pilot = runner.checkpoint, runner.pilot
CATALOG = runner.THRALL / 'looks.json'
ARENA = runner.THRALL / 'combat-arena-ids.json'
COMBAT = ('Melee', 'Ranged', 'Magic', 'Spirit')
KEYER = Path('v5/server/unitart/magenta_key.py')
SPRITES = tuple(f'u-{role}.webp' for role in (
    'attack', 'celebrate', 'hurt', 'idle', 'idle-b', 'leisure', 'rest', 'rest-b',
    'serious', 'walk', 'walk-b', 'windup', 'work', 'work-b',
))
MIN_COMPONENT_PIXELS = 64
OPAQUE = 250
KEY_POLICY = 'retained-key-components-v1'
BASE_GATE, BASE_REVIEW = runner.check_review_gate, runner.review


class RetainedKey(ValueError):
    pass


@lru_cache(maxsize=2)
def key_function(path):
    spec = spec_from_file_location('frozen_thrall_magenta_key', path)
    module = module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.magleft


def retained_key(directory, source, expected=None):
    import numpy as np
    from PIL import Image
    from scipy.ndimage import find_objects, label

    if expected is not None and runner.hashes(directory, SPRITES) != {name: expected[name] for name in SPRITES}:
        raise ValueError('The actual sprite WebPs differ from the prepared first-read evidence')
    magleft = key_function(source)
    findings = {}
    for name in SPRITES:
        path = directory / name
        if expected is None and not path.is_file():
            continue
        with Image.open(path) as image:
            rgba = np.asarray(image.convert('RGBA'))
        mask = (rgba[..., 3] >= OPAQUE) & magleft(rgba)
        if mask.sum() < MIN_COMPONENT_PIXELS:
            continue
        components, count = label(mask, np.ones((3, 3)))
        sizes = np.bincount(components.ravel())
        boxes = find_objects(components)
        for i in range(1, count + 1):
            if sizes[i] >= MIN_COMPONENT_PIXELS:
                y, x = boxes[i - 1]
                findings.setdefault(name, []).append({'opaque_pixels': int(sizes[i]),
                    'bbox': [x.start, y.start, x.stop, y.stop]})
    return findings


def guarded_gate(work):
    code = BASE_GATE(work)
    findings = retained_key(work, runner.RUNTIME / KEYER, code['sha256'])
    if findings:
        raise RetainedKey(findings)
    return code


def guarded_review(key, work, inputs, weekly):
    try:
        return BASE_REVIEW(key, work, inputs, weekly)
    except RetainedKey as error:
        return runner.queue.terminal(key, work, 'native hold', reason='Visible retained magenta key in sprite WebP',
                                     gate=KEY_POLICY, findings=error.args[0],
                                     code_evidence_sha256=runner.digest(work / 'sprite-prepared.json'))


def quota_refusal(work, role, inputs):
    request, outcome = runner.receipt.outcome(work, role, inputs)
    if outcome['returncode'] != 75 or set(outcome['sha256']) != {
            f'{role}.limit', f'{role}-worker.log', f'{role}-worker.txt'}:
        return None
    log = (work / f'{role}-worker.log').read_text()
    report = (work / f'{role}-worker.txt').read_text()
    if not runner.durable.proven_daily_wait(work, role, request, outcome, log, report):
        return None
    attempted = runner.receipt.epoch((work / f'{role}.limit').read_text())
    return runner.receipt.reset_from_tool(log, max(runner.receipt.epoch(request['at']), attempted),
                                          runner.receipt.epoch(outcome['at']))[0]


def classify(key, work, role, inputs):
    if (reset := quota_refusal(work, role, inputs)) is None:
        return runner.durable.classify(key, work, role, inputs)
    runner.run.PAUSED.set()
    return runner.queue.terminal(key, work, 'source quota hold', role=role, resets_at=reset,
        outcome_sha256=runner.digest(work / f'{role}-outcome.json'))


def reset_queue(keys):
    # A provider refusal consumes a first-attempt request slot. Reconcile the
    # wall-clock wait from its original receipt without drawing that look again.
    resets = []
    for key in keys:
        work = runner.WORK / key
        saved = runner.read(work / 'result.json', {})
        if saved.get('stage') != 'source quota hold':
            continue
        role = saved['role']
        reset = quota_refusal(work, role, runner.receipt.prepared(work, key))
        if (reset is None or reset != saved['resets_at']
                or runner.digest(work / f'{role}-outcome.json') != saved['outcome_sha256']):
            raise ValueError(f'{key}: saved daily refusal proof changed')
        if reset + 60 > time():
            resets.append(reset)
    marker = runner.RUN / 'official-wait.json'
    if resets and not marker.exists():
        runner.producer.marker(marker, {'state': 'daily image quota wait', 'after': max(resets) + 60, 'carry': {}})
    return {}


def configure():
    runner.configure(runner.BULK_RUN, 'airaider-e0508-thrall-production-v1', False)
    entry = Path(__file__).resolve()
    runner.SCRIPT = runner.run.SCRIPT = entry
    runner.CODE = (*runner.CODE, entry)
    runner.check_review_gate, runner.review = guarded_gate, guarded_review
    runner.run.classify, runner.run.reset_queue = classify, reset_queue
    runner.prior_attempt_index = prior_attempt_index


def prior_attempt_index(keys):
    candidates = set(keys)
    attempted = set()
    completion = runner.read(pilot.experiment('0502') / 'pilot-completion.json')
    attempted.update(f'thrall/{row["look"]}' for row in completion['cases'].values())
    evidence = ('splash.png', 'sheet.png', 'splash.attempt', 'sheet.attempt', 'splash-worker.log',
                'sheet-worker.log', 'splash-request.json', 'sheet-request.json', 'sprite-read.json')
    patterns = ('*/*/thrall-*', '*/thrall/*/thrall-*', '*/work/thrall/*/thrall-*',
                '*/window-*/thrall/*/thrall-*', '*/quota-history/*/thrall/*/thrall-*')
    for number in ('0497', '0506', '0508'):
        raw = (pilot.experiment(number) / 'raw').resolve()
        for pattern in patterns:
            for work in raw.glob(pattern):
                key = f'thrall/{work.parent.name}/{work.name}'
                if key in candidates and any(runner.receipt.exists(work / name) for name in evidence):
                    attempted.add(key)
    return attempted



def inventory():
    return runner.base.untouched(('thrall',), runner.read(runner.base.RECONCILED_PLAN)['looks'])['thrall']


def committed(revision, path):
    return pilot.command('git', 'show', f'{revision}:{path}', capture_output=True).stdout


def approved_catalog(revision):
    if not re.fullmatch(r'[0-9a-f]{40}', revision):
        raise ValueError('Provide the full approved catalog revision')
    pilot.command('git', 'merge-base', '--is-ancestor', revision, 'HEAD')
    data = committed(revision, CATALOG)
    if (pilot.REPO / CATALOG).read_bytes() != data.encode():
        raise ValueError('Authoring checkout does not exactly match the approved thrall catalog')
    arena_data = committed(revision, ARENA)
    if (pilot.REPO / ARENA).read_bytes() != arena_data.encode():
        raise ValueError('Authoring checkout does not match the approved arena look list')
    rows = json.loads(data)
    eligible = {runner.bare(key) for key in inventory() if rows[runner.bare(key)]['skill'] in COMBAT}
    arena = json.loads(arena_data)
    if len(arena) != len(eligible) or set(arena) != eligible:
        raise ValueError('Approved arena rows differ from the untouched combat thrall cohort')
    counts = {}
    for key in arena:
        row = rows[key]
        skill = row['skill']
        if (row['origin'] != 'new' or row['workTrade'] != skill
                or not row['sources']['work'].startswith('arena combat: ')
                or not row['poses']['work'].strip()
                or not row['poses']['work-b'].strip() or row['poses']['work'] == row['poses']['work-b']):
            raise ValueError(f'{key}: authored artwork does not use its top combat skill as its work trade')
        counts[skill] = counts.get(skill, 0) + 1
    if set(counts) != set(COMBAT):
        raise ValueError('The approved catalog must include all four combat work trades')
    return {'revision': revision, 'catalog_sha256': runner.digest(pilot.REPO / CATALOG),
            'combat_rows': counts}


def occupied(keys, fetch=False):
    assets_tip = cp.remote_tip(cp.ASSET_REF, cwd=cp.ASSET_REPO) if fetch else cp.git(
        'rev-parse', cp.ASSET_REF, cwd=cp.ASSET_REPO)
    registry_tip = cp.remote_tip() if fetch else cp.git('rev-parse', cp.REMOTE_REF)
    registry = cp.remote_registry(registry_tip)
    registry.update(runner.read(pilot.REPO / cp.REGISTRY))
    shared = Path('v6/merc-looks')
    remote_paths = cp.git('ls-tree', '-r', '--name-only', assets_tip, '--', shared,
                          cwd=cp.ASSET_REPO).splitlines()
    # The first numeric suffix is the look slot. Flat shared exports append
    # a dot or an image-role suffix, and canonical deliveries form a directory.
    pattern = re.compile(r'^(v6/merc-looks/[a-z0-9-]+/thrall-[a-z-]+-\d+)(?:[./-]|$)')
    occupied_remote = {match.group(1) for name in remote_paths if (match := pattern.match(name))}
    found = []
    for key in keys:
        look = runner.bare(key)
        relative = shared / look
        path = cp.ASSET_REPO / relative
        if (look in registry or str(relative) in occupied_remote or path.exists()
                or any(path.parent.glob(path.name + '.*')) or any(path.parent.glob(path.name + '-*.webp'))):
            found.append(key)
    return found


def audit(revision):
    data = approved_catalog(revision)
    candidates = inventory()
    paths = occupied(candidates, fetch=True)
    data['untouched_inventory'] = len(candidates)
    data['game_media_already_occupied'] = paths
    print(json.dumps(data, indent=2))


def capture(revision, approval):
    checked = approved_catalog(revision)
    operation = runner.roster

    def roster(approved):
        keys = operation(approved)
        paths = occupied(keys)
        if paths:
            raise ValueError(f'Bulk roster intersects canonical game deliveries: {paths}')
        return keys

    runner.roster = roster
    write = runner.once

    def capture_with_limits(path, data):
        if path == runner.CAPTURE:
            data = {**data, 'maximum_source_calls': 2 * len(data['keys']), 'retained_key_gate': KEY_POLICY}
        write(path, data)

    runner.once = capture_with_limits
    runner.capture(approval)
    plan = runner.read(runner.CAPTURE)
    if plan['catalog_sha256'] != checked['catalog_sha256']:
        raise ValueError('The frozen catalog does not match the approval')
    runner.once(runner.RUN / 'catalog-approval.json', {**checked, 'capture_sha256': runner.digest(runner.CAPTURE)})


def start(revision, capture_sha):
    checked = approved_catalog(revision)
    receipt = runner.read(runner.RUN / 'catalog-approval.json')
    if receipt != {**checked, 'capture_sha256': capture_sha}:
        raise ValueError('The frozen catalog approval or capture hash changed')
    plan = validate_capture(capture_sha)
    if plan['catalog_sha256'] != checked['catalog_sha256']:
        raise ValueError('The frozen catalog does not match the approval')
    runner.start(capture_sha)


def validate_capture(expected):
    plan = runner.check_plan(expected)
    approval = runner.read(runner.RUN / 'catalog-approval.json')
    if (plan['retained_key_gate'] != KEY_POLICY or plan['maximum_source_calls'] != 2 * len(plan['keys'])
            or len(plan['keys']) > 1439 or approval['capture_sha256'] != expected
            or approval['catalog_sha256'] != plan['catalog_sha256']):
        raise ValueError('The authorized thrall budget or retained-key gate changed')
    return plan


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--bulk', action='store_true', help=argparse.SUPPRESS)
    parser.add_argument('action', choices=('audit', 'capture', 'start', 'preflight', 'run'))
    parser.add_argument('revision_or_capture')
    parser.add_argument('receipt_sha256', nargs='?')
    arguments = parser.parse_args()
    configure()
    sha = arguments.revision_or_capture
    if arguments.action == 'audit':
        return audit(sha)
    if arguments.action in ('preflight', 'run'):
        validate_capture(sha)
        return {'preflight': runner.preflight, 'run': runner.supervise}[arguments.action](sha)
    if not arguments.receipt_sha256:
        parser.error('Provide the approved pilot result sha256 for capture, or the new capture sha256 for start')
    return {'capture': capture, 'start': start}[arguments.action](sha, arguments.receipt_sha256)


if __name__ == '__main__':
    raise SystemExit(main())
