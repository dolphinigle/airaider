#!/usr/bin/env python3
"""Recut two retained native pairs, then admit at most one first review each."""

import argparse
import fcntl
from importlib import import_module
import json
from pathlib import Path
import shutil
import signal
import subprocess
import sys

import pilot

grounded = import_module('pilot-grounded')
OLD = grounded.RUN.resolve()
RUN = OLD.with_name('grounded-first-read-v1')
RUNTIME = RUN / 'runtime'
PLAN = RUN / 'plan.json'
TOOL = Path('v6/tools/thrall-looks/thrall_review.py')
CUTTER = 'v6/tools/merc-looks/cut.py'
POLICY = 'registered-divider-blend-v1'
CASES = {'orc-man/thrall-cooking-2': ('celebrate', 3), 'elf-woman/thrall-alchemy-3': ('work', 34)}
OLD_EVIDENCE = {
    'plan.json': '2f87ef41ed09d5f4c7bd51b504cae0ef87653237b289ea2f3d2e80b2bdb6a2f8',
    'finished.json': 'f8bf15ebc64d3ff15d2df9ad3f8546c1c1dec6fdca1caebbda78203a1c238bc0',
    'receipt-index.json': 'fcd92af1b5935b8b8095228471dcc758b10e20bb8b773d6ec7087988fbeca4ee',
}
NO_REVIEW = ('sprite-review-request.json', 'sprite-read-inflight.json', 'sprite-read.json', 'review.json')
NODE_BIN = Path.home() / '.nvm/versions/node/v22.15.0/bin'
read, digest, hashes, once = pilot.read, pilot.digest, pilot.hashes, pilot.once
producer, trial, receipt = pilot.producer, pilot.trial, pilot.receipt
CONTROLLER = tuple(str(Path(module.__file__).resolve().relative_to(pilot.REPO))
                   for module in (pilot, grounded, grounded.followup, producer, trial, receipt)) + (
    str(Path(__file__).resolve().relative_to(pilot.REPO)),
)


def under(root, key):
    return root / 'thrall' / key


def never_read(work):
    if any((work / name).exists() for name in NO_REVIEW):
        raise ValueError(f'{work.name}: a review or unresolved review claim already exists')


def old_capture():
    if hashes(OLD, OLD_EVIDENCE) != OLD_EVIDENCE:
        raise ValueError('The terminal grounded pilot evidence changed')
    old = read(OLD / 'plan.json')
    terminal = read(OLD / 'finished.json')['results']
    if (terminal != {'merc': {}, 'thrall': dict.fromkeys(CASES, 'native hold')}
            or set(old['looks']['thrall']) != set(CASES)):
        raise ValueError('Expected exactly the original two native holds')
    return old


def freeze(old, commit):
    if hashes(OLD / 'runtime', old['source_sha256']) != old['source_sha256']:
        raise ValueError('The original frozen runtime changed')
    blob = subprocess.check_output(['git', 'show', f'{commit}:{CUTTER}'], cwd=pilot.REPO)
    if blob == (OLD / 'runtime' / CUTTER).read_bytes() or blob != (pilot.REPO / CUTTER).read_bytes():
        raise ValueError('The committed cleanup must be current and different from the original cutter')
    for name in old['source_sha256']:
        target = RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if name == CUTTER:
            target.write_bytes(blob)
        else:
            shutil.copyfile(OLD / 'runtime' / name, target)
    (RUNTIME / 'v5/node_modules').symlink_to((OLD / 'runtime/v5/node_modules').resolve(strict=True))
    return {**old['source_sha256'], CUTTER: digest(RUNTIME / CUTTER)}


def retain_sources(key, inputs):
    source, work = under(OLD, key), under(RUN, key)
    never_read(source)
    if hashes(source, inputs) != inputs:
        raise ValueError(f'{key}: exact draw inputs changed')
    native = {role: receipt.completed(source, role, inputs) for role in pilot.ROLES}
    names = {*inputs, *(name for role in pilot.ROLES for name in receipt.saved(source, role)),
             *(f'{role}-{suffix}.json' for role in pilot.ROLES for suffix in ('outcome', 'request'))}
    originals = hashes(source, sorted(names))
    work.mkdir(parents=True)
    for name in names:
        shutil.copyfile(source / name, work / name)
    prior = RUN / 'prior' / key
    prior.mkdir(parents=True)
    prior_names = ('pilot-result.json', 'report.json', 'sprite-code.log')
    for name in prior_names:
        shutil.copyfile(source / name, prior / name)
    once(work / 'native-edge-policy.json', {'policy': POLICY, 'sheet_sha256': native['sheet']})
    return {'inputs': inputs, 'prior_files': hashes(prior, prior_names), 'source_files': originals, 'native': native}


def check_case(key, row):
    work, prior = under(RUN, key), under(OLD, key)
    never_read(work)
    never_read(prior)
    if (hashes(work, row['source_files']) != row['source_files']
            or hashes(prior, row['source_files']) != row['source_files']
            or hashes(prior, row['prior_files']) != row['prior_files']
            or hashes(RUN / 'prior' / key, row['prior_files']) != row['prior_files']):
        raise ValueError(f'{key}: original or copied evidence changed')
    for role in pilot.ROLES:
        if receipt.completed(work, role, row['inputs']) != row['native'][role]:
            raise ValueError(f'{key}: exact native role changed')
    staged = read(work / 'sprite-prepared.json')
    grounded.check_view(work, staged)
    if (hashes(work, row['prepared_evidence']) != row['prepared_evidence']
            or hashes(work, staged['sources']) != staged['sources']
            or hashes(work, staged['sha256']) != staged['sha256']
            or hashes(work, staged['images']) != staged['images']
            or digest(work / 'sprite-cut-report.json') != staged['cut_sha256']):
        raise ValueError(f'{key}: the exact approved code or image evidence changed')
    return staged


def check_cleanup(key, work, native):
    report = read(work / 'sprite-cut-report.json')
    proof = report['divider_blend']
    role, pixels = CASES[key]
    components = proof['components']
    if (proof['policy'] != POLICY or proof['sheet_sha256'] != native['sheet']
            or proof['request_sha256'] != digest(work / 'native-edge-policy.json')
            or sum(piece['size'] for piece in components) != proof['removed_pixels']
            or sum(piece['size'] for piece in components if piece['role'] == role
                   and piece['kind'] == 'detached') != pixels):
        raise ValueError(f'{key}: the intended divider removal is not proven')
    return {'sha256': digest(work / 'sprite-cut-report.json'), 'removed_pixels': proof['removed_pixels'],
            'confirmed_role': role, 'confirmed_detached_pixels': pixels}


def prepare(commit):
    old = old_capture()
    if len(commit) != 40 or commit != subprocess.check_output(
            ['git', 'rev-parse', f'{commit}^{{commit}}'], cwd=pilot.REPO, text=True).strip():
        raise ValueError('Use the exact committed cutter revision')
    RUN.mkdir(parents=True, exist_ok=False)
    sources = freeze(old, commit)
    cases = {}
    for key in CASES:
        row = retain_sources(key, old['looks']['thrall'][key]['inputs'])
        work = under(RUN, key)
        code, output = producer.run_phase(work, 'preflight-code', [sys.executable, RUNTIME / TOOL, 'prepare', work])
        if code:
            raise ValueError(f'{key}: offline preparation held, exit {code}: {output[-500:]}')
        row['cleanup'] = check_cleanup(key, work, row['native'])
        row['prepared_evidence'] = hashes(work, ('native-edge-policy.json', 'sprite-prepared.json',
            'thrall-code-evidence.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt', grounded.LAYOUT))
        check_case(key, row)
        cases[key] = row
    plan = {'at': trial.timestamp(), 'cutter_commit': commit, 'prior_evidence_sha256': OLD_EVIDENCE,
            'source_sha256': sources, 'publication_sha256': {str(path): sources[str(path)] for path in pilot.publication_code()},
            'controller_sha256': hashes(pilot.REPO, CONTROLLER), 'visual_view': grounded.VIEW,
            'review_format': grounded.followup.FORMAT, 'native_edge_policy': POLICY,
            'looks': {'merc': {}, 'thrall': cases}, 'maximum_image_calls': 0, 'maximum_luna_reads': 2}
    once(PLAN, plan)
    print(digest(PLAN), flush=True)


def run(expected):
    with (RUN / 'run.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        old_capture()
        plan = read(PLAN)
        cases = plan['looks']['thrall']
        if ((plan['maximum_image_calls'], plan['maximum_luna_reads']) != (0, 2)
                or set(cases) != set(CASES) or plan['looks']['merc'] or digest(PLAN) != expected
                or hashes(RUNTIME, plan['source_sha256']) != plan['source_sha256']
                or hashes(pilot.REPO, plan['controller_sha256']) != plan['controller_sha256']
                or (RUN / 'started.json').is_file() or (RUN / 'stop').exists()):
            raise ValueError('Unexpected plan, frozen source or prior recovery attempt')
        for key, row in cases.items():
            check_case(key, row)
            check_cleanup(key, under(RUN, key), row['native'])
        pilot.stopped_units()
        if not (NODE_BIN / 'codex').is_file() or not subprocess.check_output(
                [NODE_BIN / 'node', '--version'], text=True).startswith('v22.'):
            raise ValueError('The known Node 22 and subscription Codex executable are required')
        producer.ENV.update(CODEX_BIN=str(NODE_BIN / 'codex'), PATH=f'{NODE_BIN}:{producer.ENV["PATH"]}',
                            AIRAIDER_VISION='luna', PYTHONDONTWRITEBYTECODE='1')
        pilot.RUN = grounded.RUN = producer.RUN = RUN
        pilot.RUNTIME = RUNTIME
        for sig in (signal.SIGINT, signal.SIGTERM):
            signal.signal(sig, lambda *_: pilot.STOP.set())
        pilot.SLOTS.mkdir(parents=True, exist_ok=True)
        with (pilot.SLOTS / 'slot-2.lock').open('a') as slot:
            fcntl.flock(slot, fcntl.LOCK_EX | fcntl.LOCK_NB)
            once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': expected, 'slot': 2})
            results = dict.fromkeys(CASES, 'unstarted')
            problem = None
            try:
                for key, row in cases.items():
                    if pilot.stopped():
                        break
                    work = under(RUN, key)
                    prepared = check_case(key, row)
                    results[key] = pilot.review(work, 'thrall')
                    if results[key] in ('verified', 'sprite hold'):
                        saved = read(work / 'sprite-read.json')
                        grounded.check_view(work, saved)
                        if (any(saved.get(field) != value for field, value in prepared.items())
                                or hashes(work, row['source_files']) != row['source_files']):
                            raise ValueError(f'{key}: the combined receipt is not bound to the staged evidence')
                    print(key, results[key], flush=True)
            except (OSError, KeyError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
                problem = str(error)
                results[key] = pilot.record(under(RUN, key), 'blocked', problem)
            finally:
                grounded.gallery(plan)
                once(RUN / 'finished.json', {'at': trial.timestamp(), 'results': {'merc': {}, 'thrall': results},
                    'first_review_requests': sum((under(RUN, key) / NO_REVIEW[0]).is_file() for key in CASES),
                    'first_review_receipts': sum((under(RUN, key) / 'sprite-read.json').is_file() for key in CASES),
                    'source_image_calls': 0, 'problem': problem})
            return 75 if problem else 0


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('action', choices=('prepare', 'run', 'status'))
    args.add_argument('value', nargs='?')
    options = args.parse_args()
    if options.action == 'status':
        print(json.dumps(read(RUN / 'finished.json', {'prepared': PLAN.exists(),
                         'started': (RUN / 'started.json').exists()}), indent=2))
        return 0
    if not options.value:
        args.error('prepare requires the cutter commit and run requires the plan SHA-256')
    if options.action == 'prepare':
        prepare(options.value)
        return 0
    return run(options.value)


if __name__ == '__main__':
    raise SystemExit(main())
