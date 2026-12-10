#!/usr/bin/env python3
"""Run one source-preserving repair of the E-0488 arbalest Wind-up contact."""

import argparse
import fcntl
import importlib.util
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
PILOT = HERE / 'targeted-pose.py'
loader = importlib.util.spec_from_file_location('targeted_pose', PILOT)
pilot = importlib.util.module_from_spec(loader)
loader.loader.exec_module(pilot)

from cut import clean_inner_fringe, clean_outer_guides, sheet_image
from install import replace_json, validate_images, verified_delivery
from motion import duplicates, sample

trial = pilot.trial
require = pilot.require
LOOK = 'southerner-man/crossbow-3'
ROLE = 'windup'
EDIT = f'u-{ROLE}.webp'
BASE = trial.RUN / LOOK
RUN = (HERE / 'raw/targeted-contacts-v1').resolve()
SCOPE = RUN / LOOK
DRAW = SCOPE / 'edit'
STAGE = SCOPE / 'assembled'
SCRIPT = Path(__file__).resolve()
CANDIDATES = HERE / 'targeted-contact-candidates.json'
AUDIT = HERE / 'raw/recovery-audit.json'
ORIGINALS = (*pilot.SOURCES, *pilot.EXPORTS, 'report.json', 'result.json', 'sprite-review.log',
             'splash-request.json', 'splash-outcome.json', 'sheet-request.json', 'sheet-outcome.json')


def baseline():
    inventory = trial.read(CANDIDATES)
    require(inventory['audit_sha256'] == trial.digest(AUDIT), 'Candidate audit changed')
    row, = (entry for entry in inventory['looks'] if entry['look'] == LOOK)
    contact = row['native_contact']
    require(row['failed_pose'] == ROLE and contact.keys() == {'right'}
            and contact['right']['opaque_pixels'] > 0 and LOOK not in inventory['export_alpha_preflight']['holds'],
            'Expected one audited Wind-up contact and valid retained export alpha')
    source = trial.hashes(BASE, ORIGINALS)
    require(all(source[name] == digest for name, digest in row['source_sha256'].items()),
            'Source differs from the read-only audit')
    cohort = trial.RUN / 'plan.json'
    require(trial.digest(cohort) == trial.read(trial.RUN / 'started.json')['plan_sha256'],
            'E-0488 executed plan changed')
    planned, = (item for item in trial.read(cohort)['looks'] if item['look'] == LOOK)
    require({name: source[name] for name in trial.PREPARED} == planned['prepared_sha256'],
            'E-0488 prepared input changed')
    for role in trial.ROLES:
        name = f'{role}.png'
        receipt = trial.read(BASE / f'{role}-outcome.json')
        require(receipt['returncode'] == 0 and receipt['sha256'][name] == source[name],
                f'E-0488 native {role} changed')
    checks = trial.read(BASE / 'report.json')['checks']
    require(checks['flags'] == [f'Some frames touch their edge: {ROLE}']
            and checks['frames_pass'] == 13 and not checks['frames'][ROLE]['pass']
            and checks['frames'][ROLE]['edges_px']['right'] > 0
            and trial.read(BASE / 'result.json')['stage'] == 'sprite-review'
            and not any((BASE / name).exists() for name in ('sprite-read.json', 'review.json')),
            'Expected one failed native frame before the first combined read')
    validate_images(BASE / 'u')
    return source, checks['frames'][ROLE]['cell']


def drawing_prompt():
    style = pilot.prompt().splitlines()[-3:]
    return '\n'.join((
        'Edit image 1 into one full-body Wind-up game sprite in its single cell. Use image 2 for character identity and the arbalest design.',
        'Keep the adult fighter’s build, face, hair, belt, coat and boots as in the references. He braces on both feet, facing right.',
        'He holds the loaded steel arbalest low across his body in both hands, its nose angled steeply down toward his front shin.',
        'Show the complete weapon from stock to bow tips. Keep the whole sprite and its gear inside the clear margins at reference scale.',
        *style, ''))


def prepare():
    source, box = baseline()
    require(LOOK not in trial.read(HERE / 'raw/combat-v1/plan.json')['selected'], 'Fresh queue overlap')
    require(LOOK not in trial.read(pilot.REPO / 'v6/tools/merc-looks/installed.json'), 'Look is installed')
    SCOPE.mkdir(parents=True, exist_ok=False)
    DRAW.mkdir()
    for name in ('splash.png', 'spec.json', 'splash-prompt.txt'):
        shutil.copyfile(BASE / name, DRAW / name)
    keyed, _ = sheet_image(BASE / 'sheet.png')
    cleaned, _ = clean_outer_guides(keyed)
    cleaned, _ = clean_inner_fringe(cleaned)
    cell = Image.fromarray(pilot.figure_cell(cleaned, box))
    # The edit target shows the affected cell with padding and one open magenta surround.
    # Natively excluded pixels beyond the original divider are recreated by the edit.
    edge = max(cell.size) + 128
    template = Image.new('RGB', (edge, edge), '#FF00FF')
    template.paste(cell, ((edge - cell.width) // 2, (edge - cell.height) // 2), cell.getchannel('A'))
    template.save(DRAW / 'template.png')
    prompt = drawing_prompt()
    (DRAW / 'sheet-prompt.txt').write_text(prompt)
    trial.once(SCOPE / 'plan.json', {
        'look': LOOK, 'pose': ROLE, 'pose_box': box,
        'original_sha256': source, 'runtime_sha256': pilot.runtime_hashes(),
        'code_sha256': trial.hashes(HERE, [SCRIPT.name, PILOT.name, CANDIDATES.name]),
        'inputs_sha256': trial.hashes(DRAW, pilot.EDIT_INPUTS), 'prompt_words': len(prompt.split()),
        'maximum_image_calls': 1, 'maximum_sprite_reads': 1})
    print(prompt, end='')
    print(f'{len(prompt.split())} words')


def plan():
    saved = trial.read(SCOPE / 'plan.json')
    source, box = baseline()
    require(saved['look'] == LOOK and saved['pose'] == ROLE and saved['pose_box'] == box
            and saved['original_sha256'] == source and saved['runtime_sha256'] == pilot.runtime_hashes()
            and saved['code_sha256'] == trial.hashes(HERE, saved['code_sha256'])
            and saved['inputs_sha256'] == trial.hashes(DRAW, pilot.EDIT_INPUTS),
            'Targeted contact plan or its sources changed')
    return saved


def draw():
    frozen = plan()
    for name in ('prompt-reader.txt', 'offline-test.json'):
        require((SCOPE / name).stat().st_size > 0, f'Need completed {name} before the edit')
    require(trial.producer.free_space() >= trial.producer.RESERVE + trial.producer.PAIR_BUDGET,
            'Working disk reserve reached')
    trial.once(SCOPE / 'draw-claimed.json', {
        'at': trial.timestamp(), 'model': 'gpt-6.2-sol', 'background': 'opaque',
        'plan_sha256': trial.digest(SCOPE / 'plan.json'), 'inputs_sha256': frozen['inputs_sha256'],
        'cold_read_sha256': trial.digest(SCOPE / 'prompt-reader.txt'),
        'offline_test_sha256': trial.digest(SCOPE / 'offline-test.json')})
    code = pilot.run_logged(DRAW, 'worker.log', ['bash', pilot.OPERATOR, DRAW, 'sheet'])
    plan()
    native = DRAW / 'sheet.png'
    trial.once(SCOPE / 'draw-result.json', {'returncode': code, 'native_sha256': trial.digest(native)
               if native.is_file() else None, 'worker_files': trial.hashes(DRAW, [
                   path.name for path in DRAW.glob('sheet*') if path.is_file()])})
    return code


def assemble(stage, replacement, frozen):
    original_keyed, _ = sheet_image(BASE / 'sheet.png')
    with Image.open(BASE / 'sheet.png') as native:
        original = np.asarray(native.convert('RGB'))
    patch, key = pilot.native_patch(replacement)
    combined, placement = pilot.composite(original, original_keyed, patch, frozen['pose_box'])
    stage.mkdir()
    for name in pilot.SOURCES:
        if name != 'sheet.png':
            shutil.copyfile(BASE / name, stage / name)
    Image.fromarray(combined).save(stage / 'sheet.png')
    code = pilot.run_logged(stage, 'cut.log', [sys.executable, pilot.TOOLS / 'cut.py', stage, '--sprite-review'])
    require(code == 0, f'Canonical cutter held the composite ({code}). See {stage / "cut.log"}')
    report = trial.read(stage / 'report.json')
    checks = report['checks']
    require(checks['ok'] and checks['frames_pass'] == len(pilot.SPRITES)
            and checks['frames'][ROLE]['pass'] and checks['frames'][ROLE]['edges_px']['right'] == 0,
            'The replacement must clear the original contact and pass all 14 native frames')
    validate_images(stage / 'u')
    assets = trial.hashes(stage, pilot.EXPORTS)
    retained = {name: frozen['original_sha256'][name] for name in pilot.EXPORTS if name != EDIT}
    require(all(assets[name] == digest for name, digest in retained.items()),
            'Canonical cut changed an unrelated sprite or portrait')
    require(assets[EDIT] != frozen['original_sha256'][EDIT], 'Repair did not change Wind-up')
    motion = sample(LOOK, stage / 'u')['pairs']
    require(not duplicates(motion), 'Canonical pose motion checks failed')
    proof = {'role': ROLE, 'source_experiment': 'E-0488', 'original_sha256': frozen['original_sha256'],
             'edit_input_sha256': frozen['inputs_sha256'], 'native_edit_sha256': trial.digest(replacement),
             'derived_sheet_sha256': trial.digest(stage / 'sheet.png'), 'pose_box': frozen['pose_box'],
             'key': key, 'placement': placement, 'right_contact_pixels': checks['frames'][ROLE]['edges_px']['right'],
             'retained_sha256': retained, 'delivery_sha256': assets}
    report['targeted_pose_repair'] = proof
    replace_json(stage / 'sprite-cut-report.json', report)
    replace_json(stage / 'sprite-prepared.json', {
        'policy': pilot.POLICY, 'sources': trial.hashes(stage, pilot.SOURCES), 'sha256': assets,
        'cut_sha256': trial.digest(stage / 'sprite-cut-report.json')})
    return proof


def test():
    frozen = plan()
    with TemporaryDirectory(dir=SCOPE, prefix='offline-test-') as tmp:
        root = Path(tmp)
        # This transport fixture uses the actual native crop with synthetic horizontal
        # compression. It exercises cutter/margin/byte invariants, not visual quality.
        sprite, _ = pilot.native_patch(DRAW / 'template.png')
        foreground = Image.fromarray(sprite).crop(pilot.alpha_box(sprite, threshold=0))
        foreground = foreground.resize((round(foreground.width * .86), foreground.height), Image.LANCZOS)
        fixture = Image.new('RGB', (512, 512), '#FF00FF')
        fixture.paste(foreground, ((512 - foreground.width) // 2, (512 - foreground.height) // 2),
                      foreground.getchannel('A'))
        native = root / 'fixture.png'
        fixture.save(native)
        try:
            proof = assemble(root / 'assembled', native, frozen)
        except ValueError:
            log = root / 'assembled/cut.log'
            if log.is_file():
                print(log.read_text(), file=sys.stderr)
            raise
        trial.once(SCOPE / 'offline-test.json', {
            'native_frames_passing': 14, 'right_contact_pixels': proof['right_contact_pixels'],
            'retained_exact_count': len(proof['retained_sha256']),
            'only_pose_changed': ROLE, 'provider_calls': 0})
    print((SCOPE / 'offline-test.json').read_text(), end='')


def build():
    frozen = plan()
    native = DRAW / 'sheet.png'
    draw_result = trial.read(SCOPE / 'draw-result.json')
    require(draw_result['returncode'] == 0 and draw_result['native_sha256'] == trial.digest(native),
            'Need an exact successful native edit')
    proof = assemble(STAGE, native, frozen)
    code = pilot.run_logged(STAGE, 'review-preflight.log', [sys.executable, pilot.TOOLS / 'sprite_review.py',
                            STAGE, '--prepare-only'])
    require(code == 0, 'Combined-read preflight held the exact delivery')
    trial.once(SCOPE / 'assembly.json', proof)
    print(json.dumps({'pose': ROLE, 'right_contact_pixels': proof['right_contact_pixels'],
                      'native_edit_sha256': proof['native_edit_sha256'],
                      'delivered_sha256': proof['delivery_sha256'][EDIT]}, indent=2))


def check_stage():
    frozen = plan()
    proof = trial.read(SCOPE / 'assembly.json')
    evidence = trial.read(STAGE / 'sprite-prepared.json')
    require(proof == trial.read(STAGE / 'sprite-cut-report.json')['targeted_pose_repair']
            and proof['original_sha256'] == frozen['original_sha256']
            and proof['edit_input_sha256'] == frozen['inputs_sha256']
            and proof['native_edit_sha256'] == trial.digest(DRAW / 'sheet.png')
            and proof['derived_sheet_sha256'] == trial.digest(STAGE / 'sheet.png')
            and proof['delivery_sha256'] == trial.hashes(STAGE, pilot.EXPORTS)
            and proof['retained_sha256'] == {name: frozen['original_sha256'][name]
                                             for name in pilot.EXPORTS if name != EDIT}
            and all(proof['delivery_sha256'][name] == digest for name, digest in proof['retained_sha256'].items())
            and evidence['sources'] == trial.hashes(STAGE, pilot.SOURCES)
            and evidence['sha256'] == proof['delivery_sha256']
            and evidence['cut_sha256'] == trial.digest(STAGE / 'sprite-cut-report.json')
            and evidence['images'] == trial.hashes(STAGE, evidence['images'])
            and evidence['prompt_sha256'] == trial.digest(STAGE / 'sprite-review-prompt.txt'),
            'Assembled art or exact review evidence changed')
    return evidence


def review():
    evidence = check_stage()
    trial.once(SCOPE / 'review-claimed.json', {'at': trial.timestamp(), 'model': 'gpt-6-luna',
               'effort': 'medium', 'preflight': evidence})
    code = pilot.run_logged(STAGE, 'review.log', [sys.executable, pilot.TOOLS / 'sprite_review.py', STAGE])
    require(check_stage() == evidence, 'Exact review evidence changed from preflight')
    receipt = STAGE / 'sprite-read.json'
    result = {'look': LOOK, 'returncode': code, 'stage': 'sprite-review',
              'receipt_sha256': trial.digest(receipt) if receipt.is_file() else None}
    if code == 0:
        entry, _ = verified_delivery(LOOK, STAGE)
        result.update(stage='verified', verified_delivery=entry)
    trial.once(STAGE / 'result.json', result)
    print(json.dumps(result, indent=2))
    return code


def verify():
    check_stage()
    entry, _ = verified_delivery(LOOK, STAGE)
    print(json.dumps(entry, indent=2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'test', 'draw', 'build', 'review', 'verify'))
    args = parser.parse_args()
    RUN.mkdir(parents=True, exist_ok=True)
    with (RUN / 'targeted.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return globals()[args.command]() or 0


if __name__ == '__main__':
    raise SystemExit(main())
