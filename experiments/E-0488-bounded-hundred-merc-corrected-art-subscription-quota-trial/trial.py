#!/usr/bin/env python3
"""Freeze and run the one E-0488 subscription cohort."""

from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from hashlib import sha256
from importlib import import_module
import fcntl
import json
import os
from pathlib import Path
import select
import signal
import subprocess
import sys
from time import monotonic

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
RUN = (HERE / 'raw/e0487-v1').resolve()
LIMIT = 100
WORKERS = 3
ROLES = ('splash', 'sheet')


def experiment(number):
    return next((REPO / 'experiments').glob(f'E-{number}-*'))


sys.path[:0] = [str(experiment('0484')), str(experiment('0450'))]
import production as producer
from inventory import PRODUCTION, TOOLS

sys.path.insert(0, str(TOOLS))
from install import verified_delivery

selector = import_module('production-cohort')
read = producer.read
EVIDENCE = experiment('0487')
OPERATOR = producer.HERE / 'draw-pair.sh'
TEMPLATE = producer.HERE / 't-v76-idle-mag.png'
PREPARED = producer.PREPARED
ENV = producer.ENV


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def hashes(directory, paths):
    return {name: digest(directory / name) for name in paths}


def once(path, data):
    """Record a claim before invoking an external tool."""
    with path.open('x') as out:
        json.dump(data, out, indent=2)
        out.write('\n')
        out.flush()
        os.fsync(out.fileno())
    descriptor = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(descriptor)
    finally:
        os.close(descriptor)


def quota():
    """Read the subscription's weekly window without starting a model turn."""
    argument = ENV.get('CODEX_BIN', 'codex')
    command = [argument, '-c', 'forced_login_method="chatgpt"', 'app-server', '--listen', 'stdio://']
    with subprocess.Popen(command, env=ENV, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL, bufsize=0) as app:
        started = monotonic()

        def send(message):
            app.stdin.write((json.dumps(message) + '\n').encode())

        def receive(request):
            while started + 20 > monotonic() and select.select(
                [app.stdout], [], [], max(0, started + 20 - monotonic())
            )[0]:
                line = app.stdout.readline()
                if not line:
                    break
                message = json.loads(line)
                if message.get('id') == request:
                    return message['result']
            raise RuntimeError('No subscription quota response')

        try:
            client = {'name': 'airaider-merc-quota', 'version': '1.0'}
            send({'id': 0, 'method': 'initialize', 'params': {'clientInfo': client}})
            receive(0)
            send({'method': 'initialized'})
            send({'id': 1, 'method': 'account/rateLimits/read'})
            snapshot = receive(1)['rateLimits']
            window = next(row for row in (snapshot['primary'], snapshot['secondary'])
                          if row and row['windowDurationMins'] == 7 * 24 * 60)
            return {'observed_at': timestamp(), 'limit_id': snapshot['limitId'],
                    'plan_type': snapshot['planType'], 'used_percent': window['usedPercent'],
                    'window_minutes': window['windowDurationMins'], 'resets_at': window['resetsAt']}
        finally:
            app.terminate()


def quota_snapshot(path):
    try:
        observed = quota()
    except (OSError, ValueError, KeyError, StopIteration, RuntimeError) as error:
        observed = {'observed_at': timestamp(), 'error': f'Quota snapshot unavailable ({type(error).__name__})'}
    once(path, observed)
    return observed


def reviewed_sources():
    expected = read(EVIDENCE / 'final-validation.json')['sources_sha256']
    if hashes(REPO, expected) != expected:
        raise ValueError('E-0487 final source hashes differ from this checkout')
    additional = [Path(__file__).resolve(), producer.HERE / 'production.py', OPERATOR, TEMPLATE,
                  Path(selector.__file__), experiment('0484') / 'inventory.py',
                  EVIDENCE / 'final-validation.json',
                  *TOOLS.glob('*.py'),
                  *(REPO / path for path in ('v5/src/unitart/prompts.ts',
                      'v5/src/unitart/data/poses.json', 'v5/server/unitart/magenta_key.py',
                      'tools/art_vision.py', 'tools/fx-read.py'))]
    return {**expected, **hashes(REPO, sorted(str(path.relative_to(REPO)) for path in additional))}


def untouched(key, installed, catalog):
    target = producer.CANONICAL / key
    return (selector.classify(key, installed, catalog) == 'new'
            and not (selector.PILOT / key).exists()
            and not any(target.parent.glob(f'{target.name}-*.webp'))
            and not target.with_suffix('.fx.json').exists()
            and not target.with_suffix('.spec.json').exists())


def choose(catalog, installed, final):
    inventory, _ = selector.select(len(catalog))
    groups = {}
    for bucket, skills in read(TOOLS / 'style-mapping.json')['tables'].items():
        for skill, styles in skills.items():
            for style, (ids, *_) in styles.items():
                groups.update({key: (bucket, skill, style) for key in ids if key})
    # The audited table uses explicit archetypes. Legacy IDs also consult mapping.json
    # in prepare.ts, which can give them a different personality line.
    eligible = [key for key in inventory['selected'] if catalog[key].get('styleLook')
                and untouched(key, installed, catalog) and key in final
                and not final[key]['existing_receipts']]
    rank = {key: index for index, key in enumerate(eligible)}
    buckets, styles, genders = Counter(), Counter(), Counter()
    used = set()
    chosen = []
    for _ in range(LIMIT):
        key = min((key for key in eligible if groups[key] not in used
                   and genders[catalog[key]['gender']] < LIMIT // 2),
                  key=lambda key: (buckets[groups[key][0]], styles[groups[key][1:]], rank[key]))
        bucket, skill, style = groups[key]
        buckets[bucket] += 1
        styles[skill, style] += 1
        genders[catalog[key]['gender']] += 1
        used.add(groups[key])
        chosen.append({'look': key, 'race_gender': bucket, 'skill': skill, 'style': style})
    if len(buckets) != 18 or len(styles) != len({group[1:] for group in groups.values()}):
        raise ValueError('Selected sample does not cover every race/gender and fighting style')
    mix = {'race_gender': dict(sorted(buckets.items())), 'gender': dict(genders),
           'styles': {f'{skill}/{style}': count for (skill, style), count in sorted(styles.items())}}
    return chosen, mix, inventory['counts']


def prepare():
    source_hashes = reviewed_sources()
    validation = EVIDENCE / 'raw/pose-change-manifest.json'
    validation_hash = digest(validation)
    final = {row['id']: row for row in read(validation)['looks']}
    catalog, installed = (read(TOOLS / name) for name in ('looks.json', 'installed.json'))
    selected, mix, inventory = choose(catalog, installed, final)
    RUN.mkdir(parents=True, exist_ok=False)
    producer.RUN = RUN

    def prepare_look(item):
        key = item['look']
        directory = RUN / key
        directory.mkdir(parents=True, exist_ok=False)
        command = [REPO / 'v5/node_modules/.bin/tsx', TOOLS / 'prepare.ts', key, directory]
        code, output = producer.run_phase(directory, 'prepare', command)
        if code:
            raise ValueError(f'{key}: preparation failed: {output}')
        files = hashes(directory, PREPARED)
        for role in ROLES:
            if files[f'{role}-prompt.txt'] != final[key]['prompt_receipts'][role]['after']['sha256']:
                raise ValueError(f'{key}: {role} differs from the audited E-0487 prompt')
        if files['template.png'] != digest(TEMPLATE):
            raise ValueError(f'{key}: opaque template differs from its source')
        return {**item, 'prepared_sha256': files}

    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        looks = list(pool.map(prepare_look, selected))
    if source_hashes != reviewed_sources() or validation_hash != digest(validation):
        raise ValueError('A source changed during preparation')
    plan = {'frozen_at': timestamp(), 'user_weekly_remaining_percent': 91,
            'limit': LIMIT, 'workers': WORKERS, 'max_image_calls': LIMIT * len(ROLES),
            'draw_model': 'gpt-6.2-sol', 'sprite_review_model': 'gpt-6-luna',
            'sources_sha256': source_hashes, 'final_prompt_manifest_sha256': validation_hash,
            'inventory': inventory, 'mix': mix, 'looks': looks}
    once(RUN / 'plan.json', plan)
    print(json.dumps({'prepared': len(looks), 'mix': mix, 'plan_sha256': digest(RUN / 'plan.json')}), flush=True)


def run_look(item, operator):
    key = item['look']
    directory = RUN / key
    if producer.STOP.is_set():
        return key, 'unstarted'
    if producer.free_space() < producer.RESERVE + WORKERS * producer.PAIR_BUDGET:
        producer.pause('working disk reserve reached', key)
        return key, 'unstarted'
    if hashes(directory, PREPARED) != item['prepared_sha256']:
        return producer.hold(key, directory, 'prepare', 1, 'frozen input changed', halt=True)
    once(directory / 'claimed.json', {'at': timestamp(), 'look': key})

    for role in ROLES:
        if producer.STOP.is_set():
            return key, 'interrupted'
        references = hashes(directory, ('template.png', 'splash.png')) if role == 'sheet' else {}
        once(directory / f'{role}-request.json',
             {'at': timestamp(), 'model': 'gpt-6.2-sol', 'transparent': role == 'splash',
              'prompt_sha256': item['prepared_sha256'][f'{role}-prompt.txt'],
              'references_in_order': references})
        code, _ = producer.run_phase(directory, 'draw', ['bash', '-c', operator, OPERATOR, directory, role])
        saved = [name for name in (f'{role}.png', f'{role}.candidate.png', f'{role}.attempt',
                                   f'{role}.limit', f'{role}.hold', f'{role}-worker.txt', f'{role}-worker.log')
                 if (directory / name).is_file()]
        once(directory / f'{role}-outcome.json',
             {'at': timestamp(), 'returncode': code, 'sha256': hashes(directory, saved)})
        if code:
            reason = {65: 'source alpha or moderation hold', 75: 'provider usage or worker lock hold',
                      76: 'draw receipt needs recovery'}.get(code, 'draw failed')
            return producer.hold(key, directory, role, code, reason, halt=code != 65)
        if (hashes(directory, PREPARED) != item['prepared_sha256']
                or references != hashes(directory, references)):
            return producer.hold(key, directory, role, 1, 'image inputs changed during drawing', halt=True)
    if producer.STOP.is_set():
        return key, 'interrupted'
    code, output = producer.run_phase(
        directory, 'sprite-review', [producer.PYTHON, TOOLS / 'sprite_review.py', directory])
    if code:
        reason = ('provider usage limit' if producer.PROVIDER_LIMIT.search(output)
                  else 'sprite calibration, quality or native layout needs review' if code == os.EX_DATAERR
                  else 'sprite review receipt needs recovery')
        return producer.hold(key, directory, 'sprite-review', code, reason, halt=code != os.EX_DATAERR)
    # This also verifies every exact WebP and FX file and their Luna evidence.
    verified_delivery(key, directory)
    producer.marker(directory / 'result.json', {'look': key, 'stage': 'verified'})
    return key, 'verified'


def status():
    plan = read(RUN / 'plan.json')
    rows = [RUN / item['look'] for item in plan['looks']]
    counts = {name: sum((directory / path).exists() for directory in rows) for name, path in (
        ('claimed', 'claimed.json'), ('splash_requests', 'splash-request.json'),
        ('sheet_requests', 'sheet-request.json'), ('splash_pngs', 'splash.png'),
        ('sheet_pngs', 'sheet.png'), ('luna_receipts', 'sprite-read.json'))}
    records = [read(directory / 'result.json', {}) for directory in rows]
    results = Counter(record.get('reason', record.get('stage', 'pending')) for record in records)
    return {'planned': len(rows), **counts, 'results': dict(results),
            'pause': read(RUN / 'pause', {}), 'started': read(RUN / 'started.json', {}),
            'quota_before': read(RUN / 'quota-before.json', {}), 'quota_after': read(RUN / 'quota-after.json', {})}


def run(plan_hash):
    path = RUN / 'plan.json'
    plan = read(path)
    if digest(path) != plan_hash or plan['sources_sha256'] != reviewed_sources():
        raise ValueError('Frozen cohort or source changed')
    if len({item['look'] for item in plan['looks']}) != len(plan['looks']) or len(plan['looks']) != LIMIT:
        raise ValueError('Expected exactly 100 look IDs')
    catalog, installed = (read(TOOLS / name) for name in ('looks.json', 'installed.json'))
    if any(not untouched(item['look'], installed, catalog) for item in plan['looks']):
        raise ValueError('A selected look already has retained art or drawing receipts')
    if any(hashes(RUN / item['look'], PREPARED) != item['prepared_sha256'] for item in plan['looks']):
        raise ValueError('A frozen input changed')
    once(RUN / 'started.json', {'at': timestamp(), 'plan_sha256': plan_hash, 'pid': os.getpid()})
    producer.RUN = RUN
    operator = OPERATOR.read_text()
    signal.signal(signal.SIGINT, producer.request_stop)
    signal.signal(signal.SIGTERM, producer.request_stop)
    observed = quota_snapshot(RUN / 'quota-before.json')
    print(json.dumps({'started': timestamp(), 'quota_before': observed}), flush=True)
    try:
        with ThreadPoolExecutor(max_workers=WORKERS) as pool:
            futures = {pool.submit(run_look, item, operator): item['look'] for item in plan['looks']}
            for finished in as_completed(futures):
                key = futures[finished]
                try:
                    _, outcome = finished.result()
                except (OSError, ValueError, subprocess.SubprocessError) as error:
                    _, outcome = producer.hold(key, RUN / key, 'worker', 1, str(error), halt=True)
                if outcome != 'unstarted':
                    print(key, outcome, flush=True)
    finally:
        quota_snapshot(RUN / 'quota-after.json')
        once(RUN / 'finished.json', {'at': timestamp(), **status()})
        print(json.dumps(status()), flush=True)
    return 75 if producer.STOP.is_set() else 0


if __name__ == '__main__':
    operation, *args = sys.argv[1:]
    if operation in ('quota', 'status') and not args:
        print(json.dumps(quota() if operation == 'quota' else status(), indent=2))
    elif (operation, len(args)) in (('prepare', 0), ('run', 1)):
        with (PRODUCTION / 'cohort.lock').open('a') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if not (PRODUCTION / 'pause').is_file():
                raise ValueError('The original queue must remain paused')
            if operation == 'prepare':
                prepare()
            else:
                raise SystemExit(run(args[0]))
    else:
        raise SystemExit('Usage: trial.py prepare | run PLAN_SHA256 | status | quota')
