"""Prepare and run the two-group thrall pilot once on the ChatGPT subscription."""
import argparse
from collections import Counter
import fcntl
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / 'v6/tools/thrall-looks'
RAW = (HERE / 'raw').resolve(strict=True)
RUN = RAW / 'thrall-pilot-v1'
GROUPS = ('wolfkin-man/thrall-cooking', 'dragonkin-woman/thrall-magic')
NODE_BIN = Path.home() / '.nvm/versions/node/v22.15.0/bin'
sys.path.insert(0, str(next((REPO / 'experiments').glob('E-0488-*'))))

import trial
from install import validate_images

producer = trial.producer
digest, read, hashes, once = trial.digest, trial.read, trial.hashes, trial.once


def frozen_files():
    return [
        HERE / 'pilot.py', trial.OPERATOR, Path(trial.__file__), Path(producer.__file__),
        TOOLS / 'prepare.ts', TOOLS / 'thrall_review.py',
        TOOLS / 'looks.json', TOOLS / 'mapping.json', REPO / 'tools/art_vision.py', REPO / 'tools/fx-read.py',
        REPO / 'v5/server/unitart/cut.py', REPO / 'v5/server/unitart/magenta_key.py',
        *(TOOLS.parent / 'merc-looks').glob('*.py'),
        next((REPO / 'experiments').glob('E-0492-*')) / 'recovery-webp.c',
    ]


def prepare():
    if RUN.exists():
        raise ValueError('The pilot already has a frozen preparation')
    catalog = read(TOOLS / 'looks.json')
    mappings = read(TOOLS / 'mapping.json')['groups']
    sources = hashes(REPO, [str(path.relative_to(REPO)) for path in frozen_files()])
    groups = {group: mappings[group] for group in GROUPS}
    for group, mapping in groups.items():
        expected = [f'{group}-{slot}' for slot in range(1, 6)]
        if mapping['looks'] != expected or len(mapping['dispositions']) != 30 or set(mapping['dispositions'].values()) != set(expected):
            raise ValueError(f'{group}: expected five used looks and thirty mapped dispositions')
    keys = [key for group in groups.values() for key in group['looks']]
    stock = [key for key in keys if catalog[key]['origin'] == 'stock']
    fresh = [key for key in keys if catalog[key]['origin'] == 'new']
    if len(stock) > 2 or not 8 <= len(fresh) <= 10 or len(stock) + len(fresh) != 10:
        raise ValueError('Pilot must contain eight to ten fresh looks and ten total looks')
    preserved = {}
    for key in stock:
        prefix = REPO / 'v5/public/img/units' / catalog[key]['legacyKey']
        files, _ = validate_images(prefix, pixels=False)
        preserved[key] = hashes(REPO, [str(path.relative_to(REPO)) for path in files])
    with TemporaryDirectory(dir=RAW, prefix='.pilot-stage-') as temporary:
        stage = Path(temporary) / 'pilot'
        prepared = {}
        for key in fresh:
            work = stage / key
            subprocess.run([REPO / 'v5/node_modules/.bin/tsx', TOOLS / 'prepare.ts', key, work],
                           cwd=REPO, check=True)
            prepared[key] = hashes(work, (*trial.PREPARED, 'prepared.json'))
        if hashes(REPO, sources) != sources:
            raise ValueError('The catalog or review code changed during pilot preparation')
        plan = {'groups': groups, 'stock': {key: catalog[key] for key in stock}, 'fresh': prepared,
                'stock_sha256': preserved,
                'sources': sources, 'maximum_image_requests': 2 * len(fresh), 'maximum_luna_reads': len(fresh),
                'draw_model': 'gpt-6.2-sol', 'review_model': 'gpt-6-luna', 'review_effort': 'medium'}
        once(stage / 'plan.json', plan)
        stage.rename(RUN)
    print(f'Frozen pilot {digest(RUN / "plan.json")}, {len(fresh)} fresh and {len(stock)} retained looks.')


def check_plan(plan_hash):
    path = RUN / 'plan.json'
    plan = read(path)
    fresh = plan['fresh']
    expected = {f'{group}-{slot}' for group in GROUPS for slot in range(1, 6)}
    if (digest(path) != plan_hash or set(plan['groups']) != set(GROUPS)
            or set(fresh) & set(plan['stock']) or set(fresh) | set(plan['stock']) != expected
            or not 8 <= len(fresh) <= 10 or plan['maximum_image_requests'] != 2 * len(fresh)
            or plan['maximum_luna_reads'] != len(fresh)
            or hashes(REPO, plan['sources']) != plan['sources']):
        raise ValueError('The prepared pilot allowlist or frozen review source differs')
    for key, inputs in fresh.items():
        if inputs != hashes(RUN / key, inputs):
            raise ValueError(f'{key}: prepared bytes differ from the frozen plan')
    for key, inputs in plan['stock_sha256'].items():
        if inputs != hashes(REPO, inputs):
            raise ValueError(f'{key}: stock bytes differ from the frozen plan')
    return plan


def worker_env():
    node, codex = NODE_BIN / 'node', NODE_BIN / 'codex'
    if subprocess.check_output([node, '--version'], text=True).split('.')[0] != 'v22' or not codex.is_file():
        raise ValueError('The known Node 22 and Codex subscription CLI are required')
    producer.ENV.update(CODEX_BIN=str(codex), PATH=f'{NODE_BIN}:{producer.ENV["PATH"]}', AIRAIDER_VISION='luna')


def run_look(key, inputs, operator):
    work = RUN / key
    for role in ('splash', 'sheet'):
        references = ['template.png', 'splash.png'] if role == 'sheet' else []
        reference_hashes = hashes(work, references)
        once(work / f'{role}-request.json', {
            'at': trial.timestamp(), 'model': 'gpt-6.2-sol', 'transparent': role == 'splash',
            'prompt_sha256': inputs[f'{role}-prompt.txt'],
            'references_in_order': [{'file': name, 'sha256': reference_hashes[name]} for name in references],
        })
        code, output = producer.run_phase(work, 'draw', ['bash', '-c', operator, trial.OPERATOR, work, role])
        evidence = [name for name in (f'{role}.png', f'{role}.candidate.png', f'{role}.attempt', f'{role}.limit',
                                     f'{role}.hold', f'{role}-worker.txt', f'{role}-worker.log') if (work / name).is_file()]
        once(work / f'{role}-outcome.json', {'at': trial.timestamp(), 'returncode': code, 'sha256': hashes(work, evidence)})
        if code:
            return role, code, output.strip()
        if inputs != hashes(work, inputs) or reference_hashes != hashes(work, references):
            return role, 1, 'Image inputs changed during drawing'
    for action in ('prepare', 'read', 'verify'):
        code, output = producer.run_phase(work, 'sprite-review', [sys.executable, TOOLS / 'thrall_review.py', action, work])
        if code:
            return action, code, output.strip()
    return 'verified', 0, ''


def run(plan_hash):
    with (RUN / 'pilot.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        plan = check_plan(plan_hash)
        if (RUN / 'started.json').exists() or any((RUN / key / f'{role}-request.json').exists()
                                                for key in plan['fresh'] for role in ('splash', 'sheet')):
            raise ValueError('The frozen pilot was already started')
        if shutil.disk_usage(RUN).free < producer.RESERVE + producer.PAIR_BUDGET * len(plan['fresh']):
            raise ValueError('The working disk reserve would be crossed')
        worker_env()
        operator = trial.OPERATOR.read_text()
        once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': plan_hash})
        trial.quota_snapshot(RUN / 'quota-before.json')
        try:
            for key, inputs in plan['fresh'].items():
                check_plan(plan_hash)
                stage, code, detail = run_look(key, inputs, operator)
                once(RUN / key / 'result.json', {'look': key, 'stage': stage, 'returncode': code, 'detail': detail})
                print(key, stage, code, flush=True)
                if code not in (0, 65) or producer.PROVIDER_LIMIT.search(detail):
                    return code or 75
            return 0
        finally:
            trial.quota_snapshot(RUN / 'quota-after.json')
            once(RUN / 'finished.json', {'at': trial.timestamp(), **status(plan)})


def status(plan):
    work = [RUN / key for key in plan['fresh']]
    results = [read(path / 'result.json', {}) for path in work]
    return {
        'planned': len(work), 'stock': len(plan['stock']),
        'requests': {role: sum((path / f'{role}-request.json').exists() for path in work)
                     for role in ('splash', 'sheet')},
        'luna_receipts': sum((path / 'sprite-read.json').exists() for path in work),
        'results': dict(Counter(row.get('stage', 'unstarted') for row in results)),
    }


def main():
    global RUN
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'run', 'status'))
    parser.add_argument('--plan-sha256', help='Reviewed allowlist hash required to start the one-shot pilot')
    parser.add_argument('--version', type=int, default=1, help='Version of the frozen pilot preparation')
    args = parser.parse_args()
    if args.version < 1:
        parser.error('Use a positive pilot version.')
    RUN = RAW / f'thrall-pilot-v{args.version}'
    if args.action == 'prepare':
        prepare()
    elif args.action == 'status':
        print(json.dumps(status(read(RUN / 'plan.json')), indent=2))
    elif args.plan_sha256:
        return run(args.plan_sha256)
    else:
        parser.error('The run action requires --plan-sha256.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
