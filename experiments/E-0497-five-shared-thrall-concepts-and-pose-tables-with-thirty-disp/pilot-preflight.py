"""Exercise the real cutter, parsed evidence and exact-gate path without provider calls."""
import argparse
import json
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import shutil
import sys
from tempfile import TemporaryDirectory

import numpy as np

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
sys.path.insert(0, str(REPO / 'v6/tools/thrall-looks'))

import thrall_review as review

FIXTURE_ID = 'westerner-man/draconic-2'
ORIGINAL = next((REPO / 'experiments').glob('E-0488-*')) / 'raw/e0487-v1' / FIXTURE_ID
PRIOR_READ = (next((REPO / 'experiments').glob('E-0492-*')) / 'raw/recovery-v1'
              / FIXTURE_ID / 'sprite-read.json')


def render_review_previews(works, destination):
    destination.mkdir()
    fx = review.sprite.fx_module()
    _, _, groups, _ = fx.frame_paths(f'u={ORIGINAL / "u"}:merc')
    roles = [role for group in groups for role, _ in group]
    variants = {'normal': {}, 'standing-scale': {'idle-b': 111}}
    words = {}
    for work in works:
        concept = review.prepare_binding(work)
        spec = review.load(work / 'spec.json')
        out = destination / concept['id']
        out.mkdir(parents=True)
        words[concept['id']] = {}
        for name, cases in variants.items():
            args = (spec, roles, fx, cases, 2 + len(groups))
            original = review.sprite.prompt_for(*args)
            prompt = review.with_thrall_policy(concept, lambda: review.sprite.prompt_for(*args))
            counts = {'merc': len(original.split()), 'thrall': len(prompt.split())}
            assert counts['thrall'] <= counts['merc']
            assert 'restraint (expected worn gear' in prompt and 'effect_free (physical pose' in prompt
            (out / f'{name}.txt').write_text(prompt + '\n')
            words[concept['id']][name] = counts
    (destination / 'system.txt').write_text(review.sprite.SYSTEM + '\n')
    review.replace_json(destination / 'words.json', words)
    return words


def gallery_fixture(root):
    module = spec_from_file_location('pilot_gallery', HERE / 'pilot-gallery.py')
    gallery = module_from_spec(module)
    module.loader.exec_module(gallery)
    run = root / 'run'
    run.mkdir()
    gallery.pilot.RUN = run
    plan = {'groups': {}, 'stock': {}, 'stock_sha256': {}}
    for group in gallery.pilot.GROUPS:
        keys = [f'{group}-{slot}' for slot in range(1, 6)]
        plan['groups'][group] = {'looks': keys, 'dispositions': {f'Fixture {i}': keys[i % 5] for i in range(30)}}
        for key in keys:
            look = {'name': key, 'concept': 'Fixture', 'restraint': {'worn': 'Stock reference'}}
            if key == keys[0]:
                plan['stock'][key] = {**look, 'legacyKey': group}
                plan['stock_sha256'][key] = gallery.pilot.hashes(
                    REPO, [f'v5/public/img/units/{group}-{role}.webp' for role in gallery.ROLES])
            else:
                work = run / key
                work.mkdir(parents=True)
                review.replace_json(work / 'concept.json', look)
    review.replace_json(run / 'plan.json', plan)
    review.replace_json(run / 'finished.json', {'planned': 8, 'requests': {'splash': 0, 'sheet': 0},
                                              'luna_receipts': 0, 'stock': 2, 'results': {'unstarted': 8}})
    for phase in ('before', 'after'):
        review.replace_json(run / f'quota-{phase}.json', {'resets_at': 1, 'used_percent': 0})
    output = root / 'gallery'
    gallery.build(output)
    page = (output / 'index.html').read_text()
    assert page.count('<section>') == 2 and page.count('<article>') == 10 and page.count('<tr>') == 62
    assert len(list((output / 'images').iterdir())) == 12


def run_fixture(work, prompts):
    for name in (*review.PREPARED, 'splash.png', 'sheet.png'):
        shutil.copyfile(ORIGINAL / name, work / name)
    concept = review.load(work / 'concept.json')
    concept.update(id=FIXTURE_ID, origin='new', restraint={'weight': 'none', 'worn': ''})
    review.replace_json(work / 'concept.json', concept)
    review.replace_json(work / 'prepared.json', {'id': FIXTURE_ID, 'sha256': review.sprite.hashes(work, review.PREPARED)})
    native_hashes = review.sprite.hashes(work, ('splash.png', 'sheet.png'))
    counts = render_review_previews([work], prompts)[FIXTURE_ID]

    def unexpected_read(*_, **__):
        raise AssertionError('Offline code gate called a provider')

    review.sprite.read_luna = unexpected_read
    evidence = review.prepare(work)
    assert evidence == json.loads(json.dumps(evidence)) == review.check_code_evidence(work)
    assert evidence['alpha_derivation']
    assert native_hashes == review.sprite.hashes(work, native_hashes)
    proof = review.load(work / review.ALPHA_PROOF)
    original = review.rgba(work / 'u-splash.source-alpha254.webp').copy()
    original[..., 3][original[..., 3] == 254] = 255
    assert np.array_equal(original, review.rgba(work / 'u-splash.webp'))
    assert proof['unchanged_exports'] == review.sprite.hashes(work, proof['unchanged_exports'])

    # The recorded archive answer drives the actual downstream review code.
    # The two thrall-specific booleans are fixture values.
    receipt = review.load(PRIOR_READ)
    answer = review.sprite.cut.first_json(receipt['answer'])
    answer.update(restraint=True, effect_free=True)
    calls = []

    def archived_read(images, prompt, system, timeout, meta):
        assert 'Expected captive gear: unbound.' in prompt
        assert 'restraint (expected worn gear' in prompt and 'effect_free (physical pose' in prompt
        assert len(prompt.split()) == counts['normal']['thrall']
        calls.append([path.name for path in images])
        meta.update(receipt['call'])
        return json.dumps(answer)

    review.sprite.read_luna = archived_read
    outcome = review.with_thrall_policy(review.prepare_binding(work), lambda: review.sprite.run(work))
    assert outcome == 0 and len(calls) == 1
    assert evidence == review.check_code_evidence(work)
    delivery = review.verified(work)
    exported = sum(name.endswith('.webp') for name in delivery['sha256'])
    assert exported == 19 and delivery['portraits'] == 'pending'

    review.sprite.read_luna = unexpected_read
    assert review.with_thrall_policy(review.prepare_binding(work), lambda: review.sprite.run(work)) == 0
    path = work / 'sprite-cut-report.json'
    report = review.load(path)
    report['height_cm'] += 1
    review.replace_json(path, report)
    try:
        review.check_code_evidence(work)
    except ValueError as error:
        assert 'evidence changed' in str(error)
    else:
        raise AssertionError('Changed numerical evidence was admitted')
    return {'fixture': FIXTURE_ID, 'native_source_bytes_retained': True, 'decoded_rgba_exact': True,
            'splash_alpha_pixels_changed': proof['pixels_changed'], 'unchanged_other_exports': 18,
            'actual_serialized_evidence_checked': True, 'altered_number_rejected': True,
            'verified_export_count': exported, 'review_boards': len(calls[0]),
            'review_calls_simulated': len(calls), 'provider_calls': 0, 'review_prompt_words': counts}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--prompt-output', type=Path, help='Save the rendered review prompt variants in a fresh directory')
    parser.add_argument('--pilot-plan', type=Path, help='Render review previews for frozen pilot specs instead of the fixture')
    args = parser.parse_args()
    if args.pilot_plan:
        if not args.prompt_output:
            parser.error('--pilot-plan requires --prompt-output.')
        plan = review.load(args.pilot_plan)
        works = [args.pilot_plan.parent / key for key in plan['fresh']]
        print(json.dumps(render_review_previews(works, args.prompt_output), indent=2))
    else:
        with TemporaryDirectory(prefix='airaider-thrall-preflight-') as folder:
            root = Path(folder)
            evidence = run_fixture(root, args.prompt_output or root / 'prompts')
            gallery_fixture(root)
            print(json.dumps({**evidence, 'gallery_fixture': '2 stock sets, 10 statuses, 60 mapping rows'}, indent=2))
