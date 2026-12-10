#!/usr/bin/env python3
"""Freeze one finite combat inventory and draw it with the accepted renderer."""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
import fcntl
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/combat-v1').resolve()
RUNTIME = RUN / 'runtime'
RUNTIME_TOOLS = RUNTIME / 'v6/tools/merc-looks'
TRIAL_DIR = next((REPO / 'experiments').glob('E-0488-*'))
sys.path.insert(0, str(TRIAL_DIR))

import trial

producer = trial.producer
selector = trial.selector
read = trial.read
once = trial.once
digest = trial.digest
hashes = trial.hashes
WORKERS = trial.WORKERS
ROLES = trial.ROLES
OPERATOR = trial.OPERATOR.relative_to(REPO)
TEMPLATE = trial.TEMPLATE.relative_to(REPO)
REGISTRY = trial.TOOLS / 'installed.json'


def fresh_selection():
    catalog = read(trial.TOOLS / 'looks.json')
    plan, _ = selector.select(len(catalog))
    selected = []
    orphan_media = []
    for key in dict.fromkeys(plan['selected']):
        target = producer.CANONICAL / key
        if (target.with_suffix('.fx.json').exists() or target.with_suffix('.spec.json').exists()
                or any(target.parent.glob(f'{target.name}-*.webp'))):
            orphan_media.append(key)
        else:
            selected.append(key)
    return selected, plan['counts'], plan['recovery_holds'], orphan_media


def snapshot():
    extra = (OPERATOR, TEMPLATE, TEMPLATE.with_name('t-v76-idle.png'))
    paths = subprocess.check_output(['git', 'ls-files', '--', 'v5/src', 'v5/package.json', 'v5/tsconfig.json',
                                    'v5/server/unitart', 'v6/tools/merc-looks', 'tools/art_vision.py',
                                    'tools/fx-read.py', *extra], cwd=REPO, text=True).splitlines()
    manifests = {}
    for name in paths:
        source, target = REPO / name, RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        manifests[name] = digest(target)
    (RUNTIME / 'v5/node_modules').symlink_to((REPO / 'v5/node_modules').resolve(strict=True))
    if manifests != hashes(REPO, manifests):
        raise ValueError('The checkout changed while creating the renderer snapshot')
    return manifests


def prepare():
    selected, counts, holds, orphan_media = fresh_selection()
    if not selected:
        raise ValueError('No undrawn combat looks are available')
    RUN.mkdir(parents=True, exist_ok=False)
    files = snapshot()
    if fresh_selection()[0] != selected:
        raise ValueError('The available inventory changed while freezing the plan')
    plan = {'frozen_at': trial.timestamp(), 'checkout': subprocess.check_output(
                ['git', 'rev-parse', 'HEAD'], cwd=REPO, text=True).strip(),
            'workers': WORKERS, 'draw_model': 'gpt-6.2-sol', 'sprite_review_model': 'gpt-6-luna',
            'weekly_remaining_at_authorization_percent': 88, 'maximum_initial_image_calls': 2 * len(selected),
            'maximum_initial_sprite_reads': len(selected), 'counts': counts, 'holds': holds,
            'orphan_media': orphan_media, 'selected': selected, 'snapshot_sha256': files}
    once(RUN / 'plan.json', plan)
    print(json.dumps({'looks': len(selected), 'image_calls': plan['maximum_initial_image_calls'],
                      'inventory': counts, 'plan_sha256': digest(RUN / 'plan.json')}), flush=True)


def look_worker(key, operator, template_hash):
    if producer.STOP.is_set():
        return key, 'unstarted'
    work = RUN / key
    work.mkdir(parents=True, exist_ok=False)
    if key in read(REGISTRY):
        return producer.hold(key, work, 'prepare', 1, 'installed before drawing')
    command = [RUNTIME / 'v5/node_modules/.bin/tsx', RUNTIME_TOOLS / 'prepare.ts', key, work]
    code, output = producer.run_phase(work, 'prepare', command)
    if code:
        return producer.hold(key, work, 'prepare', code, output, halt=True)
    prepared = hashes(work, trial.PREPARED)
    splash, sheet = [(work / f'{role}-prompt.txt').read_text().splitlines() for role in ROLES]
    if (prepared['template.png'] != template_hash
            or not splash[-1].startswith('Background: fully transparent')
            or any(line.startswith('Ink and paint:') for line in splash)
            or sum(line.startswith('Ink and paint:') for line in sheet) != 1
            or '#FF00FF' not in sheet[-1] or not sheet[-1].startswith('Background:')
            or not any(line.startswith('Effects:') and 'Draw no spell, magic, glow' in line for line in sheet)):
        return producer.hold(key, work, 'prepare', 1, 'accepted splash or sheet policy missing', halt=True)
    item = {'look': key, 'prepared_sha256': prepared, 'prompt_words': {
        role: len((work / f'{role}-prompt.txt').read_text().split()) for role in ROLES}}
    once(work / 'prepared.json', item)
    return trial.run_look(item, operator)


def status():
    plan = read(RUN / 'plan.json')
    folders = [RUN / key for key in plan['selected']]
    counts = {label: sum((folder / filename).is_file() for folder in folders) for label, filename in (
        ('prepared', 'prepared.json'), ('claimed', 'claimed.json'), ('splashes', 'splash.png'),
        ('sheets', 'sheet.png'), ('luna_receipts', 'sprite-read.json'))}
    counts['source_requests'] = sum((folder / f'{role}-request.json').is_file()
                                    for folder in folders for role in ROLES)
    results = [read(folder / 'result.json', {}) for folder in folders]
    return {'planned': len(folders), **counts,
            'results': dict(Counter(r.get('reason', r.get('stage', 'pending')) for r in results)),
            'pause': read(RUN / 'pause', {}), 'started': read(RUN / 'started.json', {}),
            'quota_before': read(RUN / 'quota-before.json', {}), 'quota_after': read(RUN / 'quota-after.json', {}),
            'publication': read(RUN / 'publication.json', {})}


def run(plan_hash):
    path = RUN / 'plan.json'
    plan = read(path)
    selected = plan['selected']
    if (digest(path) != plan_hash or selected != fresh_selection()[0]
            or not selected or len(set(selected)) != len(selected)
            or hashes(RUNTIME, plan['snapshot_sha256']) != plan['snapshot_sha256']):
        raise ValueError('Frozen allowlist, inventory or renderer has changed')
    once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': plan_hash,
                              'invocation': os.environ['INVOCATION_ID']})
    producer.RUN = trial.RUN = RUN
    trial.OPERATOR = RUNTIME / OPERATOR
    trial.TOOLS = RUNTIME_TOOLS
    operator = trial.OPERATOR.read_text()
    signal.signal(signal.SIGINT, producer.request_stop)
    signal.signal(signal.SIGTERM, producer.request_stop)
    print(json.dumps({'started': trial.timestamp(),
                      'quota': trial.quota_snapshot(RUN / 'quota-before.json')}), flush=True)
    try:
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            work = {pool.submit(look_worker, key, operator, plan['snapshot_sha256'][str(TEMPLATE)]): key
                    for key in selected}
            for done in as_completed(work):
                key = work[done]
                try:
                    _, outcome = done.result()
                except (OSError, ValueError, subprocess.SubprocessError) as error:
                    _, outcome = producer.hold(key, RUN / key, 'worker', 1, str(error), halt=True)
                if outcome != 'unstarted':
                    print(key, outcome, flush=True)
    finally:
        trial.quota_snapshot(RUN / 'quota-after.json')
        once(RUN / 'finished.json', {'at': trial.timestamp(), **status()})
    return 75 if producer.STOP.is_set() else 0


if __name__ == '__main__':
    command, *args = sys.argv[1:]
    if command == 'status' and not args:
        print(json.dumps(status(), indent=2))
    elif (command, len(args)) in (('prepare', 0), ('run', 1)):
        with (trial.PRODUCTION / 'cohort.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if not (trial.PRODUCTION / 'pause').is_file():
                raise ValueError('Original broad queue must remain paused')
            if command == 'prepare':
                prepare()
            else:
                raise SystemExit(run(args[0]))
    else:
        raise SystemExit('Usage: overnight.py prepare | run PLAN_SHA256 | status')
