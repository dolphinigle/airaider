#!/usr/bin/env python3
"""Execute a frozen, one-edit-per-look subset of the E-0488 native-contact holds."""

import argparse
from collections import Counter
from dataclasses import dataclass
import fcntl
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SCRIPT = Path(__file__).resolve()
PILOT = HERE / 'targeted-pose.py'
CONTACT = HERE / 'targeted-contact.py'
CANDIDATES = HERE / 'targeted-contact-candidates.json'
AUDIT = HERE / 'raw/recovery-audit.json'
loader = importlib.util.spec_from_file_location('targeted_pose', PILOT)
pilot = importlib.util.module_from_spec(loader)
loader.loader.exec_module(pilot)

import publish
from cut import clean_inner_fringe, clean_outer_guides, sheet_image
from install import replace_json, validate_images, verified_delivery
from motion import duplicates, sample

trial = pilot.trial
require = pilot.require
SOURCE = trial.RUN
RUN = (HERE / 'raw/contact-queue-v1').resolve()
PUBLICATION = RUN / 'publication-stage'
ORIGINALS = (*pilot.SOURCES, *pilot.EXPORTS, 'report.json', 'result.json', 'sprite-review.log',
             'splash-request.json', 'splash-outcome.json', 'sheet-request.json', 'sheet-outcome.json')
PROVIDER_LIMIT = trial.producer.PROVIDER_LIMIT
REGISTRY = pilot.REPO / 'v6/tools/merc-looks/installed.json'
FIRST_CONTACT = 'southerner-man/crossbow-3'
STOPPING = False


@dataclass(frozen=True)
class Job:
    row: dict

    @property
    def look(self):
        return self.row['look']

    @property
    def role(self):
        return self.row['failed_pose']

    @property
    def base(self):
        return SOURCE / self.look

    @property
    def scope(self):
        return RUN / 'looks' / self.look

    @property
    def draw(self):
        return self.scope / 'edit'

    @property
    def stage(self):
        return self.scope / 'assembled'

    @property
    def export(self):
        return f'u-{self.role}.webp'


def source_plan():
    path = SOURCE / 'plan.json'
    require(trial.digest(path) == trial.read(SOURCE / 'started.json')['plan_sha256'],
            'E-0488 executed plan changed')
    return {row['look']: row for row in trial.read(path)['looks']}


def prompt_for(job):
    spec = trial.read(job.base / 'spec.json')
    poses = spec['poses']
    role = job.role
    if role.startswith('work'):
        work = poses['work']
        pose = f"{work['pose'].rstrip('.')}. {work['b' if role == 'work-b' else 'a']}."
    elif role == 'walk':
        pose = ('Mid-stride walking right with the left heel down in front and the rear foot stretched back on its toes, '
                'arms swinging opposite the legs and any carried kit low.')
    else:
        pose = poses['victory' if role == 'celebrate' else role].rstrip('.') + '.'
    scoping = {'idle': 'relaxed idle', 'work-b': 'second work', 'work': 'first work'}
    role_name = scoping.get(role, role.replace('-', ' '))
    return '\n'.join((
        f'Edit image 1 into one full-body {role_name} game sprite in its single cell. Use image 2 for character identity and gear.',
        'Match the adult character’s build, face, hair, outfit, colors, scale and support height.',
        f'Pose: {pose[0].upper() + pose[1:]}',
        'Show the complete figure and gear inside the clear margins with dark outlines around their full shapes.',
        *pilot.prompt().splitlines()[-3:], ''))


def source_of(job, prior):
    source = trial.hashes(job.base, ORIGINALS)
    require(all(source[name] == digest for name, digest in job.row['source_sha256'].items()),
            'E-0488 original evidence differs from the edge audit')
    require({name: source[name] for name in trial.PREPARED} == prior[job.look]['prepared_sha256'],
            'E-0488 prepared source changed')
    for role in trial.ROLES:
        name = f'{role}.png'
        receipt = trial.read(job.base / f'{role}-outcome.json')
        require(receipt['returncode'] == 0 and receipt['sha256'][name] == source[name],
                f'E-0488 native {role} changed')
    checks = trial.read(job.base / 'report.json')['checks']
    target = checks['frames'][job.role]
    require(checks['flags'] == [f'Some frames touch their edge: {job.role}']
            and checks['frames_pass'] == 13 and not target['pass']
            and all(edge in ('left', 'right', 'top') and evidence['opaque_pixels'] > 0
                    for edge, evidence in job.row['native_contact'].items())
            and not any((job.base / name).exists() for name in ('sprite-read.json', 'review.json')),
            'Expected only the audited native contact before the first combined read')
    validate_images(job.base / 'u')
    return source, target['cell']


def current_code():
    return {'tooling': pilot.runtime_hashes(),
            'files': trial.hashes(HERE, [SCRIPT.name, PILOT.name, CONTACT.name, CANDIDATES.name]),
            'audit_sha256': trial.digest(AUDIT)}


def prepare_queue():
    inventory = trial.read(CANDIDATES)
    require(inventory['audit_sha256'] == trial.digest(AUDIT), 'Candidate audit changed')
    preflight_holds = inventory['export_alpha_preflight']['holds']
    exclude = set(preflight_holds) | {FIRST_CONTACT}
    fresh = set(trial.read(HERE / 'raw/combat-v1/plan.json')['selected'])
    prior = source_plan()
    rows = [row for row in inventory['looks'] if row['look'] not in exclude]
    require(len(rows) == len({row['look'] for row in rows}) == 16
            and all(row['look'] not in fresh and row['failed_pose'] in pilot.SPRITES for row in rows),
            'Expected exactly 16 distinct isolated native-contact candidates')
    rendered = []
    for row in rows:
        job = Job(row)
        source, box = source_of(job, prior)
        prompt = prompt_for(job)
        rendered.append(f'{job.look} | {job.role} | {len(prompt.split())} words\n{prompt}')
        row.update(original_sha256=source, pose_box=box,
                   prompt_sha256=hashlib.sha256(prompt.encode()).hexdigest(),
                   prompt_words=len(prompt.split()))
    RUN.mkdir(parents=True, exist_ok=False)
    (RUN / 'rendered-prompts.txt').write_text('\n'.join(rendered))
    trial.once(RUN / 'plan.json', {'looks': rows, 'excluded': sorted(exclude), 'worker_count': 1,
               'maximum_image_calls': len(rows), 'maximum_combined_reads': len(rows),
               'prepared_at': trial.timestamp(), 'code': current_code()})
    print(trial.digest(RUN / 'plan.json'))


def unchanged(plan_item):
    require(trial.hashes(SOURCE / plan_item['look'], ORIGINALS) == plan_item['original_sha256'],
            'Original source or export changed before repair')


def prepare_job(job):
    unchanged(job.row)
    job.draw.mkdir(parents=True, exist_ok=False)
    for name in ('splash.png', 'spec.json', 'splash-prompt.txt'):
        shutil.copyfile(job.base / name, job.draw / name)
    keyed, _ = sheet_image(job.base / 'sheet.png')
    clean, _ = clean_outer_guides(keyed)
    clean, _ = clean_inner_fringe(clean)
    role_cell = Image.fromarray(pilot.figure_cell(clean, job.row['pose_box']))
    edge = max(role_cell.size) + 128
    template = Image.new('RGB', (edge, edge), '#FF00FF')
    template.paste(role_cell, ((edge - role_cell.width) // 2, (edge - role_cell.height) // 2),
                   role_cell.getchannel('A'))
    template.save(job.draw / 'template.png')
    (job.draw / 'sheet-prompt.txt').write_text(prompt_for(job))
    inputs = trial.hashes(job.draw, pilot.EDIT_INPUTS)
    require(inputs['sheet-prompt.txt'] == job.row['prompt_sha256'], 'Rendered image prompt changed')
    trial.once(job.scope / 'prepared.json', {'look': job.look, 'pose': job.role, 'inputs_sha256': inputs,
               'source_sha256': job.row['original_sha256']})
    return inputs


def cut_delivery(job, destination, replacement, inputs):
    original_keyed, _ = sheet_image(job.base / 'sheet.png')
    with Image.open(job.base / 'sheet.png') as native:
        original = np.asarray(native.convert('RGB'))
    patch, key = pilot.native_patch(replacement)
    combined, placement = pilot.composite(original, original_keyed, patch, job.row['pose_box'])
    destination.mkdir()
    for name in pilot.SOURCES:
        if name != 'sheet.png':
            shutil.copyfile(job.base / name, destination / name)
    Image.fromarray(combined).save(destination / 'sheet.png')
    code = pilot.run_logged(destination, 'cut.log', [
        sys.executable, pilot.TOOLS / 'cut.py', destination, '--sprite-review'])
    require(code == 0, f'Canonical cutter exit {code}')
    report = trial.read(destination / 'report.json')
    checks = report['checks']
    frame = checks['frames'][job.role]
    require(checks['ok'] and checks['frames_pass'] == len(pilot.SPRITES)
            and frame['pass'] and all(frame['edges_px'][edge] == 0 for edge in ('left', 'right', 'top')),
            'Replacement failed full native layout and clear edge checks')
    validate_images(destination / 'u')
    assets = trial.hashes(destination, pilot.EXPORTS)
    retained = {name: job.row['original_sha256'][name] for name in pilot.EXPORTS if name != job.export}
    require(all(assets[name] == digest for name, digest in retained.items()),
            'Canonical cut changed an unrelated pose or portrait')
    require(assets[job.export] != job.row['original_sha256'][job.export], 'The failed pose did not change')
    require(not duplicates(sample(job.look, destination / 'u')['pairs']), 'Canonical pose motion check held')
    proof = {'role': job.role, 'original_sha256': job.row['original_sha256'], 'edit_input_sha256': inputs,
             'native_edit_sha256': trial.digest(replacement), 'derived_sheet_sha256': trial.digest(destination / 'sheet.png'),
             'contact': job.row['native_contact'], 'face_review': 'pending', 'placement': placement,
             'key': key, 'retained_sha256': retained, 'delivery_sha256': assets}
    report['targeted_pose_repair'] = proof
    replace_json(destination / 'sprite-cut-report.json', report)
    replace_json(destination / 'sprite-prepared.json', {
        'policy': pilot.POLICY, 'sources': trial.hashes(destination, pilot.SOURCES), 'sha256': assets,
        'cut_sha256': trial.digest(destination / 'sprite-cut-report.json')})
    return proof


def offline_test(job, inputs):
    with TemporaryDirectory(dir=job.scope, prefix='fixture-') as tmp:
        root = Path(tmp)
        target, _ = pilot.native_patch(job.draw / 'template.png')
        sprite = Image.fromarray(target).crop(pilot.alpha_box(target, threshold=0))
        sprite = sprite.resize((round(sprite.width * .86), sprite.height), Image.LANCZOS)
        edge = max(sprite.size) + 100
        fixture = Image.new('RGB', (edge, edge), '#FF00FF')
        fixture.paste(sprite, ((edge - sprite.width) // 2, (edge - sprite.height) // 2), sprite.getchannel('A'))
        native = root / 'transport-fixture.png'
        fixture.save(native)
        stage = root / 'assembled'
        try:
            proof = cut_delivery(job, stage, native, inputs)
        finally:
            if (stage / 'cut.log').is_file():
                shutil.copyfile(stage / 'cut.log', job.scope / 'offline-cut.log')
            if (stage / 'report.json').is_file():
                shutil.copyfile(stage / 'report.json', job.scope / 'offline-cut-report.json')
    trial.once(job.scope / 'offline-test.json', {'native_frames_passing': 14,
               'retained_exact_count': len(proof['retained_sha256']),
               'only_changed_pose': job.role, 'provider_calls': 0})


def exact_review_evidence(job, proof, inputs):
    unchanged(job.row)
    require(trial.hashes(job.draw, pilot.EDIT_INPUTS) == inputs, 'Edit inputs changed')
    evidence = trial.read(job.stage / 'sprite-prepared.json')
    require(proof == trial.read(job.stage / 'sprite-cut-report.json')['targeted_pose_repair']
            and proof['native_edit_sha256'] == trial.digest(job.draw / 'sheet.png')
            and proof['derived_sheet_sha256'] == trial.digest(job.stage / 'sheet.png')
            and proof['delivery_sha256'] == trial.hashes(job.stage, pilot.EXPORTS)
            and evidence['sources'] == trial.hashes(job.stage, pilot.SOURCES)
            and evidence['sha256'] == proof['delivery_sha256']
            and evidence['cut_sha256'] == trial.digest(job.stage / 'sprite-cut-report.json')
            and evidence['images'] == trial.hashes(job.stage, evidence['images'])
            and evidence['prompt_sha256'] == trial.digest(job.stage / 'sprite-review-prompt.txt'),
            'Exact delivery or combined review evidence changed')
    return evidence


class StopQueue(RuntimeError):
    """A service-wide guard stopped future provider requests."""


def guard(frozen):
    if STOPPING or (RUN / 'pause').exists():
        raise StopQueue('Stop requested')
    if trial.producer.free_space() < trial.producer.RESERVE + trial.producer.PAIR_BUDGET:
        raise StopQueue('Working disk reserve reached')
    if frozen['code'] != current_code():
        raise StopQueue('Pinned art tooling changed')


def provider_outcome(job, directory, code, log, draw=False):
    output = (directory / log).read_text()
    if draw:
        for name in ('sheet-worker.txt', 'sheet-worker.log'):
            path = directory / name
            if path.is_file():
                output += '\n' + path.read_text()
    if code == 75 or PROVIDER_LIMIT.search(output):
        raise StopQueue(f'{job.look}: provider usage limit')
    if code not in (0, os.EX_DATAERR):
        raise StopQueue(f'{job.look}: provider worker exited {code}; recover the exact attempt')
    return output


def result(job, stage, **details):
    trial.once(job.scope / 'result.json', {'look': job.look, 'pose': job.role, 'stage': stage,
               'at': trial.timestamp(), **details})
    print(job.look, job.role, stage, json.dumps(details), flush=True)


def repair(job, frozen):
    guard(frozen)
    canonical = trial.producer.CANONICAL / job.look
    unknown_media = canonical.with_suffix('.spec.json').exists() or any(canonical.parent.glob(f'{canonical.name}-*.webp'))
    if job.look in trial.read(REGISTRY) or unknown_media:
        job.scope.mkdir(parents=True)
        result(job, 'existing-delivery', detail='Existing registry entry or media')
        return None
    unchanged(job.row)
    try:
        inputs = prepare_job(job)
        offline_test(job, inputs)
    except (OSError, ValueError) as error:
        result(job, 'offline-hold', detail=str(error))
        return None
    guard(frozen)
    unchanged(job.row)
    require(trial.hashes(job.draw, pilot.EDIT_INPUTS) == inputs, 'Edit inputs changed before drawing')
    trial.once(job.scope / 'draw-claimed.json', {'model': 'gpt-6.2-sol', 'at': trial.timestamp(),
               'background': 'opaque', 'inputs_sha256': inputs, 'offline_sha256': trial.digest(job.scope / 'offline-test.json')})
    print(job.look, job.role, 'draw claimed', flush=True)
    code = pilot.run_logged(job.draw, 'worker.log', ['bash', pilot.OPERATOR, job.draw, 'sheet'])
    native = job.draw / 'sheet.png'
    trial.once(job.scope / 'draw-result.json', {'returncode': code,
               'native_sha256': trial.digest(native) if native.is_file() else None})
    provider_outcome(job, job.draw, code, 'worker.log', draw=True)
    if code:
        result(job, 'draw-hold', returncode=code)
        return None
    guard(frozen)
    try:
        proof = cut_delivery(job, job.stage, native, inputs)
        code = pilot.run_logged(job.stage, 'review-preflight.log', [
            sys.executable, pilot.TOOLS / 'sprite_review.py', job.stage, '--prepare-only'])
        require(code == 0, 'Combined-read preflight held')
        evidence = exact_review_evidence(job, proof, inputs)
    except (OSError, ValueError) as error:
        result(job, 'assembly-hold', detail=str(error))
        return None
    trial.once(job.scope / 'assembly.json', proof)
    guard(frozen)
    trial.once(job.scope / 'review-claimed.json', {'model': 'gpt-6-luna', 'effort': 'medium',
               'at': trial.timestamp(), 'exact_evidence': evidence})
    print(job.look, job.role, 'review claimed', flush=True)
    code = pilot.run_logged(job.stage, 'review.log', [sys.executable, pilot.TOOLS / 'sprite_review.py', job.stage])
    receipt = job.stage / 'sprite-read.json'
    receipt_hash = trial.digest(receipt) if receipt.is_file() else None
    trial.once(job.scope / 'review-result.json', {'returncode': code, 'receipt_sha256': receipt_hash})
    output = provider_outcome(job, job.stage, code, 'review.log')
    require(exact_review_evidence(job, proof, inputs) == evidence, 'Reviewed evidence changed from preflight')
    if code:
        result(job, 'review-hold', returncode=code, receipt_sha256=receipt_hash,
               detail=output.strip().splitlines()[-1:] or ['No diagnostic'])
        return None
    entry, _ = verified_delivery(job.look, job.stage)
    alias = PUBLICATION / job.look
    alias.parent.mkdir(parents=True, exist_ok=True)
    alias.symlink_to(job.stage.resolve(strict=True), target_is_directory=True)
    result(job, 'verified', receipt_sha256=receipt_hash)
    return entry


def publish_exact(approved):
    checked = {}
    for key, entry in approved.items():
        exact, _ = verified_delivery(key, PUBLICATION / key)
        require(exact == entry, f'{key}: staged delivery changed after verification')
        checked[key] = exact
    old = trial.RUN
    try:
        trial.RUN = PUBLICATION
        return publish.publish(checked)
    finally:
        trial.RUN = old


def status():
    frozen = trial.read(RUN / 'plan.json')
    jobs = [Job(row) for row in frozen['looks']]
    stages = {job.look: trial.read(job.scope / 'result.json', {}).get('stage', 'pending') for job in jobs}
    published = trial.read(PUBLICATION / 'publication.json', {})
    return {'planned': len(jobs), 'offline_pass': sum((job.scope / 'offline-test.json').is_file() for job in jobs),
            'draw_claims': sum((job.scope / 'draw-claimed.json').is_file() for job in jobs),
            'review_claims': sum((job.scope / 'review-claimed.json').is_file() for job in jobs),
            'stages': dict(Counter(stages.values())), 'looks': stages, 'published': published,
            'pause': trial.read(RUN / 'pause', {})}


def request_stop(*_):
    global STOPPING
    STOPPING = True


def run(expected):
    path = RUN / 'plan.json'
    frozen = trial.read(path)
    require(trial.digest(path) == expected, 'Requested queue differs from the frozen plan')
    guard(frozen)
    trial.once(RUN / 'started.json', {'at': trial.timestamp(), 'plan_sha256': expected,
               'invocation': os.environ['INVOCATION_ID']})
    signal.signal(signal.SIGINT, request_stop)
    signal.signal(signal.SIGTERM, request_stop)
    approved = {}
    failure = None
    try:
        for row in frozen['looks']:
            job = Job(row)
            entry = repair(job, frozen)
            if entry is not None:
                approved[job.look] = entry
                try:
                    checkpoint = publish_exact(approved)
                    print('checkpoint', json.dumps(checkpoint), flush=True)
                except publish.checkpoint.MediaPublicationPending as pending:
                    print('media checkpoint pending', str(pending), flush=True)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
        failure = str(error)
        trial.once(RUN / 'pause', {'reason': failure, 'at': trial.timestamp()})
    finally:
        pending = approved.keys() - set(trial.read(PUBLICATION / 'publication.json', {}).get('verified', []))
        if pending:
            try:
                publish_exact(approved)
            except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
                failure = failure or str(error)
        trial.once(RUN / 'finished.json', {'at': trial.timestamp(), 'error': failure, **status()})
    return 75 if failure else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'run', 'status'))
    parser.add_argument('plan_sha256', nargs='?')
    args = parser.parse_args()
    if args.command == 'prepare':
        if RUN.exists():
            parser.error('Queue is already prepared')
        prepare_queue()
        return 0
    if args.command == 'status':
        print(json.dumps(status(), indent=2))
        return 0
    if not args.plan_sha256:
        parser.error('The frozen plan hash is required')
    with (RUN / 'queue.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return run(args.plan_sha256)


if __name__ == '__main__':
    raise SystemExit(main())
