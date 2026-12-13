"""Capture the prospective merc physical review on existing normal and standing fixtures."""

import argparse
import json
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / 'v6/tools/merc-looks'))

import sprite_review as sprite

CASES = {
    'normal': HERE / 'raw/fresh-production-v4/window-1/merc/elf-woman/lightning-magic-3',
    'standing': HERE / 'raw/combined-review-grounded-v2/merc-standing',
}


def no_provider(*_args, **_kwargs):
    raise AssertionError('Merc review preflight attempted a provider call')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    destination = parser.parse_args().destination.resolve()
    destination.mkdir(parents=True)
    sprite.read_luna = no_provider
    fx = sprite.fx_module()
    captures = {}
    for label, source in CASES.items():
        work = destination / label
        work.mkdir()
        names = list(sprite.SOURCES)
        if (source / 'native-edge-policy.json').is_file():
            names += ['native-edge-policy.json']
        for name in names:
            shutil.copyfile(source / name, work / name)
        assert sprite.run(work, prepare_only=True, review_profile=sprite.PHYSICAL_MERC) == 0
        staged = sprite.load(work / 'sprite-prepared.json')
        assert staged['review_profile'] == sprite.PHYSICAL_MERC
        assert staged['image_order'][0] == sprite.VISUAL_IMAGE
        assert len(staged['image_order']) == (6 if label == 'standing' else 5)
        assert not (work / 'sprite-read.json').exists()

        report = sprite.load(work / 'sprite-cut-report.json')
        scale = sprite.eligible(report['checks'], sprite.cut.STAND_BAND)
        _, _, groups, _ = fx.frame_paths(f'u={work / "u"}:merc')
        roles = [role for group in groups for role, _ in group]
        spec = sprite.load(work / 'spec.json')
        old = (source / 'sprite-review-prompt.txt').read_text()
        new = (work / 'sprite-review-prompt.txt').read_text()

        def render(profile):
            return sprite.prompt_for(spec, roles, fx, scale, 5, response_format=sprite.KEYED_FINDINGS,
                                     visual_view=sprite.VISUAL_VIEW, review_profile=profile) + '\n'

        assert old == render(None) and new == render(sprite.PHYSICAL_MERC)
        assert 'walk (distinct right-facing A/B strides)' in new and 'The game adds luminous effects.' in new
        assert 'kit (authored physical weapon, tool or body strike in action.' in new
        assert 'outfit (coherent opaque clothing.' in new
        (work / 'before.txt').write_text(old)
        captures[label] = {'before_words': len(old.split()), 'after_words': len(new.split()),
                           'before_sha256': sprite.digest(source / 'sprite-review-prompt.txt'),
                           'after_sha256': staged['prompt_sha256'], 'image_order': staged['image_order']}
    result = {'profile': sprite.PHYSICAL_MERC, 'captures': captures, 'legacy_prompts_exact': True, 'provider_calls': 0}
    sprite.replace_json(destination / 'manifest.json', result)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
