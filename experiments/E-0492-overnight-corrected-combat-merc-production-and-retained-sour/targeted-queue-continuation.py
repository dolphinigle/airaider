#!/usr/bin/env python3
"""Resume the frozen contact queue, retaining the exact first draw and evidence."""

import argparse
import fcntl
import importlib.util
import json
import os
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
SCRIPT = Path(__file__).resolve()
V1_CODE = HERE / 'targeted-queue.py'
loader = importlib.util.spec_from_file_location('targeted_queue_v1', V1_CODE)
queue = importlib.util.module_from_spec(loader)
sys.modules[loader.name] = queue
loader.loader.exec_module(queue)

trial = queue.trial
require = queue.require
V1 = queue.RUN
RECOVER = 'dragonkin-woman/fae-3'
V1_PLAN_SHA256 = '724399751e240e47046434858ffd2980985cd436008abbf09b524879b61e84c8'
RUN = V1 / 'continuation-v2'
queue.RUN = RUN
queue.PUBLICATION = RUN / 'publication-stage'

original_code = queue.current_code
original_exact = queue.exact_review_evidence
original_repair = queue.repair


def pinned_code():
    return {**original_code(), 'continuation_sha256': trial.digest(SCRIPT),
            'v1_plan_sha256': trial.digest(V1 / 'plan.json')}


def exact_json(job, proof, inputs):
    # The cutter's alpha bounds are tuples before writing the cut report.
    # Normalize those to JSON arrays before the exact proof comparison.
    return original_exact(job, json.loads(json.dumps(proof)), inputs)


def prior_scope(job):
    original = V1 / 'looks' / job.look
    require((original / 'draw-claimed.json').is_file() and not (original / 'review-claimed.json').exists()
            and not (original / 'assembled/sprite-read.json').exists(), 'Retained edit has a conflicting claim')
    previous = trial.read(original / 'result.json')
    receipt = trial.read(original / 'draw-result.json')
    require(previous['stage'] == 'assembly-hold'
            and previous['detail'] == 'Exact delivery or combined review evidence changed'
            and receipt['returncode'] == 0 and receipt['native_sha256'] == trial.digest(original / 'edit/sheet.png'),
            'The retained draw differs from the interrupted attempt')
    return original


def recover(job, frozen):
    queue.guard(frozen)
    original = prior_scope(job)
    require(queue.trial.hashes(original, frozen['retained_sha256']) == frozen['retained_sha256'],
            'Retained draw or review evidence changed')
    job.scope.mkdir(parents=True, exist_ok=False)
    shutil.copytree(original / 'edit', job.draw)
    shutil.copytree(original / 'assembled', job.stage)
    inputs = trial.read(original / 'prepared.json')['inputs_sha256']
    proof = trial.read(job.stage / 'sprite-cut-report.json')['targeted_pose_repair']
    evidence = exact_json(job, proof, inputs)
    require(trial.read(original / 'offline-test.json')['retained_exact_count'] == 18
            and len(proof['retained_sha256']) == 18
            and all(proof['delivery_sha256'][name] == job.row['original_sha256'][name]
                    for name in proof['retained_sha256'])
            and trial.read(job.stage / 'sprite-cut-report.json')['checks']['ok'],
            'The retained exact assembly must pass every code gate')
    trial.once(job.scope / 'assembly.json', proof)
    trial.once(job.scope / 'recovered-draw.json', {'prior_receipt_sha256': trial.digest(original / 'draw-result.json'),
               'native_sha256': proof['native_edit_sha256'], 'provider_calls_added': 0})
    queue.guard(frozen)
    trial.once(job.scope / 'review-claimed.json', {'model': 'gpt-6-luna', 'effort': 'medium',
               'at': trial.timestamp(), 'exact_evidence': evidence})
    code = queue.pilot.run_logged(job.stage, 'review.log', [
        sys.executable, queue.pilot.TOOLS / 'sprite_review.py', job.stage])
    receipt = job.stage / 'sprite-read.json'
    receipt_hash = trial.digest(receipt) if receipt.is_file() else None
    trial.once(job.scope / 'review-result.json', {'returncode': code, 'receipt_sha256': receipt_hash})
    output = queue.provider_outcome(job, job.stage, code, 'review.log')
    require(exact_json(job, proof, inputs) == evidence, 'Reviewed evidence changed from preflight')
    if code:
        queue.result(job, 'review-hold', returncode=code, receipt_sha256=receipt_hash,
                     detail=output.strip().splitlines()[-1:] or ['No diagnostic'])
        return None
    entry, _ = queue.verified_delivery(job.look, job.stage)
    alias = queue.PUBLICATION / job.look
    alias.parent.mkdir(parents=True, exist_ok=True)
    alias.symlink_to(job.stage.resolve(strict=True), target_is_directory=True)
    queue.result(job, 'verified', receipt_sha256=receipt_hash)
    return entry


def repair(job, frozen):
    if job.look == RECOVER:
        return recover(job, frozen)
    prior = V1 / 'looks' / job.look
    require(not (prior / 'draw-claimed.json').exists() and not (prior / 'review-claimed.json').exists()
            and not (prior / 'result.json').exists(), f'{job.look}: an earlier attempt or disposition exists')
    return original_repair(job, frozen)


queue.current_code = pinned_code
queue.exact_review_evidence = exact_json
queue.repair = repair


def prepare():
    require(trial.digest(V1 / 'plan.json') == V1_PLAN_SHA256 and (V1 / 'finished.json').exists()
            and (V1 / 'pause').exists(), 'The original finite invocation must be stopped')
    frozen = trial.read(V1 / 'plan.json')
    require(frozen['code'] == original_code(), 'Original frozen tooling changed')
    raw_rows = frozen['looks']
    looked = [queue.Job(row) for row in raw_rows]
    retained, = (job for job in looked if job.look == RECOVER)
    original = prior_scope(retained)
    pending = []
    excluded = {}
    for row in raw_rows:
        if row['look'] == RECOVER:
            continue
        prior = V1 / 'looks' / row['look']
        state = trial.read(prior / 'result.json', {})
        if state:
            require(state['stage'] == 'offline-hold', 'Only already recorded offline holds may be excluded')
            excluded[row['look']] = state['stage']
        else:
            require(not (prior / 'draw-claimed.json').exists() and not (prior / 'review-claimed.json').exists(),
                    'A pending look has a provider claim')
            pending.append(row)
    require(len(pending) == 13 and len(excluded) == 2, 'Expected 13 untouched IDs and two offline holds')
    retained_names = ('prepared.json', 'draw-claimed.json', 'draw-result.json', 'offline-test.json', 'result.json',
                      'edit/sheet.png', 'assembled/sprite-cut-report.json', 'assembled/sprite-prepared.json')
    source_hashes = trial.hashes(original, retained_names)
    proof = trial.read(original / 'assembled/sprite-cut-report.json')['targeted_pose_repair']
    require(len(proof['retained_sha256']) == 18
            and all(proof['delivery_sha256'][name] == retained.row['original_sha256'][name]
                    for name in proof['retained_sha256'])
            and trial.hashes(original / 'assembled', queue.pilot.EXPORTS) == proof['delivery_sha256'],
            'Recovered exact assembly differs from the verified replacement bytes')
    RUN.mkdir(exist_ok=False)
    trial.once(RUN / 'plan.json', {'looks': [retained.row, *pending], 'excluded': excluded,
               'first_draw_recovery': RECOVER, 'retained_sha256': source_hashes, 'code': pinned_code(),
               'prepared_at': trial.timestamp(), 'maximum_image_calls': 13,
               'maximum_combined_reads': 14, 'worker_count': 1})
    print(trial.digest(RUN / 'plan.json'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'run', 'status'))
    parser.add_argument('plan_sha256', nargs='?')
    args = parser.parse_args()
    if args.command == 'prepare':
        require(not RUN.exists(), 'Continuation is already prepared')
        prepare()
        return 0
    if args.command == 'status':
        print(json.dumps(queue.status(), indent=2))
        return 0
    require(args.plan_sha256 and os.environ.get('INVOCATION_ID'), 'A frozen hash and service invocation are required')
    with (RUN / 'queue.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return queue.run(args.plan_sha256)


if __name__ == '__main__':
    raise SystemExit(main())
