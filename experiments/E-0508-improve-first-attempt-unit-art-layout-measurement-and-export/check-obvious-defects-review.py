"""Exercise fresh and legacy sprite review with saved art and simulated responses only."""

import argparse
from copy import deepcopy
import json
import os
from pathlib import Path
import shutil
import sys
from unittest.mock import patch

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(REPO / 'v6/tools/thrall-looks'))

import thrall_review as thrall
from alpha_export import ALPHA_PROOF
from install import verified_delivery

sprite = thrall.sprite
RAW = HERE / 'raw'
CASES = {
    'merc-normal': ('fresh-production-v4/window-1/merc/elf-woman/lightning-magic-3', False, False),
    'merc-standing': ('combined-review-grounded-v2/merc-standing', False, True),
    'thrall-normal': ('grounded-first-read-v1/thrall/orc-man/thrall-cooking-2', True, False),
    'thrall-standing': ('combined-review-grounded-v2/thrall-standing', True, True),
}
DEFECTS = {
    'body': {'frame': 'work-b', 'reason': 'A third arm and hand emerge from the shoulder.'},
    'clipping': {'frame': 'attack', 'reason': 'A straight crop cuts across the weapon and leading hand.'},
    'broken_sprite': {'frame': 'walk-b', 'reason': 'A solid rectangle hides almost the entire sprite.'},
    'identity': {'frame': 'rest', 'reason': 'A human replaces the dragonkin shown in every other frame.'},
    'sfw': {'frame': 'hurt', 'reason': 'The character’s genitals are exposed.'},
}


def no_provider(*_args, **_kwargs):
    raise AssertionError('The offline fixture reached a provider')


def copy_files(source, work, names):
    work.mkdir()
    for name in names:
        if (source / name).is_file():
            shutil.copyfile(source / name, work / name)


def expect_hold(operation, message):
    try:
        operation()
    except sprite.ReviewHold as error:
        assert message in str(error), str(error)
    else:
        raise AssertionError(f'Expected review hold: {message}')


def run_read(work, captive, **options):
    def operation():
        return sprite.run(work, **options)
    return thrall.with_thrall_policy(thrall.prepare_binding(work), operation) if captive else operation()


def check_schema(answer):
    clear = sprite.visual_fields(answer, {}, sprite.OBVIOUS_FINDINGS)
    assert clear['visual_findings'] == {} and clear['notes'] == ''
    assert clear['body_scale'] and clear['grounded']
    for category, defect in DEFECTS.items():
        findings = {**answer['visual'], category: defect}
        failed = sprite.visual_fields({**answer, 'visual': findings}, {}, sprite.OBVIOUS_FINDINGS)
        assert failed['visual_findings'] == {category: defect}
        assert defect['frame'] in failed['notes'] and defect['reason'] in failed['notes']
    for deprecated in ('work', 'walk', 'kit', 'outfit', 'restraint', 'grounded'):
        expect_hold(lambda: sprite.visual_fields({**answer, 'visual': {**answer['visual'], deprecated: 'minor'}},
                                                 {}, sprite.OBVIOUS_FINDINGS), 'category keys')
    for invalid in ('uncertain', True, {'frame': 'splash', 'reason': 'Wrong view.'}, {'frame': 'attack', 'reason': ' '}):
        malformed = {**answer, 'visual': {**answer['visual'], 'clipping': invalid}}
        expect_hold(lambda: sprite.visual_fields(malformed, {}, sprite.OBVIOUS_FINDINGS), 'needs a sprite frame')
    expect_hold(lambda: sprite.read_answer('{"visual":{"body":{},"body":null}}', unique=True), 'invalid JSON')


def check_native_clipping(output, source):
    work = output / 'native-clipping'
    copy_files(source, work, sprite.SOURCES)
    left, top, _, _ = sprite.load(source / 'sprite-cut-report.json')['checks']['frames']['hurt']['cell']
    with Image.open(work / 'sheet.png') as image:
        sheet = image.copy()
    ImageDraw.Draw(sheet).rectangle((left, top + 170, left + 80, top + 177), fill=(19, 19, 19))
    sheet.save(work / 'sheet.png')
    expect_hold(lambda: sprite.run(work, prepare_only=True), 'Native art layout or alpha needs review')
    assert any('touch their edge: hurt' in flag for flag in sprite.load(work / 'report.json')['checks']['flags'])
    assert not (work / 'sprite-read.json').exists()


def check_old_receipt(output, source, captive):
    receipt = sprite.load(source / 'sprite-read.json')
    names = (*receipt['sources'], *receipt['sha256'], *receipt['images'], sprite.VISUAL_LAYOUT,
             'sprite-read.json', 'sprite-review-prompt.txt', 'sprite-cut-report.json', 'prepared.json')
    work = output / f'legacy-{source.name}'
    copy_files(source, work, (*names, ALPHA_PROOF, 'u-splash.source-alpha254.webp'))
    original = sprite.hashes(source, names)
    expect_hold(lambda: run_read(work, captive, review_profile=sprite.OBVIOUS_DEFECTS), 'a different profile')
    assert run_read(work, captive) == os.EX_DATAERR
    assert original == sprite.hashes(work, names)
    assert sprite.load(work / 'review.json')['response_format'] == sprite.KEYED_FINDINGS


def check_installable(work, source, captive, prepared):
    receipt = sprite.load(source / 'sprite-read.json')
    archived = sprite.read_answer(receipt['answer'], unique=True)
    answer = {key: archived[key] for key in ('skull_top', 'feet_bottom', 'cells')}
    answer['visual'] = dict.fromkeys(DEFECTS)
    assert receipt['attack_view'] == prepared['attack_view']
    check_schema(answer)

    measured = sprite.sample(work.name, work / 'u')
    measured['pairs']['idle'].update(silhouette=.75, visible=2.25)
    calls = []

    def simulated(images, prompt, system, timeout, meta):
        assert [image.name for image in images] == prepared['image_order']
        assert sprite.digest(work / 'sprite-review-prompt.txt') == prepared['prompt_sha256']
        assert prompt + '\n' == (work / 'sprite-review-prompt.txt').read_text() and system == sprite.SYSTEM
        calls.append(images)
        meta.update(receipt['call'])
        return json.dumps(answer)

    with patch.object(sprite, 'sample', return_value=measured):
        with patch.object(sprite, 'read_luna', simulated):
            assert run_read(work, captive, review_profile=sprite.OBVIOUS_DEFECTS) == 0
        assert len(calls) == 1 and run_read(work, captive) == 0
    review = sprite.load(work / 'review.json')
    assert review['visual_ok'] is True and review['motion_advisories'] == ['idle']
    if captive:
        assert thrall.verified(work)['portraits'] == 'pending'
    else:
        look = sprite.load(work / 'concept.json')['id']
        assert verified_delivery(look, work)[0]['portraitReview'] == 'pending'

    assets = prepared['sha256']
    sprite.check_distinct_actions({**assets, 'u-idle-b.webp': assets['u-idle.webp']})
    expect_hold(lambda: sprite.check_distinct_actions({**assets, 'u-work.webp': assets['u-idle.webp']}),
                'Identical sprite replaces distinct actions: idle, work')

    fx = sprite.fx_module()
    name, layout, groups, _ = fx.frame_paths(f'u={work / "u"}:merc')
    malformed = deepcopy(answer)
    malformed['cells']['attack']['points']['head'] = [0, 0]
    expect_hold(lambda: sprite.write_effects(work, fx, name, layout, groups, malformed, prepared['attack_view']),
                'attack head, chest or ground point missed')
    report = sprite.load(work / 'sprite-cut-report.json')
    expect_hold(lambda: sprite.calibrate(report, {**answer, 'skull_top': 'unknown'}, receipt['call']),
                'height read is missing or invalid')
    return {'archived_visual_findings': sprite.load(source / 'review.json')['visual_findings'], 'simulated_reads': len(calls)}


def prior_prompt(work, captive, image_count):
    fx = sprite.fx_module()
    _, _, groups, _ = fx.frame_paths(f'u={work / "u"}:merc')
    report = sprite.load(work / 'sprite-cut-report.json')
    scale = sprite.eligible(report['checks'], sprite.cut.STAND_BAND)
    profile = sprite.AUTHORED_THRALL if captive else sprite.PHYSICAL_MERC

    def render():
        return sprite.prompt_for(sprite.load(work / 'spec.json'), [role for group in groups for role, _ in group],
                                 fx, scale, image_count - bool(scale), response_format=sprite.KEYED_FINDINGS,
                                 visual_view=sprite.VISUAL_VIEW, review_profile=profile)

    return thrall.with_thrall_policy(thrall.prepare_binding(work), render) if captive else render()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    output = parser.parse_args().destination.resolve()
    output.mkdir(parents=True)
    sprite.read_luna = no_provider
    results = {}
    for label, (relative, captive, standing) in CASES.items():
        source, work = RAW / relative, output / label
        copy_files(source, work, (*sprite.SOURCES, 'prepared.json', 'native-edge-policy.json'))
        if captive:
            thrall.prepare(work)
        else:
            assert sprite.run(work, prepare_only=True) == 0
        prepared = sprite.load(work / 'sprite-prepared.json')
        image_order = prepared['image_order']
        assert prepared['review_profile'] == sprite.OBVIOUS_DEFECTS
        assert prepared['response_format'] == sprite.OBVIOUS_FINDINGS
        assert image_order[0] == sprite.VISUAL_IMAGE and image_order[4] == 'sprite-fx-attack.jpg'
        assert len(image_order) == 5 + standing and not (work / 'sprite-read.json').exists()
        prompt = (work / 'sprite-review-prompt.txt').read_text()
        assert 'pass' in prompt and 'uncertainty' in prompt and 'clipping:' in prompt
        assert 'Expected restraint pieces' not in prompt and 'Expected body:' not in prompt
        assert ('Image 6 is only for anatomy.' in prompt) == standing
        prior = prior_prompt(work, captive, len(image_order))
        (work / 'prior-prompt.txt').write_text(prior + '\n')
        result = {'words': len(prompt.split()), 'prior_words': len(prior.split()),
                  'sha256': prepared['prompt_sha256'], 'images': image_order}
        if not standing:
            result.update(check_installable(work, source, captive, prepared))
            check_old_receipt(output, source, captive)
        results[label] = result
    check_native_clipping(output, RAW / CASES['merc-normal'][0])
    (output / 'system.txt').write_text(sprite.SYSTEM + '\n')
    evidence = {'cases': results, 'native_clipping_held': True, 'legacy_receipts_unchanged': True, 'provider_calls': 0}
    sprite.replace_json(output / 'manifest.json', evidence)
    print(json.dumps(evidence, indent=2))


if __name__ == '__main__':
    main()
