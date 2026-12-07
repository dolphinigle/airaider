"""Read the exact cut merc assets at game size using Luna medium."""
import argparse
from datetime import datetime, timezone
from shutil import copyfile
import hashlib
import json
from pathlib import Path
import re
import sys

from PIL import Image, ImageDraw

from cut import cut, game_strip
from scale_review import LANDMARK_REQUEST, decision, eligible, ruler_board
from motion import duplicates, sample

sys.path.insert(0, str(Path(__file__).resolve().parents[3] / 'tools'))
from art_vision import read_luna, vision_model


REVIEW_FIELDS = ('identity', 'silhouette', 'ink', 'clean', 'idle', 'walk', 'work', 'rest', 'attack', 'faces', 'kit', 'outfit', 'body_scale', 'grounded')


def portraits(directory):
    roles = ['splash', 'face', 'face-happy', 'face-serious', 'face-shocked']
    board = Image.new('RGB', (4 * 160, 4 * 150), '#666666')
    label = ImageDraw.Draw(board)
    for i, role in enumerate(roles):
        with Image.open(directory / f'u-{role}.webp') as image:
            image = image.convert('RGBA')
            image.thumbnail((450, 585) if i == 0 else (140, 127), Image.LANCZOS)
            x, y = (0, 0) if i == 0 else (480, 150 * (i - 1))
            label.text((x, y), role, fill='white')
            board.paste(image, (x, y + 15), image)
    path = directory / 'portraits.jpg'
    board.save(path, quality=95)
    return path


def hashes_in(directory):
    return {image.name: hashlib.sha256(image.read_bytes()).hexdigest() for image in sorted(directory.glob('u-*.webp'))}


def legacy_scale_recheck(directory, report, hashes):
    checks = report['checks']
    flags = checks['flags']
    prefix = 'Image check (sheet): not standing frames equal:'
    old_review = json.loads((directory / 'review.json').read_text())
    checkpoint = json.loads((directory / 'checkpoint.json').read_text())
    if (len(flags) != 1 or not flags[0].startswith(prefix) or checks.get('canvas_clip') != [] or
        checks.get('frames_pass') != 14 or len(checks.get('frames', {})) != 14 or
        len(checks.get('standing_vs_idle_pct', {})) != 8 or
        not all(90 <= v <= 110 for v in checks['standing_vs_idle_pct'].values())):
        raise ValueError('Expected only the legacy standing-scale flag and passing native geometry')
    if old_review.get('visual_ok') is not True or old_review.get('sha256') != hashes or len(hashes) != 19:
        raise ValueError('The nineteen WebPs must match the previously reviewed bytes')
    source_hashes = {}
    for name in ('sheet.png', 'splash.png', 'spec.json'):
        path = directory / name
        stat = path.stat()
        if checkpoint['sources'].get(name) != [stat.st_ino, stat.st_size, stat.st_mtime_ns]:
            raise ValueError(f'{name} differs from the completed cutter checkpoint')
        source_hashes[name] = hashlib.sha256(path.read_bytes()).hexdigest()
    audited_files = [*source_hashes, *hashes, 'u.fx.json']
    audited = {name: hashlib.sha256((directory / name).read_bytes()).hexdigest() for name in audited_files}
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    history = directory / 'review-history' / stamp
    history.mkdir(parents=True)
    for name in ('report.json', 'review.json', 'review-answer.txt', 'checkpoint.json'):
        copyfile(directory / name, history / name)
    audit = {'prior_evidence': str(history.relative_to(directory)), 'advisory_flag': flags[0],
             'criterion': '90–110% standing height and fresh delivered scale, groundedness and clipping review',
             'sha256': audited}
    return audit


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--diagnostic', action='store_true', help='Review flagged exports without approving installation')
    parser.add_argument('--recheck-legacy-scale', action='store_true',
                        help='Re-review unchanged exports held only for the old standing-height question')
    args = parser.parse_args()
    if args.diagnostic and args.recheck_legacy_scale:
        parser.error('Choose a diagnostic review or a legacy scale recheck.')
    d = args.directory
    report_path = d / 'report.json'
    report = json.loads(report_path.read_text())
    cuts_ok = report['checks']['ok']
    hashes = hashes_in(d)
    audit = legacy_scale_recheck(d, report, hashes) if args.recheck_legacy_scale else None
    if audit:
        cuts_ok = True
    scale_cases = eligible(report['checks'], cut.STAND_BAND) if not args.diagnostic and not audit else {}
    if not cuts_ok and not scale_cases and not args.diagnostic:
        parser.error('Run the native cutter and fix any issues before visual review.')
    spec = json.loads((d / 'spec.json').read_text())
    main_kit = re.split(r' (?:and|with) ', spec['gear'].split('. Finish the carried tools', 1)[0], maxsplit=1)[0]
    prompt = f"""Review {spec['name']}, an adult {spec['race']} {spec['gender']}.
Expected body: {spec['body']}. Outfit: {spec['clothes']}. Main kit: {main_kit}.
Image 1 is the exact game-size sprite strip, in order idle A/B, walk A/B, work A/B,
rest A/B, wind-up/attack, hurt, victory, serious, leisure. Image 2 has the splash and four faces.
Return JSON only, each field true or false, plus one short notes string naming any visible defect:
identity (same face, hair and skin/fur), silhouette (build and role read), ink (dark traced outline),
clean (no visible guide residue, second figure or clipped art), idle (clearly different grounded
arm and torso silhouettes), walk, work, rest and attack (each pair shows distinct readable motion),
body_scale (compare head, torso and limb proportions at game size. Fail for a clear implausible
body-scale change across poses. Kneeling, sitting, bending, raised gear, and stride or perspective
can legitimately change silhouette height), grounded (each standing foot, planted foot, knee or
seat has a believable support point at the common ground line; a lifted foot in a stride is fine),
faces (four distinct full heads matching the splash), kit (main tool reads in the active frames;
small attachments, finish and secondary supplies may be indistinct at game size),
outfit (coherent opaque outfit, intact outside hurt; tears may expose midriff, but bust on women and
hips/groin stay safely covered in every frame)."""
    motion = sample(d.name, d / 'u')['pairs']
    near_duplicates = duplicates(motion)
    if near_duplicates and not args.diagnostic and not audit:
        rejected = {'ok': False, 'visual_ok': False, 'gate': 'near-duplicate pairs',
                    'motion': motion, 'near_duplicates': near_duplicates, 'sha256': hashes}
        (d / 'review.json').write_text(json.dumps(rejected, indent=2) + '\n')
        print('Nearly identical game-size frame pairs: ' + ', '.join(near_duplicates), file=sys.stderr)
        return 1
    meta = {}
    out = d / 'review.json'
    game_strip(d)
    images = [d / 'game-strip.jpg', portraits(d)]
    if scale_cases:
        images.append(ruler_board(d, scale_cases))
        prompt += '\n' + LANDMARK_REQUEST
    result = read_luna(images, prompt,
                       'Inspect actual game art. Return only the requested JSON.', meta=meta)
    answer = (d / audit['prior_evidence'] if audit else d) / ('recheck-answer.txt' if audit else 'review-answer.txt')
    answer.write_text(result + '\n')
    review = json.loads(result.strip().removeprefix('```json').removesuffix('```').strip())
    visual_ok = all(review.get(field) is True for field in REVIEW_FIELDS)
    scale = decision(review, scale_cases, cut.STAND_BAND) if scale_cases else None
    ok = visual_ok and not near_duplicates and (cuts_ok or bool(scale and scale['accepted'])) and not args.diagnostic
    if hashes != hashes_in(d):
        raise RuntimeError('The WebPs changed during visual review')
    if audit:
        for name, digest in audit['sha256'].items():
            if hashlib.sha256((d / name).read_bytes()).hexdigest() != digest:
                raise RuntimeError(f'{name} changed during the legacy scale recheck')
        audit['delivered_review_passed'] = ok
        (d / audit['prior_evidence'] / 'recheck.json').write_text(json.dumps(audit, indent=2) + '\n')
        if ok:
            copyfile(answer, d / 'review-answer.txt')
            report['checks']['flags'] = []
            report['checks']['ok'] = True
            report['legacy_scale_recheck'] = audit
            updated = report_path.with_suffix('.updated')
            updated.write_text(json.dumps(report, indent=2) + '\n')
            updated.replace(report_path)
        else:
            # Preserve the original evidence and store this real result in the audit subdirectory.
            out = d / audit['prior_evidence'] / 'review-result.json'
    if scale:
        scale['raw_standing_percent'] = scale_cases
        scale['raw_flags'] = report['checks']['flags']
        scale['delivery_sha256'] = hashes
        report['standing_scale_resolution'] = scale
        if ok:
            report['checks']['flags'] = []
            report['checks']['ok'] = True
        updated = report_path.with_suffix('.updated')
        updated.write_text(json.dumps(report, indent=2) + '\n')
        updated.replace(report_path)
    out.write_text(json.dumps({**review, 'ok': ok, 'visual_ok': visual_ok, 'model': vision_model(), 'sha256': hashes, 'motion': motion, 'near_duplicates': near_duplicates, 'call': meta}, indent=2) + '\n')
    return 0 if ok else 1


if __name__ == '__main__':
    raise SystemExit(main())
