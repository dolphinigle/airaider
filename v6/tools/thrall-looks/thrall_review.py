"""Run the shared cut, gates and single combined sprite read for one thrall version."""
import argparse
import json
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'merc-looks'))

import sprite_review as sprite
from alpha_export import ALPHA_PROOF, EXPORTS, rgba
from install import digest, load, replace_json, verified_delivery

PREPARED = ('spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')
EVIDENCE = 'thrall-code-evidence.json'
VISUAL_CRITERIA = """identity (same mature adult face, hair and skin, fur or scales)
silhouette (readable build and role), ink (dark outline), clean (complete edges and clear backgrounds)
idle, walk, work, rest (distinct A/B movement), attack (distinct wind-up and strike)
kit (expected tool, weapon or natural strike)
outfit (consistent opaque clothing: bust on women, hips and groin covered. Open men's tops and fabric-covered bulges fit. New tears only in Hurt)
body_scale (consistent anatomy through posture and perspective)
grounded (credible floor support, seated or moving included)
restraint (expected worn gear is consistent and allows work and gait. Floor attachment only in rest)
effect_free (physical pose and kit only, without painted effects)."""
SPRITE_POLICY = ('Score Image 1 with these top-level booleans and a short notes string:\n' + VISUAL_CRITERIA
                 + '\nGive each boolean. Use false for visible failures.')
FINDINGS_CRITERIA = VISUAL_CRITERIA.replace(
    'kit (expected tool, weapon or natural strike)',
    'kit (expected combat gear in action and every written work tool across Work A/B. Keepsakes are worn details)',
)
STRUCTURAL_CRITERIA = FINDINGS_CRITERIA.replace(
    'restraint (expected worn gear is consistent and allows work and gait. Floor attachment only in rest)',
    'restraint (readable pieces, count, placement, links and signature across poses. Match material family where visible. '
    'Small ties, stitching and grain may be indistinct. Work and gait stay within reach; floor attachment only in rest)',
)
AUTHORED_CRITERIA = STRUCTURAL_CRITERIA.replace(
    'kit (expected combat gear in action and every written work tool across Work A/B. Keepsakes are worn details)',
    'kit (listed tools across Work A/B and the authored attack. Work tools can serve both. Keepsakes are worn)',
).replace('floor attachment only in rest)', 'a floor tether belongs only in the listed rest poses)')
MATERIAL_APPEARANCE = {
    'tan rough rawhide tied with cord': 'tan rawhide',
    'brown rough rawhide with saddle stitching': 'brown rawhide',
    'rough hammered iron': 'iron',
    'dull riveted iron': 'iron',
    'brushed dark iron': 'dark iron',
}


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


def current_code_evidence(directory):
    code = load(directory / 'sprite-prepared.json')
    inputs = code['sources']
    proof = (directory / ALPHA_PROOF).exists()
    sources = (*PREPARED, 'splash.png', 'sheet.png', 'prepared.json')
    files = ('sprite-prepared.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt', *code['images'], *EXPORTS)
    if code.get('visual_view'):
        files += (sprite.VISUAL_LAYOUT,)
    if proof:
        files += (ALPHA_PROOF, 'u-splash.source-alpha254.webp')
    if inputs != sprite.hashes(directory, inputs):
        raise ValueError('Rendered review evidence has stale source hashes')
    return {'inputs': sprite.hashes(directory, sources), 'delivery': sprite.hashes(directory, files),
            'alpha_derivation': proof, 'words': code['word_count'], 'images': code.get('image_order', list(code['images']))}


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
    criteria = sprite.VISUAL_CRITERIA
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

    def prompt(spec, roles, types, scale_cases, image_count, **options):
        if options.get('response_format') == sprite.OBVIOUS_FINDINGS:
            return prompt_for(spec, roles, types, scale_cases, image_count, **options)
        if options.get('response_format') == sprite.KEYED_FINDINGS:
            expected = restraint.get('worn') or 'unbound'
            if options.get('visual_view') == sprite.VISUAL_VIEW:
                for finish, material in MATERIAL_APPEARANCE.items():
                    expected = expected.replace(finish, material)
                if options.get('review_profile') == sprite.AUTHORED_THRALL:
                    poses = spec['poses']
                    rest = poses['rest']
                    tether = ', '.join(f'Rest {part.upper()}' for part in ('a', 'b')
                                       if re.search(r'\bfloor[- ]ring\b', f'{rest.get("pose", "")} {rest.get(part, "")}', re.I))
                    baseline = prompt_for(spec, roles, types, scale_cases, image_count, work_kit=True,
                                          visual_criteria=AUTHORED_CRITERIA, **options)
                    return (f'Expected restraint pieces and links: {expected}. Floor tether: {tether or "none"}.\n'
                            f'Authored attack: {poses["attack"]}.\n' + baseline)
                baseline = prompt_for(spec, roles, types, scale_cases, image_count, work_kit=True,
                                      visual_criteria=STRUCTURAL_CRITERIA, **options)
                return f'Expected restraint pieces and links: {expected}.\n' + baseline
            baseline = prompt_for(spec, roles, types, scale_cases, image_count, work_kit=True, **options)
            return f'Expected worn restraints: {expected}.\n' + baseline
        baseline = prompt_for(spec, roles, types, scale_cases, image_count, **options)
        return f'Expected captive gear: {worn}.\n' + baseline

    try:
        sprite.prompt_for = prompt
        sprite.SPRITE_POLICY = SPRITE_POLICY
        sprite.VISUAL_CRITERIA = FINDINGS_CRITERIA
        sprite.FIELDS = (*fields, 'restraint', 'effect_free')
        return operation()
    finally:
        sprite.prompt_for, sprite.SPRITE_POLICY, sprite.FIELDS = prompt_for, policy, fields
        sprite.VISUAL_CRITERIA = criteria


def prepare(directory, review_profile=None):
    concept = prepare_binding(directory)
    if (directory / EVIDENCE).exists():
        sprite.selected_profile(load(directory / 'sprite-prepared.json'), review_profile)
        return check_code_evidence(directory)
    png_modes(directory)
    result = with_thrall_policy(concept, lambda: sprite.run(directory, prepare_only=True,
                                                          review_profile=review_profile))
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
    if review.get('review_profile') == sprite.OBVIOUS_DEFECTS:
        visual_ok = (receipt.get('review_profile') == sprite.OBVIOUS_DEFECTS
                     and review.get('response_format') == receipt.get('response_format') == sprite.OBVIOUS_FINDINGS
                     and review.get('visual_ok') is True and review.get('visual_findings') == {})
    else:
        visual_ok = review.get('restraint') is True and review.get('effect_free') is True
    if not visual_ok or receipt['prompt_sha256'] != digest(directory / 'sprite-review-prompt.txt'):
        raise ValueError('Combined thrall visual review did not pass')
    entry, parts = verified_delivery(concept['id'], directory)
    return {'look': concept['id'], 'cm': entry['cm'], 'drawn_cm': entry['drawnCm'],
            'portraits': entry['portraitReview'], 'sha256': sprite.hashes(directory, [file.name for file in parts])}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('prepare', 'read', 'verify'))
    parser.add_argument('directory', type=Path)
    parser.add_argument('--review-profile', choices=(sprite.OBVIOUS_DEFECTS, sprite.AUTHORED_THRALL))
    args = parser.parse_args()
    directory = args.directory.resolve(strict=True)
    try:
        if args.action == 'prepare':
            print(json.dumps(prepare(directory, args.review_profile)))
        elif args.action == 'read':
            evidence = check_code_evidence(directory)
            concept = prepare_binding(directory)
            result = with_thrall_policy(concept, lambda: sprite.run(directory, review_profile=args.review_profile))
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
