"""Exercise the authored thrall review scope on the two retained native pairs."""

import argparse
from copy import deepcopy
import json
from pathlib import Path
import shutil
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / 'v6/tools/thrall-looks'))

import thrall_review as thrall

sprite = thrall.sprite
SOURCE = HERE / 'raw/grounded-first-read-v1/thrall'
LOOKS = ('orc-man/thrall-cooking-2', 'elf-woman/thrall-alchemy-3')


def no_provider(*_args, **_kwargs):
    raise AssertionError('Authored review check attempted a provider call')


def render(work, spec, options):
    fx = sprite.fx_module()
    _, _, groups, _ = fx.frame_paths(f'u={work / "u"}:merc')
    roles = [role for group in groups for role, _ in group]
    return thrall.with_thrall_policy(thrall.prepare_binding(work), lambda: sprite.prompt_for(
        spec, roles, fx, {}, 5, response_format=sprite.KEYED_FINDINGS,
        visual_view=sprite.VISUAL_VIEW, **options)) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('destination', type=Path)
    destination = parser.parse_args().destination.resolve()
    destination.mkdir(parents=True)
    sprite.read_luna = no_provider
    cases = {}
    for look in LOOKS:
        source, work = SOURCE / look, destination / look
        work.mkdir(parents=True)
        for name in (*sprite.SOURCES, 'prepared.json', 'native-edge-policy.json'):
            shutil.copyfile(source / name, work / name)
        evidence = thrall.prepare(work, sprite.AUTHORED_THRALL)
        prepared = sprite.load(work / 'sprite-prepared.json')
        assert prepared['review_profile'] == sprite.AUTHORED_THRALL
        assert prepared['image_order'][0] == sprite.VISUAL_IMAGE and len(prepared['image_order']) == 5
        assert evidence == thrall.prepare(work)
        spec = sprite.load(work / 'spec.json')
        old = (source / 'sprite-review-prompt.txt').read_text()
        assert old == render(work, spec, {})
        fresh = (work / 'sprite-review-prompt.txt').read_text()
        assert fresh == render(work, spec, {'review_profile': sprite.AUTHORED_THRALL})
        assert 'Floor tether: none.' in fresh and spec['gear'] in fresh
        assert f'Authored attack: {spec["poses"]["attack"]}.' in fresh
        assert 'expected combat gear in action' not in fresh
        tethered = deepcopy(spec)
        tethered['poses']['rest']['b'] += ' with the chain clipped into a floor ring'
        hypothetical = render(work, tethered, {'review_profile': sprite.AUTHORED_THRALL})
        assert hypothetical == fresh.replace('Floor tether: none.', 'Floor tether: Rest B.')
        assert not (work / 'sprite-read.json').exists()
        cases[look] = {'before_words': len(old.split()), 'after_words': len(fresh.split()),
                       'before_sha256': sprite.digest(source / 'sprite-review-prompt.txt'),
                       'after_sha256': prepared['prompt_sha256'], 'attachments': prepared['image_order']}
        (work / 'before.txt').write_text(old)
    result = {'cases': cases, 'profile': sprite.AUTHORED_THRALL, 'provider_calls': 0,
              'legacy_prompts_exact': True, 'rest_b_condition_checked': True}
    sprite.replace_json(destination / 'manifest.json', result)
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
