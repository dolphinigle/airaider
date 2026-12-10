#!/usr/bin/env python3
"""Repair one E-0488 Rest B with an opaque subscription edit and one standard combined read."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TRIAL = next((REPO / 'experiments').glob('E-0488-*'))
RUN = (HERE / 'raw/targeted-v1').resolve()
RUNTIME = HERE / 'raw/combat-v1/runtime'
TOOLS = RUNTIME / 'v6/tools/merc-looks'
sys.path[:0] = [str(TOOLS), str(TRIAL)]

import trial
from cut import clean_inner_fringe, clean_outer_guides, cut, sheet_image
from install import PORTRAITS, SPRITES, replace_json, validate_images, verified_delivery
from motion import duplicates, sample
from sprite_review import FIELDS, POLICY, SOURCES

LOOK = 'easterner-woman/unorthodox-ranged-3'
POSE = 'rest-b'
ORIGINAL = trial.RUN / LOOK
SCOPE = RUN / LOOK
DRAW = SCOPE / 'edit'
STAGE = SCOPE / 'assembled'
EDIT_EXPORT = f'u-{POSE}.webp'
EXPORTS = tuple(f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS))
UNCHANGED = tuple(name for name in EXPORTS if name != EDIT_EXPORT)
BOUND = (*SOURCES, *EXPORTS, 'u.fx.json', 'result.json', 'review.json', 'report.json',
         'sprite-cut-report.json', 'sprite-read.json', 'sprite-prepared.json',
         'splash-outcome.json', 'sheet-outcome.json', 'splash-request.json', 'sheet-request.json')
OPERATOR = RUNTIME / trial.OPERATOR.relative_to(REPO)
BRANCH = RUNTIME / 'v5/src/unitart/prompts.ts'
SCRIPT = Path(__file__).resolve()
EDIT_INPUTS = ('template.png', 'splash.png', 'spec.json', 'splash-prompt.txt', 'sheet-prompt.txt')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def runtime_hashes():
    manifest = trial.read(RUNTIME.parent / 'plan.json')['snapshot_sha256']
    names = [str(path.relative_to(RUNTIME)) for path in (
        OPERATOR, BRANCH, RUNTIME / 'v5/server/unitart/cut.py',
        RUNTIME / 'v5/server/unitart/magenta_key.py',
        RUNTIME / 'tools/art_vision.py', RUNTIME / 'tools/fx-read.py', *sorted(TOOLS.glob('*.py')))]
    current = trial.hashes(RUNTIME, names)
    require(current == {name: manifest[name] for name in names}, 'Frozen art tooling changed')
    return current


def baseline():
    source = trial.hashes(ORIGINAL, BOUND)
    plan = trial.RUN / 'plan.json'
    require(trial.digest(plan) == trial.read(trial.RUN / 'started.json')['plan_sha256'],
            'E-0488 executed plan changed')
    row, = (row for row in trial.read(plan)['looks'] if row['look'] == LOOK)
    require({name: source[name] for name in trial.PREPARED} == row['prepared_sha256'],
            'E-0488 prepared input changed')
    for role in trial.ROLES:
        name = f'{role}.png'
        receipt = trial.read(ORIGINAL / f'{role}-outcome.json')
        require(receipt['returncode'] == 0 and receipt['sha256'][name] == source[name],
                f'E-0488 native {role} changed')
    review = trial.read(ORIGINAL / 'review.json')
    read = trial.read(ORIGINAL / 'sprite-read.json')
    cut_report = trial.read(ORIGINAL / 'sprite-cut-report.json')
    result = trial.read(ORIGINAL / 'result.json')
    require(result['stage'] == 'sprite-review' and not review['ok'] and review['rest'] is False
            and all(review.get(field) is True for field in FIELDS if field != 'rest')
            and review['policy'] == read['policy'] == POLICY and read['call']['model'] == 'gpt-6-luna'
            and review['read_sha256'] == source['sprite-read.json']
            and review['cut_sha256'] == source['sprite-cut-report.json']
            and review['report_sha256'] == source['report.json']
            and review['fx_sha256'] == source['u.fx.json']
            and review['sources'] == read['sources'] == {name: source[name] for name in SOURCES}
            and review['sha256'] == read['sha256'] == {name: source[name] for name in EXPORTS}
            and read['images'] == trial.hashes(ORIGINAL, read['images'])
            and read['prompt_sha256'] == trial.digest(ORIGINAL / 'sprite-review-prompt.txt')
            and cut_report['checks']['ok'] and cut_report['checks']['frames_pass'] == len(SPRITES),
            'Expected a complete E-0488 read holding just the Rest pair')
    return source


def prompt():
    def wording(name):
        return BRANCH.read_text().split(f"const {name} = '", 1)[1].split("';", 1)[0].replace("\\'", "'")

    return '\n'.join((
        'Edit image 1 into one full-body seated game sprite in its single cell. Use image 2 for character identity.',
        "Match image 1's scale, seat height, facing and build. Retain her intact outfit, hip pouch and back-strapped reed blowpipe.",
        'She stays seated cross-legged. Lift her chin clear of her hand and straighten her back a little. '
        'Rest both hands low in her lap, elbows lowered, with calm half-lidded eyes.',
        'Keep the whole figure and carried gear inside the clear margins.',
        wording('INK_SHEET'), wording('NO_FX'), wording('MAGENTA'), ''))


def prepare():
    source = baseline()
    runtime = runtime_hashes()
    require(LOOK not in trial.read(HERE / 'raw/combat-v1/plan.json')['selected'], 'Fresh queue overlap')
    require(LOOK not in trial.read(REPO / 'v6/tools/merc-looks/installed.json'), 'Look is already installed')
    SCOPE.mkdir(parents=True, exist_ok=False)
    DRAW.mkdir()
    for name in ('splash.png', 'spec.json', 'splash-prompt.txt'):
        shutil.copyfile(ORIGINAL / name, DRAW / name)
    box = trial.read(ORIGINAL / 'sprite-cut-report.json')['checks']['frames'][POSE]['cell']
    keyed, _ = sheet_image(ORIGINAL / 'sheet.png')
    cleaned, _ = clean_outer_guides(keyed)
    cleaned, _ = clean_inner_fringe(cleaned)
    cell = Image.fromarray(figure_cell(cleaned, box))
    # Keep the native figure at its original pixel size, and show the clear border
    # and actual seat line through the art itself. The one-cell edit needs no separator.
    edge = max(cell.size) + 128
    template = Image.new('RGB', (edge, edge), '#FF00FF')
    template.paste(cell, ((edge - cell.width) // 2, (edge - cell.height) // 2), cell.getchannel('A'))
    template.save(DRAW / 'template.png')
    (DRAW / 'sheet-prompt.txt').write_text(prompt())
    trial.once(SCOPE / 'plan.json', {
        'look': LOOK, 'pose': POSE, 'source_experiment': 'E-0488', 'source': str(ORIGINAL),
        'source_sha256': source, 'runtime_sha256': runtime, 'operator_sha256': trial.digest(SCRIPT),
        'inputs_sha256': trial.hashes(DRAW, EDIT_INPUTS), 'pose_box': box,
        'prompt_words': len(prompt().split()), 'maximum_image_calls': 1, 'maximum_sprite_reads': 1})
    print(prompt(), end='')
    print(f'{len(prompt().split())} words')


def check_plan():
    plan = trial.read(SCOPE / 'plan.json')
    require(plan['look'] == LOOK and plan['pose'] == POSE and plan['source'] == str(ORIGINAL)
            and plan['source_sha256'] == baseline() and plan['runtime_sha256'] == runtime_hashes()
            and plan['operator_sha256'] == trial.digest(SCRIPT)
            and plan['inputs_sha256'] == trial.hashes(DRAW, EDIT_INPUTS),
            'Targeted pose plan or evidence changed')
    return plan


def run_logged(directory, log, command):
    with (directory / log).open('xb') as stream:
        return subprocess.run(command, cwd=directory, env=trial.ENV, stdin=subprocess.DEVNULL,
                              stdout=stream, stderr=subprocess.STDOUT).returncode


def draw():
    plan = check_plan()
    require((SCOPE / 'prompt-reader.txt').is_file(), 'Save the cold reading of the rendered prompt')
    require(trial.producer.free_space() >= trial.producer.RESERVE + trial.producer.PAIR_BUDGET,
            'Working disk reserve reached')
    trial.once(SCOPE / 'draw-claimed.json', {
        'at': trial.timestamp(), 'model': 'gpt-6.2-sol', 'background': 'opaque',
        'inputs_sha256': plan['inputs_sha256'], 'plan_sha256': trial.digest(SCOPE / 'plan.json'),
        'cold_read_sha256': trial.digest(SCOPE / 'prompt-reader.txt')})
    code = run_logged(DRAW, 'worker.log', ['bash', OPERATOR, DRAW, 'sheet'])
    check_plan()
    native = DRAW / 'sheet.png'
    trial.once(SCOPE / 'draw-result.json', {'returncode': code, 'native_sha256': trial.digest(native)
               if native.is_file() else None, 'worker_files': trial.hashes(DRAW, [
                   path.name for path in DRAW.glob('sheet*') if path.is_file()])})
    return code


def alpha_box(rgba, threshold=40):
    return Image.fromarray(rgba[..., 3]).point(lambda alpha: 255 if alpha > threshold else 0).getbbox()


def figure_cell(sheet, box):
    left, top, right, bottom = box
    region = np.s_[top:bottom, left:right]
    cell = sheet[region].copy()
    _, guides, opaque = cut.masks(sheet)
    figure = cut.figure(guides[region], opaque[region])
    cell[..., 3] = np.where(figure, cell[..., 3], 0)
    return cell


def native_patch(path):
    with Image.open(path) as native:
        require(native.format == 'PNG', 'Edit must return a native PNG')
        rgba = np.asarray(native.convert('RGBA'))
    magenta = ((rgba[..., :3].astype(np.int32) - [255, 0, 255]) ** 2).sum(-1) <= 60 ** 2
    require(np.all(rgba[..., 3] == 255) and magenta.mean() >= .1
            and magenta[[0, -1], :].all() and magenta[:, [0, -1]].all(),
            'Replacement is not opaque PNG art on a clear magenta canvas')
    patch, info = sheet_image(path)
    require('magenta_key' in info, 'The game keyer did not process the native replacement')
    bounds = alpha_box(patch, threshold=0)
    require(bounds is not None and min(bounds[0], bounds[1], patch.shape[1] - bounds[2],
                                       patch.shape[0] - bounds[3]) >= 5,
            'Replacement silhouette reaches the native edge')
    return patch, info


def composite(original, original_keyed, patch, box):
    left, top, right, bottom = box
    before = alpha_box(figure_cell(original_keyed, box))
    raw = alpha_box(patch)
    require(before is not None and raw is not None, 'Missing original or replacement silhouette')
    # The pair stays cross-legged at the same framing, with its strapped pipe
    # upright. Fit the replacement to the original full silhouette height using
    # one uniform scale and keep the original bottom and horizontal center.
    scale = (before[3] - before[1]) / (raw[3] - raw[1])
    drawing = Image.fromarray(patch).crop(alpha_box(patch, threshold=0))
    scaled = drawing.resize(tuple(round(size * scale) for size in drawing.size), Image.LANCZOS)
    scaled_box = alpha_box(np.asarray(scaled))
    x = round((before[0] + before[2] - scaled_box[0] - scaled_box[2]) / 2)
    y = min(before[3], bottom - top - 1) - scaled_box[3]
    visible = alpha_box(np.asarray(scaled), threshold=0)
    require(x + visible[0] >= 3 and x + visible[2] <= right - left - 3
            and y + scaled_box[1] >= 3 and y + scaled_box[3] <= bottom - top,
            'Replacement would clip the frame or cross the original baseline')
    cell = Image.new('RGBA', (right - left, bottom - top))
    cell.paste(scaled, (x, y))
    backdrop = Image.new('RGB', cell.size, '#FF00FF')
    backdrop.paste(cell, mask=cell.getchannel('A'))
    result = original.copy()
    result[top:bottom, left:right] = np.asarray(backdrop)
    changed = np.any(result != original, axis=2)
    require(changed.any() and changed.sum() == changed[top:bottom, left:right].sum(),
            'Composite must change pixels in exactly the selected cell')
    return result, {'scale': scale, 'placement': [x, y], 'reference_bounds': before,
                    'patch_bounds': raw, 'result_bounds': alpha_box(np.asarray(cell)),
                    'changed_pixels': int(changed.sum())}


def assemble(stage, patch_path, plan, *, test=False):
    original_keyed, _ = sheet_image(ORIGINAL / 'sheet.png')
    with Image.open(ORIGINAL / 'sheet.png') as native:
        original = np.asarray(native.convert('RGB'))
    patch, key_proof = native_patch(patch_path)
    combined, placement = composite(original, original_keyed, patch, plan['pose_box'])
    stage.mkdir()
    for name in SOURCES:
        if name != 'sheet.png':
            shutil.copyfile(ORIGINAL / name, stage / name)
    # The original sheet and native patch stay at their original paths.
    # The derived opaque sheet deliberately follows the same canonical keying path.
    Image.fromarray(combined).save(stage / 'sheet.png')
    code = run_logged(stage, 'cut.log', [sys.executable, TOOLS / 'cut.py', stage, '--sprite-review'])
    require(code == 0, f'Canonical cutter held the composite ({code}). See {stage / "cut.log"}')
    report = trial.read(stage / 'report.json')
    require(report['checks']['ok'] and report['checks']['frames_pass'] == len(SPRITES),
            'All 14 frames must pass the native canvas checks')
    assets = trial.hashes(stage, EXPORTS)
    unchanged = {name: plan['source_sha256'][name] for name in UNCHANGED}
    require(all(assets[name] == expected for name, expected in unchanged.items()),
            'Canonical cut changed an unrelated pose or portrait')
    require(assets[EDIT_EXPORT] != plan['source_sha256'][EDIT_EXPORT], 'Repair did not change the failed pose')
    validate_images(stage / 'u')
    motion = sample(LOOK, stage / 'u')['pairs']
    require(not duplicates(motion), 'Canonical motion checks held the edited pair')
    old_motion = trial.read(ORIGINAL / 'review.json')['motion']
    if not test:
        require(motion['rest']['silhouette'] > old_motion['rest']['silhouette'],
                'Edited Rest pair did not improve the original silhouette change')
    proof = {
        'role': POSE, 'source_experiment': 'E-0488', 'original_sha256': plan['source_sha256'],
        'edit_input_sha256': plan['inputs_sha256'], 'native_edit_sha256': trial.digest(patch_path),
        'derived_sheet_sha256': trial.digest(stage / 'sheet.png'), 'pose_box': plan['pose_box'],
        'key': key_proof, 'placement': placement, 'original_motion': old_motion['rest'],
        'rest_motion': motion['rest'], 'unchanged_sha256': unchanged, 'delivery_sha256': assets}
    report['targeted_pose_repair'] = proof
    replace_json(stage / 'sprite-cut-report.json', report)
    replace_json(stage / 'sprite-prepared.json', {
        'policy': POLICY, 'sources': trial.hashes(stage, SOURCES), 'sha256': assets,
        'cut_sha256': trial.digest(stage / 'sprite-cut-report.json')})
    return proof


def build():
    plan = check_plan()
    native = DRAW / 'sheet.png'
    recorded = trial.read(SCOPE / 'draw-result.json')
    require(recorded['returncode'] == 0 and recorded['native_sha256'] == trial.digest(native),
            'Need an exact successful native edit')
    proof = assemble(STAGE, native, plan)
    code = run_logged(STAGE, 'review-preflight.log', [sys.executable, TOOLS / 'sprite_review.py',
                      STAGE, '--prepare-only'])
    require(code == 0, 'Combined-read preflight held the delivery')
    trial.once(SCOPE / 'assembly.json', proof)
    print(json.dumps({'rest_motion': proof['rest_motion'], 'native_edit_sha256': proof['native_edit_sha256'],
                      'delivered_sha256': proof['delivery_sha256'][EDIT_EXPORT]}, indent=2))


def check_stage():
    plan = check_plan()
    proof = trial.read(SCOPE / 'assembly.json')
    cut_report = trial.read(STAGE / 'sprite-cut-report.json')
    evidence = trial.read(STAGE / 'sprite-prepared.json')
    require(proof == cut_report['targeted_pose_repair'] and proof['original_sha256'] == plan['source_sha256']
            and proof['edit_input_sha256'] == plan['inputs_sha256']
            and proof['native_edit_sha256'] == trial.digest(DRAW / 'sheet.png')
            and proof['derived_sheet_sha256'] == trial.digest(STAGE / 'sheet.png')
            and proof['delivery_sha256'] == trial.hashes(STAGE, EXPORTS)
            and all(proof['delivery_sha256'][name] == plan['source_sha256'][name] for name in UNCHANGED)
            and evidence['sources'] == trial.hashes(STAGE, SOURCES)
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
    code = run_logged(STAGE, 'review.log', [sys.executable, TOOLS / 'sprite_review.py', STAGE])
    require(check_stage() == evidence, 'Exact reviewed evidence changed from preflight')
    receipt = STAGE / 'sprite-read.json'
    result = {'look': LOOK, 'returncode': code, 'stage': 'sprite-review',
              'receipt_sha256': trial.digest(receipt) if receipt.is_file() else None}
    if code == 0:
        accepted, _ = verified_delivery(LOOK, STAGE)
        result.update(stage='verified', verified_delivery=accepted)
    trial.once(STAGE / 'result.json', result)
    print(json.dumps(result, indent=2))
    return code


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('prepare', 'draw', 'build', 'review', 'verify'))
    args = parser.parse_args()
    RUN.mkdir(parents=True, exist_ok=True)
    with (RUN / 'targeted.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        if args.command == 'verify':
            check_stage()
            entry, _ = verified_delivery(LOOK, STAGE)
            print(json.dumps(entry, indent=2))
            return 0
        return globals()[args.command]() or 0


if __name__ == '__main__':
    raise SystemExit(main())
