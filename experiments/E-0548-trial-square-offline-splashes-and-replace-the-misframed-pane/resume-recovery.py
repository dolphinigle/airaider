#!/usr/bin/env python3
"""Prepare or run the disjoint, receipt-bound continuation of E-0536."""

import argparse
import csv
from importlib.util import module_from_spec, spec_from_file_location
import json
import os
from pathlib import Path
import re
import shutil
import signal
import sys
from tempfile import TemporaryDirectory
from threading import Event, Lock, Thread
from time import time

from PIL import Image

sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
EXPERIMENTS = HERE.parent
V1 = next(EXPERIMENTS.glob('E-0536-*'))
OLD = (V1 / 'raw/recovery-v1').resolve()
RUN = (HERE / 'raw/recovery-v2').resolve()
CAPTURE = '645efc0862d042c68ceab42a9060fdd4b43ff05109a2de581491cbaccdad90e6'
PROMPT = 'v5/src/unitart/prompts.ts'
PROMPT_SHA = 'e5f2ef0ba376341fbb02f170f1df3958215cc7e8aaa09f4ada5326ea75b65a98'
UNIT = 'airaider-e0548-recovery-v2.service'
ACCOUNT_MESSAGE = re.compile(
    r'^(?:ERROR: )?(?:You[’\x27]ve hit your usage limit\.|Account (?:usage|quota) limit reached\b'
    r'|Ordinary subscription usage (?:is )?(?:blocked|unavailable)\b)', re.I | re.M,
)
C = None


def require(condition, message):
    if not condition:
        raise ValueError(message)


def load(name, path):
    spec = spec_from_file_location(name, path)
    module = module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def controls():
    global C
    C = load('resume_original_controller', V1 / 'controller.py')
    C.RUN = RUN
    C.UNIT = UNIT
    C.QUIET += ('prepared',)
    return C


def hashes(directory):
    files = sorted(directory.iterdir())
    require(all(path.is_file() and not path.is_symlink() for path in files),
            f'Expected a flat unlinked receipt directory: {directory}')
    return {path.name: C.digest(path) for path in files}


def checkpoint():
    old_capture = OLD / 'capture.json'
    require((OLD / 'stop').is_file() and C.digest(old_capture) == CAPTURE
            and C.read(OLD / 'capture-seal.json') == {'sha256': CAPTURE}, 'Old recovery is not the bound stopped capture')
    plan = C.read(old_capture)
    require(C.manifest(plan['code_sha256']) == plan['code_sha256'], 'Original recovery controls changed')
    require(plan['slots'] == list(C.SLOTS), 'Original slot allocation changed')
    return plan


def disjoint_jobs(plan):
    audit = next(EXPERIMENTS.glob('E-0547-*/affected.csv'))
    with audit.open(newline='') as rows:
        affected = {f'{row["kind"]}/{row["look"]}' for row in csv.DictReader(rows)}
    old_work = OLD / 'work'
    progress = C.snapshot(plan, old_work)
    require((progress['remaining'], len(progress['pending_publication'])) == (556, 4),
            'Expected 556 unfinished and four unpublished verified results')
    unpublished = set(progress['pending_publication'])
    jobs = [job for job in plan['jobs']
            if job['key'] in unpublished or not (old_work / job['key'] / 'result.json').exists()]
    require(len(affected) == 405 and affected.isdisjoint(job['key'] for job in jobs),
            'Recovery overlaps the 405 splash replacement roster')
    return jobs, unpublished, audit


def geometry(module, source):
    result = module.validate_native(source)
    width, height = result['native_size']
    _, _, panel, bottom = result['crop']
    require(bottom == height and panel == result['separator_px'][0], 'Splash crop differs from its native divider')
    # These integer bounds include exact 2% canvas and 5% fit-loss boundaries.
    result['square_within_2_percent'] = abs(width - height) * 100 <= height * 2
    shorter, longer = sorted((panel * 4, height * 3))
    result['card_crop_within_5_percent'] = 100 * shorter >= 95 * longer
    result['card_crop_loss'] = 1 - shorter / longer
    return result


def gate_splash(module, directory, *, inspect_delivery=False):
    source = directory / 'splash.png'
    spec = C.read(directory / 'spec.json')
    proof = {'native_sha256': C.digest(source)}
    if spec.get('_offlineSplashDelivery') is None:
        require(inspect_delivery, 'A fresh splash must use the painted-panel delivery')
        with Image.open(source) as image, Image.open(directory / 'u-splash.webp') as delivery:
            require('A' in delivery.getbands() and delivery.getchannel('A').getextrema()[0] < 255,
                    'Expected the exact prior transparent splash delivery')
            proof.update(native_size=list(image.size), delivered_size=list(delivery.size), legacy_alpha=True)
        return proof
    require(spec.get('_offlineSplashDelivery') == 'opaque-panel-v1', 'Unknown splash mode')
    try:
        proof.update(geometry(module, source))
        if inspect_delivery:
            module.proof(source, directory / 'u-splash.webp')
    except (OSError, ValueError) as error:
        proof['error'] = str(error)
    return proof


def accepted(proof):
    return 'error' not in proof and (proof.get('legacy_alpha') is True or (
        proof.get('square_within_2_percent') is True and proof.get('card_crop_within_5_percent') is True))


def inspect_prior(module, job, old, copied, unpublished, receipt):
    if unpublished or C.read(copied / 'recovery.json').get('draw_roles') == ['splash', 'sheet']:
        inputs = receipt.prepared(copied, job['key'])
        require(receipt.completed(copied, 'splash', inputs) == C.digest(old / 'splash.png'),
                'Copied splash differs from the exact v1 source')
        if C.read(copied / 'spec.json').get('_offlineSplashDelivery') is None:
            binding = C.read(copied / 'recovery.json')
            require(binding['draw_roles'] == ['sheet']
                    and receipt.completed(copied, 'splash', inputs) == binding['original_native']['splash'],
                    'Legacy alpha splash is missing its exact retained-role binding')
        proof = gate_splash(module, copied, inspect_delivery=unpublished)
        C.write(copied / 'splash-geometry.json', proof)
        if not accepted(proof):
            C.write(copied / 'result.json', {
                'look': job['key'], 'stage': 'splash geometry hold', 'original_result_sha256': job['sha256'],
                'role': 'splash', 'reason': 'The saved painted splash exceeds the canvas or card-crop tolerance',
                'geometry': proof,
            })
        return proof
    return None


def runtime_modules(runtime):
    unitart = runtime / 'v5/server/unitart'
    receipt = next(runtime.glob('experiments/E-0499-*/merc_receipts.py'))
    return load('resume_splash_panel', unitart / 'splash_panel.py'), load('resume_receipts', receipt)


def prepare(plan):
    require(not RUN.exists(), f'Continuation already prepared: {RUN}')
    jobs, unpublished, audit = disjoint_jobs(plan)
    new_prompt = EXPERIMENTS.parent / PROMPT
    require(C.digest(new_prompt) == PROMPT_SHA, 'Approved square prompt source changed')
    inherited = plan['handoff']['source_sha256']
    require(PROMPT in inherited, 'Original runtime lacks the splash prompt source')
    with TemporaryDirectory(prefix='recovery-v2-', dir=RUN.parent) as temp:
        staging = Path(temp) / RUN.name
        runtime = staging / 'runtime'
        shutil.copytree(OLD / 'runtime', runtime, symlinks=True, ignore=shutil.ignore_patterns('__pycache__'))
        C.validate_runtime(runtime, inherited)
        # Copy, never write through a link into v1.
        (runtime / PROMPT).unlink()
        shutil.copy2(new_prompt, runtime / PROMPT)
        runtime_sha = {**inherited, PROMPT: PROMPT_SHA}
        C.validate_runtime(runtime, runtime_sha)
        panel, receipt = runtime_modules(runtime)
        work = staging / 'work'
        work.mkdir()
        copied_evidence = {}
        checked = {}
        for job in jobs:
            key = job['key']
            old = OLD / 'work' / key
            if not old.exists():
                continue
            require(old.resolve() == old, f'Unfinished job directory is linked: {key}')
            expected = hashes(old)
            copied = work / key
            shutil.copytree(old, copied)
            require(hashes(copied) == expected and hashes(old) == expected, f'V1 evidence changed for {key}')
            copied_evidence[key] = expected
            if (proof := inspect_prior(panel, job, old, copied, key in unpublished, receipt)) is not None:
                checked[key] = proof
        require(len(checked) == 5, 'Expected four unpublished splash checks and the unfinished first role')
        code = C.manifest({*plan['code_sha256'], str(Path(__file__).resolve().relative_to(EXPERIMENTS.parent))})
        capture = {
            'predecessor': CAPTURE, 'jobs': jobs, 'slots': plan['slots'], 'code_sha256': code,
            'runtime_sha256': runtime_sha, 'service_environment': plan['handoff']['service_environment'],
            'replacement_roster_sha256': C.digest(audit), 'copied_v1_evidence': copied_evidence,
            'prior_splash_geometry': checked,
        }
        C.write(staging / 'capture.json', capture)
        C.write(staging / 'capture-seal.json', {'sha256': C.digest(staging / 'capture.json')})
        C.write(staging / 'status.json', {'state': 'prepared', 'at_epoch': time()})
        staging.rename(RUN)
    return C.report()


def sealed(plan):
    path = RUN / 'capture.json'
    capture = C.read(path)
    require(capture and C.read(RUN / 'capture-seal.json') == {'sha256': C.digest(path)}
            and capture['predecessor'] == CAPTURE, 'Continuation seal changed')
    jobs, _, audit = disjoint_jobs(plan)
    require(capture['jobs'] == jobs and capture['slots'] == list(C.SLOTS)
            and capture['replacement_roster_sha256'] == C.digest(audit)
            and C.manifest(capture['code_sha256']) == capture['code_sha256'], 'Continuation jobs or policy changed')
    C.validate_runtime(RUN / 'runtime', capture['runtime_sha256'])
    return capture


def confirmed_prior_stop():
    actual = C.show('airaider-e0536-recovery.service')
    require(actual['ActiveState'] == 'inactive' and actual['MainPID'] == actual['ControlPID'] == '0'
            and actual['TasksCurrent'] in ('', '0', '[not set]'), 'Original recovery service has not drained')


def account_refusal(directory, role, outcome):
    if outcome.get('returncode') != 76:
        return False
    for ending in ('log', 'txt'):
        path = directory / f'{role}-worker.{ending}'
        if path.name in outcome['sha256'] and ACCOUNT_MESSAGE.search(path.read_text(errors='replace')):
            return True
    return False


class Account:
    """Gate future dispatch on authoritative meter data, with a durable refusal fence."""

    def __init__(self, meter, paused):
        self.meter = meter
        self.paused = paused
        self.lock = Lock()
        self.observed = None
        self.checked = 0
        self.fence = RUN / 'account-refusal.json'

    def refresh(self, *, force=False):
        with self.lock:
            fence = C.read(self.fence)
            now = time()
            if not force and not fence and self.observed and now - self.checked < 3600:
                if self.observed['resets_at'] > now:
                    return self.observed
            observed = self.meter()
            if fence:
                # A positive reading in a different official window proves that
                # the account moved beyond the window that returned the error.
                if not observed or observed['resets_at'] == fence['resets_at']:
                    self.observed = None
                    if not (RUN / 'official-wait.json').exists() and now < fence['resets_at'] + 60:
                        C.write(RUN / 'official-wait.json',
                                {'state': 'weekly account refusal', 'after': fence['resets_at'] + 60})
                    return None
                self.fence.unlink()
            self.observed, self.checked = observed, now
            return observed

    def stop_dispatch(self, directory, role, evidence, weekly):
        self.paused.set()
        with self.lock:
            if not self.fence.exists():
                C.write(self.fence, {'look': C.read(directory / 'recovery.json')['key'], 'role': role,
                    'evidence': evidence.name, 'evidence_sha256': C.digest(evidence), 'resets_at': weekly})


def attach_worker(worker, panel, account):
    original_step = worker.source_step

    def source_step(work, key, role, inputs, weekly):
        outcome_path = work / f'{role}-outcome.json'
        fresh_dispatch = not outcome_path.exists() and not (
            worker.receipt.exists(work / f'{role}-request.json') or worker.receipt.saved(work, role))
        if fresh_dispatch:
            if worker.pause(weekly) or not account.refresh() or worker.pause(weekly):
                account.paused.set()
                return 'waiting'
            if role == 'splash':
                prompt = (work / 'splash-prompt.txt').read_text()
                require('square 1024 × 1024 pixel canvas (1:1)' in prompt and '768 × 1024 pixels (3:4)' in prompt,
                        f'{key}: frozen splash request lacks approved canvas or panel geometry')
        result = original_step(work, key, role, inputs, weekly)
        if outcome_path.is_file():
            try:
                _, outcome = worker.receipt.outcome(work, role, inputs)
            except (OSError, ValueError, KeyError, TypeError):
                if result != 'ambiguous source hold':
                    raise
            else:
                if account_refusal(work, role, outcome):
                    account.stop_dispatch(work, role, outcome_path, weekly)
        if result is None and role == 'splash':
            proof = gate_splash(panel, work)
            C.write(work / 'splash-geometry.json', proof)
            if not accepted(proof):
                worker.terminal(work, 'splash geometry hold', role='splash', geometry=proof,
                                reason='Painted splash exceeds the canvas or card-crop tolerance')
                return 'splash geometry hold'
        return result

    original_review = worker.review

    def review(kind, key, work, binding, weekly):
        if worker.pause(weekly) or not account.refresh() or worker.pause(weekly):
            account.paused.set()
            return {'stage': 'waiting'}
        result = original_review(kind, key, work, binding, weekly)
        log = work / 'sprite-review.log'
        if result['stage'] in worker.HELD and log.is_file() and ACCOUNT_MESSAGE.search(
                log.read_text(errors='replace')):
            account.stop_dispatch(work, 'review', log, weekly)
        return result

    worker.source_step = source_step
    worker.review = review


def run(capture):
    confirmed_prior_stop()
    require(not (RUN / 'stop').exists(), 'Continuation has its own durable stop')
    keys = ('OPENAI_API_KEY', 'CODEX_API_KEY', 'OPENAI_BASE_URL', 'CODEX_THREAD_ID')
    require(not any(os.environ.get(key) for key in keys), 'Continuation requires a subscription-only environment')
    os.environ.update(capture['service_environment'])
    worker = C.load('resume_worker', V1 / 'worker.py')
    publisher = C.load('resume_publisher', V1 / 'publish.py')
    panel, _ = runtime_modules(RUN / 'runtime')
    stopping, paused, monitor_stop = Event(), Event(), Event()
    account = Account(C.meter, paused)
    C.meter = lambda: account.refresh(force=True)
    attach_worker(worker, panel, account)

    def stop(_signal, _frame):
        stopping.set()
        C.write(RUN / 'stop', {'at_epoch': time(), 'reason': 'operator stop'})

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    work = RUN / 'work'
    C.running_status('starting')
    heartbeat = Thread(target=C.watch, args=(capture, work, monitor_stop, time()), daemon=True)
    heartbeat.start()
    try:
        C.drive(capture, work, worker, publisher, stopping, paused)
    finally:
        monitor_stop.set()
        heartbeat.join()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('plan', 'prepare', 'status', 'monitor', 'run'))
    action = parser.parse_args().action
    controls()
    if action in ('status', 'monitor'):
        report = (C.report(persist=action == 'monitor') if (RUN / 'capture.json').is_file()
                  else {'state': 'unprepared', 'run': str(RUN)})
    elif action == 'plan':
        old = checkpoint()
        jobs, unpublished, _ = disjoint_jobs(old)
        report = {'pending': len(jobs) - len(unpublished), 'unpublished': sorted(unpublished),
                  'slots': list(C.SLOTS), 'run': str(RUN)}
    else:
        with C.lock(C.COHORT_LOCK):
            confirmed_prior_stop()
            old = checkpoint()
            if action == 'prepare':
                report = prepare(old)
            else:
                if not (RUN / 'stop').exists() and not (RUN / 'finished.json').exists():
                    run(sealed(old))
                return
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError) as error:
        raise SystemExit(str(error))
