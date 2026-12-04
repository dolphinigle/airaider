"""Assemble and review one transparent idle B replacement against its calibrated idle A."""
import argparse
import fcntl
import importlib.util
import json
from math import isfinite
import os
from pathlib import Path
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

from cut import cut, source_image
from delivery import POSE_DELIVERY_Q95, write_q95_pose
from install import HERE, REPO, digest, load, validate
from art_vision import MODEL, read_luna

ROLE = 'idle-b'
TARGET = f'u-{ROLE}.webp'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def parsed(text):
    return json.loads(text.strip().removeprefix('```json').removesuffix('```').strip())


def base_evidence(base, roles=(), plan=None):
    report = load(base / 'report.json')
    checks = report['checks']
    flags = checks['flags']
    old_heuristic = len(flags) == 1 and flags[0].startswith('Image check (sheet): not standing frames equal:')
    if plan:
        exceptions = plan.get('evidence', {}).get('native_exceptions', {})
        require(len(checks['frames']) == 14, 'The original never produced all fourteen canonical poses')
        require(set(checks['canvas_clip']) <= set(roles) and
                all(value.get('pass') or role in roles for role, value in checks['frames'].items()),
                'A retained pose has an unresolved source or canvas defect')
        require(all(flag in exceptions and exceptions[flag] and set(exceptions[flag]) <= set(roles) for flag in flags),
                'The plan does not resolve every original technical flag')
        review_path = Path(plan['baseline']['review_source']).resolve(strict=True)
        require(review_path.is_relative_to(base.parent.parent.parent), 'Baseline evidence is outside the experiment')
    else:
        require(checks['frames_pass'] == 14 and len(checks['frames']) == 14 and checks['canvas_clip'] == [],
                'The original never produced fourteen complete source and final poses')
        require(checks['ok'] or (old_heuristic and len(checks['standing_vs_idle_pct']) == 8 and
                all(cut.STAND_BAND[0] <= x <= cut.STAND_BAND[1] for x in checks['standing_vs_idle_pct'].values())),
                'The original has an unrelated source or crop defect')
        review_path = base / 'review.json'
    review = load(review_path)
    assets = validate(base / 'u')
    hashes = {p.name: digest(p) for p in assets}
    require(review['sha256'] == {k: v for k, v in hashes.items() if k.endswith('.webp')},
            'Original exports differ from the recorded visual evidence')
    if plan:
        baseline = {**hashes, 'review.json': digest(review_path)}
        for name in ('concept.json', 'report.json', 'sheet.png', 'spec.json', 'splash.png'):
            baseline[name] = digest(base / name)
        require(plan['baseline']['sha256'] == baseline,
                'The original PNGs, reports, spec or reviewed exports differ from the repair plan')
    checkpoint = load(base / 'checkpoint.json')
    for name in ('sheet.png', 'splash.png', 'spec.json'):
        stat = (base / name).stat()
        require(checkpoint['sources'][name] == [stat.st_ino, stat.st_size, stat.st_mtime_ns],
                f'{name} differs from the original cut checkpoint')
    return report, assets, hashes


def grid_image(im, path):
    height, width = im.shape[:2]
    scale = min(760 / height, 760 / width)
    sprite = Image.fromarray(im, 'RGBA').resize((round(width * scale), round(height * scale)), Image.LANCZOS)
    board = Image.new('RGB', (sprite.width + 52, sprite.height + 52), '#696969')
    board.paste(sprite, (34, 33), sprite)
    labels = ImageDraw.Draw(board)
    tick = 50 if max(height, width) <= 1200 else 100
    for y in range(0, height, tick):
        coord = 33 + round(y * scale)
        labels.text((1, coord - 5), str(y), fill='white')
        labels.line((23, coord, 31, coord), fill='white')
    for x in range(0, width, tick):
        coord = 34 + round(x * scale)
        labels.text((coord - 5, 3), str(x), fill='white')
        labels.line((coord, 19, coord, 30), fill='white')
    board.save(path, quality=95)


def align_idle(im, landmarks, report, original_fx):
    cy, _, opaque = cut.masks(im)
    ys, xs = np.where(opaque)
    H, W = opaque.shape
    require(len(xs) > 0, 'Replacement foreground is empty')
    require(min(xs.min(), ys.min(), W - 1 - xs.max(), H - 1 - ys.max()) >= 5,
            'Replacement art touches the native image border')
    points = [landmarks.get(k) for k in ('head_x', 'head_y', 'ground_x', 'ground_y')]
    require(landmarks.get('whole') is True and landmarks.get('grounded') is True and
            all(type(x) in (float, int) and isfinite(x) for x in points), 'The replacement lacks grounded, measurable anatomy')
    hx, hy, gx, gy = points
    top, bottom = int(ys.min()), int(ys.max())
    require(xs.min() <= hx <= xs.max() and xs.min() <= gx <= xs.max() and top <= hy < gy <= H - 1,
            'Read landmarks are outside the original silhouette')
    require(abs(bottom - gy) <= .035 * (bottom - top) and hy - top <= .22 * (bottom - top),
            'Read skull or sole is too far from the visible figure')
    scalp_window = opaque[max(0, int(hy) - 10):int(hy) + 11, max(0, int(hx) - 10):int(hx) + 11]
    require(scalp_window.any(), 'Read skull is outside visible art')
    reference = report['read']
    idle = report['checks']['frames']['idle']
    reference_height = (idle['alpha_bottom'] - reference['skull_top_px']) * report['canvas_fit']['scale']
    scale = reference_height / (bottom - hy)
    gx_target = original_fx['frames']['idle']['points']['ground'][0]
    # Crop just the transparent native padding, then place the body using
    # the retained idle's calibrated skull height and actual ground origin.
    x0, y0, x1, y1 = int(xs.min()) - 2, top - 2, int(xs.max()) + 3, bottom + 3
    cropped = im[y0:y1, x0:x1].copy()
    cropped[..., 3][~opaque[y0:y1, x0:x1]] = 0
    sprite = Image.fromarray(cropped, 'RGBA')
    sprite = sprite.resize((round(sprite.width * scale), round(sprite.height * scale)), Image.LANCZOS)
    xy = (round(gx_target - (gx - x0) * scale), round(cut.GROUND - (bottom - y0) * scale))
    ay, ax = np.where(np.asarray(sprite)[..., 3] > 40)
    require(xy[0] + ax.min() >= 4 and xy[0] + ax.max() <= cut.CW - 5 and
            xy[1] + ay.min() >= 4 and xy[1] + ay.max() <= cut.CH - 5,
            'Replacement would clip on the existing game canvas')
    canvas = Image.new('RGBA', (cut.CW, cut.CH))
    canvas.paste(sprite, xy)
    require(abs(xy[1] + int(ay.max()) - cut.GROUND) <= 2, 'Replacement does not share the original ground line')
    return canvas, {'requested_body_height_px': reference_height, 'scale': scale, 'origin': list(xy),
                    'ground': [gx_target, cut.GROUND]}


def replace_effects(stage, original, roles=(ROLE,)):
    module = importlib.util.spec_from_file_location('fx', REPO / 'tools/fx-read.py')
    fx = importlib.util.module_from_spec(module)
    module.loader.exec_module(fx)
    sheet = stage / 'replacement-fx-grid.jpg'
    fx.montage([(role, str(stage / f'u-{role}.webp')) for role in roles], str(sheet))
    answer, _ = fx.ask(str(sheet), list(roles), 'These pictured poses use the same character and kit as their retained set.')
    entries = {x.get('cell'): x for x in answer.get('cells', [])}
    flags = []
    hashes = {}
    for role in roles:
        require(role in entries, f'Luna did not supply the replacement effects frame for {role}')
        path = stage / f'u-{role}.webp'
        frame, issues = fx.check(role, path, entries[role])
        require(not frame['points'].get('_fallback'), f'{role} effects lack measured head, chest or ground')
        original['frames'][role] = frame
        hashes[role] = digest(path)
        flags.extend(issues)
    endpoints = {b for a, b in fx.PAIRS if {a, b}.intersection(roles)}
    if endpoints:
        arcs = fx.derive(original['frames'], flags)
        original['arcs'] = {name: arc for name, arc in original['arcs'].items() if name.split(':')[0] not in endpoints}
        original['arcs'].update({name: arc for name, arc in arcs.items() if name.split(':')[0] in endpoints})
    original['repair'] = {'roles': list(roles), 'model': MODEL, 'flags': flags, 'answers': entries,
                          'hashes': hashes, 'affected_arc_endpoints': sorted(endpoints)}
    if list(roles) == [ROLE]:
        original['repair']['sha256'] = hashes[ROLE]
    (stage / 'u.fx.json').write_text(json.dumps(original, indent=2, default=float) + '\n')


def run(base, native, publish, measured):
    report, assets, original_hash = base_evidence(base)
    stage = native.parent / 'assembled'
    stage.mkdir()
    for asset in assets:
        if asset.name != TARGET and asset.name != 'u.fx.json':
            os.link(asset, stage / asset.name)
    for name in ('spec.json', 'concept.json'):
        shutil.copyfile(base / name, stage / name)
    im, alpha = source_image(native)
    grid = stage / 'replacement-rulers.jpg'
    grid_image(im, grid)
    meta = {}
    if measured:
        landmarks = load(measured)
        require(bool(landmarks.get('evidence')), 'Manual landmarks need a ruler observation')
        meta = {'source': 'measured ruler', 'sha256': digest(measured)}
    else:
        landmarks = parsed(read_luna([grid], f"""The vertical ruler gives original y pixels and the horizontal ruler original x pixels for this {im.shape[1]} by {im.shape[0]} PNG. Report JSON with head_x and head_y at the top of the actual skull under the hair (exclude projecting ears/horns/gear), ground_x halfway between the planted feet and ground_y at the lower supporting sole. Also report whole (the entire figure and all gear are present) and grounded (both planted feet meet the same plane). Use null if a landmark is not clear.""",
                                      'Read the single game artwork and keep measured coordinates in original image pixels.', meta=meta))
    (stage / 'native-landmarks.json').write_text(json.dumps({'answer': landmarks, 'call': meta}, indent=2) + '\n')
    fx = load(base / 'u.fx.json')
    try:
        canvas, registration = align_idle(im, landmarks, report, fx)
    except ValueError as error:
        (stage / 'repair-result.json').write_text(json.dumps({
            'look': load(base / 'concept.json')['id'], 'role': ROLE, 'stage': 'calibrated geometry',
            'approved': False, 'installed': False, 'reason': str(error),
        }, indent=2) + '\n')
        print(str(error), file=sys.stderr)
        return 1
    writer = write_q95_pose if report.get('pose_delivery') == POSE_DELIVERY_Q95 else cut.write_lossless_pose
    writer(canvas, stage / TARGET)
    os.environ['AIRAIDER_VISION'] = 'luna'
    replace_effects(stage, fx)
    validated = validate(stage / 'u')
    unchanged = {file.name: digest(file) for file in validated if file.name not in (TARGET, 'u.fx.json')}
    require(unchanged == {name: digest_value for name, digest_value in original_hash.items()
                          if name not in (TARGET, 'u.fx.json')}, 'Unchanged WebPs fail baseline hashes')
    require(digest(stage / TARGET) != original_hash[TARGET], 'Replacement duplicates the old frame')
    # The superseded source-layout heuristic is archived as evidence. The exact
    # assembled gallery still must pass a fresh, complete delivery review.
    report['repair'] = {'role': ROLE, 'native_sha256': digest(native), 'baseline': str(base),
                        'old_flags': report['checks']['flags'], 'original_asset_sha256': original_hash,
                        'retained_sha256': unchanged, 'placement': registration,
                        'native_alpha': alpha, 'landmark_read': {'answer': landmarks, 'call': meta}}
    report['checks']['flags'] = []
    report['checks']['ok'] = True
    (stage / 'report.json').write_text(json.dumps(report, indent=2, default=float) + '\n')
    status = subprocess.run([sys.executable, str(HERE / 'review.py'), str(stage)], check=False)
    require(all(digest(stage / name) == sha for name, sha in unchanged.items()),
            'An unaffected export changed during final review')
    look = load(stage / 'concept.json')['id']
    if status.returncode:
        (stage / 'repair-result.json').write_text(json.dumps({'look': look, 'approved': False,
            'installed': False, 'role': ROLE, 'stage': 'delivered review'}, indent=2) + '\n')
        return status.returncode
    if publish:
        approved = {'look': look, 'approved_roles': [ROLE], 'review_sha256': digest(stage / 'review.json'),
                    'report_sha256': digest(stage / 'report.json'), 'effect_sha256': digest(stage / 'u.fx.json')}
        marker = native.parent / 'approved.json'
        pending = marker.with_suffix('.pending')
        pending.write_text(json.dumps(approved, indent=2) + '\n')
        pending.replace(marker)
        subprocess.run([sys.executable, str(HERE / 'install.py'), '--install-look', look, str(stage)], check=True)
    (stage / 'repair-result.json').write_text(json.dumps({'look': look, 'approved': True,
                                                        'installed': publish, 'role': ROLE}, indent=2) + '\n')
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('baseline', type=Path)
    parser.add_argument('replacement', type=Path)
    parser.add_argument('--install', action='store_true')
    parser.add_argument('--patch', type=Path, help='Use a compact multi-role patch manifest')
    parser.add_argument('--landmarks', type=Path, help='Use independently measured landmarks from the native pixel ruler')
    args = parser.parse_args()
    native, baseline = args.replacement.resolve(strict=True), args.baseline.resolve(strict=True)
    if args.patch:
        from patch_repair import recover_patch
        return recover_patch(baseline, native, args.patch, args.install, args.landmarks)
    require(native == baseline / 'repair' / ROLE / 'replacement.png',
            'Use repair/idle-b/replacement.png inside the original look directory')
    with (native.parent / 'assembly.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return run(baseline, native, args.install, args.landmarks)


if __name__ == '__main__':
    raise SystemExit(main())
