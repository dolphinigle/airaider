"""Run the shared cut, gates and single combined sprite read for one thrall version."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
sys.path.insert(0, str(HERE.parent / 'merc-looks'))

import sprite_review as sprite
from install import CutoutAlphaError, PORTRAITS, SPRITES, digest, load, replace_json, validate_images, verified_delivery

PREPARED = ('spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')
EXPORTS = tuple(f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS))
ALPHA_TOOL = next((REPO / 'experiments').glob('E-0492-*')) / 'recovery-webp.c'
EVIDENCE = 'thrall-code-evidence.json'
ALPHA_PROOF = 'splash-alpha-254.json'
SPRITE_POLICY = """Score Image 1 with these top-level booleans and a short notes string:
identity (same mature adult face, hair and skin, fur or scales)
silhouette (readable build and role), ink (dark outline), clean (complete edges and clear backgrounds)
idle, walk, work, rest (distinct A/B movement), attack (distinct wind-up and strike)
kit (expected tool, weapon or natural strike)
outfit (consistent opaque clothing: bust on women, hips and groin covered. Open men's tops and fabric-covered bulges fit. New tears only in Hurt)
body_scale (consistent anatomy through posture and perspective)
grounded (credible floor support, seated or moving included)
restraint (expected worn gear is consistent and allows work and gait. Floor attachment only in rest)
effect_free (physical pose and kit only, without painted effects).
Give each boolean. Use false for visible failures."""


def png_modes(directory):
    with Image.open(directory / 'splash.png') as splash:
        if splash.format != 'PNG' or 'A' not in splash.getbands():
            raise ValueError('Expected a native splash PNG with alpha')
    with Image.open(directory / 'sheet.png') as sheet:
        if sheet.format != 'PNG':
            raise ValueError('Expected a native opaque magenta sheet PNG')
        rgba = np.asarray(sheet.convert('RGBA'))
    distance = ((rgba[..., :3].astype(np.int32) - [255, 0, 255]) ** 2).sum(-1)
    if rgba[..., 3].min() < 250 or (distance <= 60 ** 2).mean() < .1:
        raise ValueError('Expected opaque magenta sprite source')


def rgba(path):
    with Image.open(path) as source:
        return np.asarray(source.convert('RGBA'))


def encode_exact(path, pixels):
    Image.fromarray(pixels).save(path, 'WEBP', lossless=True, exact=True)
    if np.array_equal(rgba(path), pixels):
        return 'pillow-lossless-exact'
    with TemporaryDirectory(dir=path.parent, prefix='.alpha-encode-') as folder:
        encoder = Path(folder) / 'encoder'
        subprocess.run(['cc', '-O2', ALPHA_TOOL, '-lwebp', '-o', encoder], check=True)
        height, width = pixels.shape[:2]
        with path.open('wb') as output:
            subprocess.run([encoder, str(width), str(height)], input=pixels.tobytes(), stdout=output, check=True)
    if not np.array_equal(rgba(path), pixels):
        raise ValueError('Exact WebP changed pixels beyond alpha canonicalization')
    return f'libwebp-exact:{digest(ALPHA_TOOL)}'


def canonicalize_alpha(prefix):
    """Close a verified 254 ceiling in the splash export before its first read."""
    directory = prefix.parent
    target = directory / 'u-splash.webp'
    source = directory / 'splash.png'
    original = directory / 'u-splash.source-alpha254.webp'
    report = directory / ALPHA_PROOF
    prior = ('sprite-read.json', 'sprite-read-inflight.json', 'review.json', ALPHA_PROOF, original.name)
    if any((directory / name).exists() for name in prior):
        raise ValueError('An earlier read or alpha derivation already exists')
    names = tuple(name for name in EXPORTS if name != target.name)
    before = sprite.hashes(directory, ('splash.png', *EXPORTS))
    for path in (source, target):
        with Image.open(path) as image:
            if image.getchannel('A').getextrema() != (0, 254):
                raise ValueError(f'{path.name}: alpha ceiling differs from E-0492')
    pixels = rgba(target).copy()
    changed = pixels[..., 3] == 254
    pixels[..., 3][changed] = 255
    with TemporaryDirectory(dir=directory, prefix='.alpha-candidate-') as folder:
        candidate = Path(folder) / target.name
        encoder = encode_exact(candidate, pixels)
        for name in names:
            (Path(folder) / name).symlink_to(directory / name)
        validate_images(Path(folder) / 'u')
        if before != sprite.hashes(directory, before):
            raise ValueError('First-attempt source or delivery changed during alpha derivation')
        shutil.copy2(target, original)
        candidate.replace(target)
    checks = {
        'source_sha256': before[source.name], 'original_sha256': before[target.name],
        'canonical_sha256': digest(target), 'unchanged_exports': {name: before[name] for name in names},
        'pixels_changed': int(changed.sum()), 'encoder': encoder,
    }
    replace_json(report, checks)


def validate_with_alpha(prefix):
    try:
        return validate_images(prefix)
    except CutoutAlphaError as error:
        if not str(error).startswith(f'{prefix}-splash.webp:'):
            raise
        canonicalize_alpha(prefix)
        return validate_images(prefix)


def current_code_evidence(directory):
    code = load(directory / 'sprite-prepared.json')
    inputs = code['sources']
    proof = (directory / ALPHA_PROOF).exists()
    sources = (*PREPARED, 'splash.png', 'sheet.png', 'prepared.json')
    files = ('sprite-prepared.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt', *code['images'], *EXPORTS)
    if proof:
        files += (ALPHA_PROOF, 'u-splash.source-alpha254.webp')
    if inputs != sprite.hashes(directory, inputs):
        raise ValueError('Rendered review evidence has stale source hashes')
    return {'inputs': sprite.hashes(directory, sources), 'delivery': sprite.hashes(directory, files),
            'alpha_derivation': proof, 'words': code['word_count'], 'images': list(code['images'])}


def check_code_evidence(directory):
    evidence = current_code_evidence(directory)
    if load(directory / EVIDENCE) != evidence:
        raise ValueError('Code-gated evidence changed after preflight')
    return evidence


def prepare_binding(directory):
    prepared = load(directory / 'prepared.json')
    concept = load(directory / 'concept.json')
    if (prepared['id'] != concept['id'] or concept['origin'] != 'new'
            or prepared['sha256'] != sprite.hashes(directory, PREPARED)):
        raise ValueError('Prepared thrall inputs differ from the saved manifest')
    return concept


def with_thrall_policy(concept, operation):
    prompt_for, policy, fields = sprite.prompt_for, sprite.SPRITE_POLICY, sprite.FIELDS
    restraint = concept['restraint']
    worn = {
        'none': 'unbound',
        'light': restraint.get('signature'),
        'middle': 'collar and separate wrist manacles',
        'heavy': ', '.join(filter(None, (
            'collar', 'wrist manacles', restraint.get('signature'),
            'linked ankle fetters' if restraint.get('ankles') else None,
            'grounded iron ball' if restraint.get('ball') else None,
        ))),
    }[restraint['weight']]

    def prompt(spec, roles, types, scale_cases, image_count):
        baseline = prompt_for(spec, roles, types, scale_cases, image_count)
        return f'Expected captive gear: {worn}.\n' + baseline

    try:
        sprite.prompt_for = prompt
        sprite.SPRITE_POLICY = SPRITE_POLICY
        sprite.FIELDS = (*fields, 'restraint', 'effect_free')
        return operation()
    finally:
        sprite.prompt_for, sprite.SPRITE_POLICY, sprite.FIELDS = prompt_for, policy, fields


def prepare(directory):
    concept = prepare_binding(directory)
    if (directory / EVIDENCE).exists():
        return check_code_evidence(directory)
    png_modes(directory)
    validate = sprite.validate_images
    try:
        sprite.validate_images = validate_with_alpha
        result = with_thrall_policy(concept, lambda: sprite.run(directory, prepare_only=True))
    finally:
        sprite.validate_images = validate
    if result:
        raise ValueError('The shared sprite preflight held')
    evidence = current_code_evidence(directory)
    replace_json(directory / EVIDENCE, evidence)
    return check_code_evidence(directory)


def verified(directory):
    concept = prepare_binding(directory)
    check_code_evidence(directory)
    review = load(directory / 'review.json')
    receipt = load(directory / 'sprite-read.json')
    if (review.get('restraint') is not True or review.get('effect_free') is not True
            or receipt['prompt_sha256'] != digest(directory / 'sprite-review-prompt.txt')):
        raise ValueError('Combined thrall restraint and effects review did not pass')
    entry, parts = verified_delivery(concept['id'], directory)
    return {'look': concept['id'], 'cm': entry['cm'], 'drawn_cm': entry['drawnCm'],
            'portraits': entry['portraitReview'], 'sha256': sprite.hashes(directory, [file.name for file in parts])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'read', 'verify'))
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    directory = args.directory.resolve(strict=True)
    try:
        if args.action == 'prepare':
            print(json.dumps(prepare(directory)))
        elif args.action == 'read':
            evidence = check_code_evidence(directory)
            concept = prepare_binding(directory)
            result = with_thrall_policy(concept, lambda: sprite.run(directory))
            if current_code_evidence(directory) != evidence:
                raise ValueError('Read used different art or inputs from the code gate')
            return result
        else:
            print(json.dumps(verified(directory)))
    except (ValueError, OSError, KeyError) as error:
        parser.exit(65, f'{error}\n')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
