"""Register one compact native repair patch against its exact baseline exports."""
import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

from cut import cut, source_image
from art_vision import read_luna
from delivery import POSE_DELIVERY_Q95, write_q95_pose
from install import HERE, digest, load, validate
from repair import base_evidence, grid_image, parsed, replace_effects, require


def patch_cells(image, boxes):
    height, width = image.shape[:2]
    used = np.zeros((height, width), dtype=bool)
    cells = {}
    for role, box in boxes.items():
        require(role in cut.NAMES and isinstance(box, list) and len(box) == 4 and
                all(type(point) is int for point in box), f'Invalid pose or source box: {role}')
        x0, y0, x1, y1 = box
        require(0 <= x0 < x1 <= width and 0 <= y0 < y1 <= height and not used[y0:y1, x0:x1].any(),
                f'Patch boxes overlap or leave the native sheet: {role}')
        used[y0:y1, x0:x1] = True
        cell = image[y0:y1, x0:x1]
        yy, xx = np.where(cell[..., 3] > 40)
        require(len(xx) and min(xx.min(), yy.min(), cell.shape[1]-1-xx.max(), cell.shape[0]-1-yy.max()) >= 5,
                f'Incomplete or clipped native patch cell: {role}')
        cells[role] = cell
    require(not np.any((image[..., 3] > 40) & ~used), 'Visible art lies outside the approved source cells')
    return cells


def calibration_board(base, cells, stage):
    board = Image.new('RGB', (840, 448 * len(cells)), '#666666')
    labels = ImageDraw.Draw(board)
    for i, (role, candidate) in enumerate(cells.items()):
        with Image.open(base / f'u-{role}.webp') as image:
            original = np.asarray(image.convert('RGBA'))
        for j, (name, arr) in enumerate([('original', original), ('repair', candidate)]):
            label = f'{role} {name}'
            file = stage / (label.replace(' ', '-') + '-ruler.jpg')
            grid_image(arr, file)
            with Image.open(file) as view:
                view.thumbnail((420, 420), Image.LANCZOS)
                board.paste(view, (j * 420, i * 448 + 22))
            labels.text((j * 420 + 5, i * 448 + 4), label, fill='white')
    file = stage / 'patch-calibration.jpg'
    board.save(file, quality=95)
    return file


def landmarks(point, image):
    keys = ('head_x', 'head_y', 'chin_y', 'ground_x', 'ground_y')
    require(isinstance(point, dict) and point.get('whole') is True and point.get('grounded') is True and
            all(type(point.get(key)) in (int, float) and np.isfinite(point[key]) for key in keys),
            'Each pose needs visible skull, chin and support landmarks')
    x, skull, chin, foot_x, foot_y = (point[key] for key in keys)
    yy, xx = np.where(image[..., 3] > 40)
    require(xx.min() <= x <= xx.max() and xx.min() <= foot_x <= xx.max() and
            yy.min() <= skull < chin < foot_y <= image.shape[0] and
            10 <= chin - skull <= .4 * (yy.max() - yy.min()) and
            abs(foot_y - yy.max()) <= .035 * (yy.max() - yy.min()),
            'Measured coordinates do not match the sprite and support line')
    scalp = image[max(0, int(skull)-10):int(skull)+11, max(0, int(x)-10):int(x)+11, 3]
    require(np.any(scalp > 40), 'The skull landmark misses visible foreground')
    return chin - skull, foot_x, int(yy.max())


def render_pose(image, scale, foot, ground, size):
    yy, xx = np.where(image[..., 3] > 40)
    x0, y0, x1, y1 = int(xx.min())-2, int(yy.min())-2, int(xx.max())+3, int(yy.max())+3
    cropped = image[y0:y1, x0:x1].copy()
    cropped[..., 3][cropped[..., 3] <= 40] = 0
    pose = Image.fromarray(cropped, 'RGBA')
    pose = pose.resize((round(pose.width * scale), round(pose.height * scale)), Image.LANCZOS)
    ny, nx = np.where(np.asarray(pose)[..., 3] > 40)
    x, y = round(ground[0]-(foot[0]-x0)*scale), round(ground[1]-(foot[1]-y0)*scale)
    require(x+nx.min() >= 4 and y+ny.min() >= 4 and x+nx.max() <= size[0]-5 and y+ny.max() <= size[1]-5
            and abs(y+ny.max()-ground[1]) <= 2, 'Replacement would clip or drift from retained ground')
    canvas = Image.new('RGBA', size)
    canvas.paste(pose, (x, y))
    return canvas


def recover_patch(base, native, manifest, publish, measured=None):
    require(native.name == 'replacement.png' and native.parent.parent == base / 'repair' and
            manifest.resolve() == native.parent / 'patch.json' and
            re.fullmatch(r'[a-z0-9+-]+', native.parent.name), 'Use repair/<patch-id>/replacement.png and patch.json')
    with (native.parent / 'assembly.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return assemble(base, native, manifest, publish, measured)


def assemble(base, native, manifest, publish, measured):
    patch = load(manifest)
    plan_path = Path(patch['plan']).resolve(strict=True)
    triage_root = base.parent.parent.parent / 'repair-triage/plans'
    frozen = native.parent / 'triage-plan.json'
    require(plan_path == frozen or plan_path.is_relative_to(triage_root), 'Use a recorded repair-triage plan')
    plan = load(plan_path)
    key = load(base / 'concept.json')['id']
    if plan_path == frozen:
        require(plan == load(triage_root / f'{key}.json'), 'Frozen triage plan does not match its recorded source')
    roles = list(patch['roles'])
    require(roles and plan.get('status') == 'ready' and plan.get('look') == key and
            set(plan['roles']) == set(roles) and Path(plan['baseline']['path']).resolve(strict=True) == base,
            'Patch roles and candidate must match the approved plan')
    role_evidence = plan.get('evidence', {}).get('roles', {})
    require(all(role_evidence.get(role, {}).get('status') == ('repair' if role in roles else 'pass')
                for role in cut.NAMES), 'Every retained pose must pass the approved triage and only selected poses can need repair')
    require(load(Path(plan['baseline']['review_source']))['faces'] is True, 'The retained portrait review did not pass')
    report, assets, hashes = base_evidence(base, roles, plan)
    image, alpha = source_image(native)
    cells = patch_cells(image, patch['roles'])
    stage = native.parent / 'assembled'
    stage.mkdir()
    updates = {f'u-{role}.webp' for role in roles}
    for asset in assets:
        if asset.name not in updates | {'u.fx.json'}:
            os.link(asset, stage / asset.name)
    for name in ('spec.json', 'concept.json'):
        shutil.copyfile(base / name, stage / name)
    ruler = calibration_board(base, cells, stage)
    meta = {}
    if measured:
        answer = load(measured)
        require(answer.get('evidence'), 'Manual patch measurements need a ruler observation')
        meta = {'source': 'measured ruler', 'sha256': digest(measured)}
    else:
        answer = parsed(read_luna([ruler], """Return JSON keyed by the exact row role labels. Every role has original and repair objects. In the numbered original pixel units give head_x, head_y at the skull under hair excluding ears or horns, chin_y at the bottom of the same head, ground_x and ground_y at the support point of the feet, seat or knee. Mark whole and grounded true only when the silhouette is intact and supported. Use null if a landmark is unclear.""",
                                 'Read anatomical and support landmarks of existing game sprites.', meta=meta))
    (stage / 'native-landmarks.json').write_text(json.dumps({'answer': answer, 'call': meta}, indent=2) + '\n')
    shapes, scales = {}, {}
    for role, cell in cells.items():
        with Image.open(base / f'u-{role}.webp') as img:
            original = np.asarray(img.convert('RGBA'))
        height, gx, gy = landmarks(answer[role]['original'], original)
        native_height, nx, ny = landmarks(answer[role]['repair'], cell)
        scales[role] = height / native_height
        shapes[role] = ((nx, ny), (gx, gy), (original.shape[1], original.shape[0]))
    fitted = float(np.median(list(scales.values())))
    require(all(.90 <= fitted / proposed <= 1.10 for proposed in scales.values()),
            'Patch figures cannot use one common scale while retaining baseline body proportions')
    writer = write_q95_pose if report.get('pose_delivery') == POSE_DELIVERY_Q95 else cut.write_lossless_pose
    for role, cell in cells.items():
        writer(render_pose(cell, fitted, *shapes[role]), stage / f'u-{role}.webp')
    os.environ['AIRAIDER_VISION'] = 'luna'
    replace_effects(stage, load(base / 'u.fx.json'), roles)
    unchanged = {file.name: digest(file) for file in validate(stage / 'u')
                 if file.name not in updates | {'u.fx.json'}}
    require(unchanged == {name: sha for name, sha in hashes.items() if name not in updates | {'u.fx.json'}},
            'Retained files changed during patch assembly')
    require(all(digest(stage / name) != hashes[name] for name in updates), 'One or more patch poses duplicate baseline')
    report['repair'] = {'roles': roles, 'native_sha256': digest(native), 'manifest_sha256': digest(manifest),
                        'plan_sha256': digest(plan_path), 'plan': str(plan_path),
                        'original_asset_sha256': hashes, 'retained_sha256': unchanged, 'native_alpha': alpha,
                        'placement': {'scale': fitted, 'proposed_scales': scales}, 'old_flags': report['checks']['flags']}
    report['checks'].update(ok=True, flags=[])
    (stage / 'report.json').write_text(json.dumps(report, indent=2, default=float) + '\n')
    status = subprocess.run([sys.executable, HERE / 'review.py', stage], check=False)
    require(all(digest(stage / name) == sha for name, sha in unchanged.items()), 'Retained files changed during final review')
    if status.returncode == 0 and publish:
        approved = {'look': key, 'approved_roles': roles, 'patch_id': native.parent.name,
                    'report_sha256': digest(stage / 'report.json'), 'review_sha256': digest(stage / 'review.json'),
                    'effect_sha256': digest(stage / 'u.fx.json')}
        marker = base / 'repair/approved.json'
        pending = marker.with_suffix('.pending')
        pending.write_text(json.dumps(approved, indent=2) + '\n')
        pending.replace(marker)
        subprocess.run([sys.executable, HERE / 'install.py', '--install-look', key, stage], check=True)
    (stage / 'repair-result.json').write_text(json.dumps({'look': key, 'roles': roles, 'approved': status.returncode == 0,
                                                        'installed': status.returncode == 0 and publish}, indent=2) + '\n')
    return status.returncode
