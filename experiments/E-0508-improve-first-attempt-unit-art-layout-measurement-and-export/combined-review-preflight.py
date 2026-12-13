"""Reproduce the four combined review variants and regression checks without provider calls."""

import argparse
import json
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

import numpy as np

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.dont_write_bytecode = True
sys.path[:0] = [str(REPO / 'v6/tools' / owner) for owner in ('merc-looks', 'thrall-looks')]
import sprite_review as sprite
import thrall_review as thrall
from alpha_export import ALPHA_PROOF, EXPORTS, ORIGINAL, rgba, validate_with_alpha

EXPERIMENTS = HERE.parent
MERC = next(EXPERIMENTS.glob('E-0505-*')) / 'raw/vignette-v2-fair/window-1'
THRALL = next(EXPERIMENTS.glob('E-0506-*')) / 'raw/vignette-v2'
FIRST_PILOT = HERE / 'raw/first-attempt-pilot-v1'
FIRST_CROPPED = HERE / 'raw/combined-review-v5'
KEYED_PILOT = HERE / 'raw/first-attempt-pilot-v2-r3'
FIRST_KEYED = HERE / 'raw/combined-review-keyed-v1'
CASES = {
    'merc-normal': (MERC / 'catkin-man/two-handed-graceful-3', False, False),
    'merc-standing': (MERC / 'wolfkin-man/single-weapon-3', False, True),
    'thrall-normal': (THRALL / 'catkin-man/thrall-artistry-1', True, False),
    'thrall-standing': (THRALL / 'catkin-man/thrall-animal-handling-2', True, True),
}
ALPHA_CASES = {
    MERC / 'catkin-woman/frost-magic-3': 28,
    MERC / 'northerner-woman/crossbow-3': 3,
    THRALL / 'elf-woman/thrall-animal-handling-2': 5,
    THRALL / 'westerner-man/thrall-alchemy-2': 8,
}


def no_provider(*_args, **_kwargs):
    raise AssertionError('Offline preflight attempted a provider read')


def copy_files(source, target, names):
    target.mkdir()
    for name in names:
        shutil.copyfile(source / name, target / name)


def render(destination):
    captures = {}
    for label, (source, captive, scale) in CASES.items():
        work = destination / label
        copy_files(source, work, (*sprite.SOURCES, 'prepared.json'))
        if captive:
            thrall.prepare(work, sprite.AUTHORED_THRALL)
        else:
            sprite.run(work, prepare_only=True, review_profile=sprite.PHYSICAL_MERC)
        before = source / 'sprite-review-prompt.txt'
        after = work / 'sprite-review-prompt.txt'
        shutil.copyfile(before, work / 'before.txt')
        old = sprite.load(source / 'sprite-read.json')
        assert old['prompt_sha256'] == sprite.digest(before)
        assert old['images'] == sprite.hashes(source, old['images'])
        prepared = sprite.load(work / 'sprite-prepared.json')
        images = prepared['image_order']
        assert prepared['view_format'] == 'cropped-attack-v1'
        assert prepared['response_format'] == sprite.KEYED_FINDINGS
        assert prepared['visual_view'] == sprite.VISUAL_VIEW and images[0] == sprite.VISUAL_IMAGE
        assert prepared['visual_layout_sha256'] == sprite.digest(work / sprite.VISUAL_LAYOUT)
        assert images[4] == 'sprite-fx-attack.jpg' and len(images) == 5 + scale
        assert not (work / 'sprite-read.json').exists()

        # Legacy reads retain the exact prompt and image numbering they used.
        fx = sprite.fx_module()
        name, layout, groups, _ = fx.frame_paths(f'u={work / "u"}:merc')
        report = sprite.load(source / 'sprite-cut-report.json')
        scale_cases = sprite.eligible(report['checks'], sprite.cut.STAND_BAND)
        roles = [role for group in groups for role, _ in group]
        def legacy():
            return sprite.prompt_for(sprite.load(work / 'spec.json'), roles, fx,
                                     scale_cases, 2 + len(groups), view_format=None)
        archived = thrall.with_thrall_policy(thrall.prepare_binding(work), legacy) if captive else legacy()
        assert archived + '\n' == before.read_text(), label

        def cropped_booleans():
            return sprite.prompt_for(sprite.load(work / 'spec.json'), roles, fx,
                                     scale_cases, 3 + len(groups), view_format=sprite.ATTACK_VIEW)
        cropped = thrall.with_thrall_policy(thrall.prepare_binding(work), cropped_booleans) if captive else cropped_booleans()
        first_cropped = FIRST_CROPPED / label / 'sprite-review-prompt.txt'
        assert cropped + '\n' == first_cropped.read_text(), label
        shutil.copyfile(first_cropped, work / 'before-keyed.txt')

        def keyed():
            return sprite.prompt_for(sprite.load(work / 'spec.json'), roles, fx, scale_cases,
                                     3 + len(groups), response_format=sprite.KEYED_FINDINGS)
        keyed_text = thrall.with_thrall_policy(thrall.prepare_binding(work), keyed) if captive else keyed()
        first_keyed = FIRST_KEYED / label / 'sprite-review-prompt.txt'
        assert keyed_text + '\n' == first_keyed.read_text(), label
        shutil.copyfile(first_keyed, work / 'before-grounded.txt')

        captures[label] = {
            'id': '/'.join(source.parts[-2:]), 'words_before': len(before.read_text().split()),
            'words_after': prepared['word_count'], 'attack_view': prepared['attack_view'],
            'words_before_keyed': len(cropped.split()), 'before_keyed_sha256': sprite.digest(first_cropped),
            'words_before_grounded': len(keyed_text.split()), 'before_grounded_sha256': sprite.digest(first_keyed),
            'before_sha256': sprite.digest(before), 'after_sha256': sprite.digest(after),
            'system_words': len(prepared['system'].split()), 'images_sha256': prepared['images'],
            'image_order': images, 'visual_layout_sha256': prepared['visual_layout_sha256'],
        }
    return captures


def saved_alpha():
    cases = {}
    for source, count in ALPHA_CASES.items():
        with TemporaryDirectory(prefix='e0508-alpha-proof-') as temporary:
            work = Path(temporary) / 'sample'
            files = ('splash.png', *EXPORTS)
            frozen = sprite.hashes(source, files)
            copy_files(source, work, files)
            validate_with_alpha(work / 'u')
            proof = sprite.load(work / ALPHA_PROOF)
            previous = rgba(work / ORIGINAL).copy()
            expected = previous.copy()
            expected[..., 3][expected[..., 3] == 254] = 255
            assert np.array_equal(expected, rgba(work / 'u-splash.webp'))
            assert proof['pixels_changed'] == count
            assert frozen == sprite.hashes(source, files)
            assert proof['unchanged_exports'] == sprite.hashes(work, proof['unchanged_exports'])
            assert sprite.digest(work / 'splash.png') == frozen['splash.png']
            cases['/'.join(source.parts[-2:])] = count
    return cases


def replay_legacy_reads():
    with TemporaryDirectory(prefix='e0508-legacy-read-') as temporary:
        cases = (CASES['merc-normal'][0], FIRST_PILOT / 'merc/catkin-man/lightning-magic-4',
                 KEYED_PILOT / 'merc/northerner-woman/weapon-and-shield-4')
        expected = ((None, None), (sprite.ATTACK_VIEW, None), (sprite.ATTACK_VIEW, sprite.KEYED_FINDINGS))
        for source, (view, response) in zip(cases, expected, strict=True):
            receipt = sprite.load(source / 'sprite-read.json')
            assert receipt.get('view_format') == view and receipt.get('response_format') == response
            assert receipt.get('visual_view') is None
            work = Path(temporary) / source.name
            names = (*sprite.SOURCES, *receipt['sha256'], *receipt['images'],
                     'sprite-read.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt')
            copy_files(source, work, names)
            assert sprite.run(work) == 0
            assert sprite.hashes(work, names) == sprite.hashes(source, names)


def to_crop(x, y, view):
    (left, top, right, bottom), (width, height) = view
    return [(x * width / 10 - left) * 10 / (right - left - 1),
            (y * height / 10 - top) * 10 / (bottom - top - 1)]


def replay_one_read(destination):
    work = destination / 'thrall-normal'
    source = CASES['thrall-normal'][0]
    receipt = sprite.load(source / 'sprite-read.json')
    answer = sprite.read_answer(receipt['answer'])
    saved = sprite.load(work / 'sprite-prepared.json')
    view = saved['attack_view']
    attack = answer['cells']['attack']
    assert attack['sources'] == []
    for name, point in attack['points'].items():
        attack['points'][name] = to_crop(*point, view)
    for item in attack['items']:
        item.pop('glow', None)
        # The original fixture's optional focus swing is outside the crop and
        # unused by the FX system. Keep the real grip and release coordinates.
        item.pop('swing', None)
        for name in sprite.ITEM_POINTS:
            if name in item:
                item[name] = to_crop(*item[name], view)
    assert all(answer[field] is True for field in (*sprite.FIELDS, 'restraint', 'effect_free'))
    fields = (*sprite.FIELDS, 'restraint', 'effect_free')
    answer['visual'] = dict.fromkeys(field for field in fields if answer.pop(field) is True)
    answer.pop('notes', None)
    old = sprite.read_answer(receipt['answer'])['cells']['attack']['points']
    restored = sprite.attack_coordinates(sprite.fractions(attack), view)
    for name, coordinates in old.items():
        assert np.allclose(restored['points'][name], np.array(coordinates) / 10)
    endpoint = sprite.attack_coordinates(sprite.fractions({
        'points': {'head': [0, 0], 'ground': [10, 10]}, 'items': [], 'sources': [],
    }), view)['points']['ground']
    assert np.allclose(endpoint, [(view[0][2] - 1) / view[1][0], (view[0][3] - 1) / view[1][1]])
    calls = []
    def simulated(images, prompt, system, timeout, meta):
        assert [path.name for path in images] == saved['image_order']
        calls.append(sprite.hashes(work, [path.name for path in images]))
        assert calls[0] == saved['images']
        assert 'Image 5 shows attack alone.' in prompt and system == sprite.SYSTEM
        assert 'top-level "visual" object' in prompt
        meta.update(receipt['call'])
        return json.dumps(answer) + '}'
    sprite.read_luna = simulated
    try:
        assert thrall.with_thrall_policy(thrall.prepare_binding(work), lambda: sprite.run(work)) == 0
        assert thrall.verified(work)['portraits'] == 'pending'
        assert thrall.verified(work)['look'] == 'catkin-man/thrall-artistry-1'
    finally:
        sprite.read_luna = no_provider
    assert len(calls) == 1
    assert thrall.with_thrall_policy(thrall.prepare_binding(work), lambda: sprite.run(work)) == 0
    assert len(calls) == 1
    sidecar = work / sprite.VISUAL_LAYOUT
    original = sidecar.read_bytes()
    try:
        sidecar.write_bytes(original + b'\n')
        try:
            thrall.with_thrall_policy(thrall.prepare_binding(work), lambda: sprite.run(work))
        except sprite.ReviewHold as error:
            assert 'clean sprite image or layout bytes changed' in str(error)
        else:
            raise AssertionError('Modified clean view evidence was admitted')
    finally:
        sidecar.write_bytes(original)


def restraint_scope(destination):
    cases = {
        'light': (KEYED_PILOT / 'thrall/westerner-man/thrall-cooking-2',
                  'a pair of unlinked cuffs of tan rawhide'),
        'middle': (KEYED_PILOT / 'thrall/catkin-woman/thrall-mining-3',
                   'separate iron wrist manacles'),
    }
    result = {}
    for name, (source, structural) in cases.items():
        concept = thrall.prepare_binding(source)
        spec = sprite.load(source / 'spec.json')
        fx = sprite.fx_module()
        _, _, groups, _ = fx.frame_paths(f'u={source / "u"}:merc')
        roles = [role for group in groups for role, _ in group]
        report = sprite.load(source / 'sprite-cut-report.json')
        scale_cases = sprite.eligible(report['checks'], sprite.cut.STAND_BAND)
        def prompt():
            return sprite.prompt_for(spec, roles, fx, scale_cases, 5,
                                     response_format=sprite.KEYED_FINDINGS, visual_view=sprite.VISUAL_VIEW)
        text = thrall.with_thrall_policy(concept, prompt)
        expected = text.splitlines()[0]
        assert structural in expected and 'tied with cord' not in expected and 'saddle stitching' not in expected
        assert spec['gear'] in text
        assert 'Small ties, stitching and grain may be indistinct' in text
        assert 'placement, links and signature' in text and 'floor attachment only in rest' in text
        path = destination / f'{name}-restraint.txt'
        path.write_text(text + '\n')
        result[name] = {'expectation': expected, 'sha256': sprite.digest(path), 'word_count': len(text.split())}
    return result


def reject_contradictions():
    work = FIRST_PILOT / 'merc/orc-man/weapon-and-shield-4'
    old = sprite.read_answer(sprite.load(work / 'sprite-read.json')['answer'])
    assert all(old[field] is True for field in sprite.FIELDS) and 'lack their paired distinct motions' in old['notes']
    visual = dict.fromkeys(sprite.FIELDS)
    answer = {'visual': visual, **{name: old[name] for name in ('skull_top', 'feet_bottom', 'cells')}}
    visual.update(idle='Idle A/B lack distinct motions.', work='Work A/B lack distinct motions.')
    modern = sprite.visual_fields(answer, {}, sprite.KEYED_FINDINGS)
    assert modern['idle'] is False and modern['work'] is False
    assert modern['notes'] == 'idle: Idle A/B lack distinct motions.; work: Work A/B lack distinct motions.'
    for illegal in (old, {**answer, 'notes': old['notes']}, {**answer, 'idle': True},
                    {**answer, 'visual': {'idle': False}}, {**answer, 'visual': {**visual, 'idle': ' '}}):
        try:
            sprite.visual_fields(illegal, {}, sprite.KEYED_FINDINGS)
        except sprite.ReviewHold:
            pass
        else:
            raise AssertionError('Invalid or contradictory findings admitted')
    try:
        sprite.read_answer('{"visual":{"idle":"same pose","idle":null}}', unique=True)
    except sprite.ReviewHold:
        pass
    else:
        raise AssertionError('Duplicate category can overwrite a defect')

    work = FIRST_PILOT / 'thrall/westerner-man/thrall-melee-2'
    old = sprite.read_answer(sprite.load(work / 'sprite-read.json')['answer'])
    assert old['restraint'] is True and 'no painted effects or obvious worn restraints' in old['notes']
    visual = dict.fromkeys((*sprite.FIELDS, 'restraint', 'effect_free'))
    visual['restraint'] = 'Uncertain: rawhide cuffs are not clear.'
    answer = {'visual': visual, **{name: old[name] for name in ('skull_top', 'feet_bottom', 'cells', 'anatomy')}}
    scale_cases = sprite.eligible(sprite.load(work / 'sprite-cut-report.json')['checks'], sprite.cut.STAND_BAND)
    report = thrall.with_thrall_policy(thrall.prepare_binding(work),
                                      lambda: sprite.visual_fields(answer, scale_cases, sprite.KEYED_FINDINGS))
    assert report['restraint'] is False and report['effect_free'] is True
    assert not sprite.decision(answer, scale_cases, sprite.cut.STAND_BAND)['accepted']


def reject_misses():
    fx = sprite.fx_module()
    work = MERC / 'catkin-woman/single-weapon-3'
    saved = sprite.read_answer(sprite.load(work / 'sprite-read.json')['answer'])['cells']['attack']
    frame, issues = fx.check('attack', work / 'u-attack.webp', sprite.fractions(saved))
    assert 'attack: blade tip off the figure' in issues and not frame['items'][0]['ok']
    for sample in ('{"a":', '{"a":true} {"b":0}', '{"a":true} commentary', '{"error":"No reliable measurements"}'):
        try:
            sprite.read_answer(sample)
        except sprite.ReviewHold:
            pass
        else:
            raise AssertionError(f'Malformed response accepted: {sample}')
    assert sprite.read_answer('{"a":true}}') == {'a': True}


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('destination', type=Path)
    folder = args.parse_args().destination.resolve()
    folder.mkdir(parents=True)
    sprite.read_luna = no_provider
    captures = render(folder)
    cases = saved_alpha()
    reject_misses()
    reject_contradictions()
    replay_one_read(folder)
    replay_legacy_reads()
    restraints = restraint_scope(folder)
    (folder / 'system.txt').write_text(sprite.SYSTEM + '\n')
    evidence = {'captures': captures, 'alpha_only_pixels': cases, 'normalization_replayed': True,
                'legacy_prompts_byte_exact': True, 'legacy_receipt_reused': True,
                'restraint_scope': restraints,
                'keyed_findings_blocks_contradiction': True, 'combined_reads_simulated': 1, 'provider_calls': 0}
    sprite.replace_json(folder / 'manifest.json', evidence)
    print(json.dumps(evidence, indent=2))


if __name__ == '__main__':
    main()
