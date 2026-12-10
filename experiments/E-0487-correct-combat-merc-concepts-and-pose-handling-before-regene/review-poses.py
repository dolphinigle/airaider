"""Independent final-prompt review for the E-0487 combat corrections."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RAW = HERE / 'raw'
PRODUCTION = next((ROOT / 'experiments').glob('E-0450-*')) / 'raw/draws'
PILOT = next((ROOT / 'experiments').glob('E-0483-*')) / 'raw'
EXAMPLES = (
    'elf-man/unorthodox-ranged-2', 'northerner-man/unorthodox-ranged-2',
    'northerner-man/unorthodox-ranged-6', 'northerner-man/bow-4', 'northerner-man/throwing-3',
    'northerner-man/unorthodox-ranged-3', 'northerner-man/lightning-magic-6',
    'northerner-man/unorthodox-spirit-6', 'dragonkin-woman/firearm-5',
)


def sha(path):
    return sha256(path.read_bytes()).hexdigest()


def rows(phase):
    with (RAW / f'pose-{phase}.jsonl').open() as source:
        return {row['id']: row for row in map(json.loads, source)}


def style(text):
    return [line for line in text.splitlines()
            if line.startswith(('Style:', 'Rendering:', 'Sharpness:', 'Ink and paint:', 'Background:'))]


def main():
    old, new = rows('before'), rows('after')
    assert old.keys() == new.keys() and len(new) == 3024
    scopes, retained, checked_kit, samples, blockers = Counter(), Counter(), Counter(), {}, {}
    for look_id, row in new.items():
        prior = old[look_id]
        assert row['stock'] == prior['stock']
        if row['stock']:
            continue
        for before, after in zip(prior['retained'], row['retained'], strict=True):
            assert (before['label'], before['native']) == (after['label'], after['native'])
            archive = PRODUCTION if after['label'] == 'E-0450' else PILOT
            for role, expected in after['receipt'].items():
                prompt = archive / look_id / f'{role}-prompt.txt'
                assert (sha(prompt) if prompt.exists() else None) == expected, (look_id, role)
            retained[after['label']] += 1
        splash, sheet = row['prompts']['splash'], row['prompts']['sheet']
        assert style(splash) == style(prior['prompts']['splash'])
        assert style(sheet) == style(prior['prompts']['sheet'])
        assert 'painted shading layered over the cel shadows' in splash and 'Ink and paint:' not in splash
        assert splash.splitlines()[-1].startswith('Background: fully transparent')
        assert sum(line.startswith('Ink and paint:') for line in sheet.splitlines()) == 1
        assert sheet.splitlines()[-1].startswith("Background: every cell's background is one plain, flat, pure magenta")
        effects = next(line for line in sheet.splitlines() if line.startswith('Effects:'))
        prior_effects = next(line for line in prior['prompts']['sheet'].splitlines() if line.startswith('Effects:'))
        assert effects.startswith('Effects: every cell shows the character with their named gear and materials.')
        assert effects.split('Draw no ', 1)[1] == prior_effects.split('Draw no ', 1)[1]
        assert 'attacks are shown by the pose and the weapon alone' in effects
        assert all('mature adult' in prompt.lower() for prompt in (splash, sheet))
        assert 'Ground the supporting feet, knees, seat or objects on the cell baseline. Lifted feet stay clear.' in sheet
        assert 'the acting limb or tool visibly moves, supported gear stays steady' in sheet
        assert 'including worn pouches' in sheet
        assert row['poses']['work']['a'] != row['poses']['work']['b']

        scopes['both' if splash != prior['prompts']['splash']
               else 'sheet_only' if sheet != prior['prompts']['sheet'] else 'same'] += 1
        poses = row['poses']
        launcher_carry = json.dumps([poses['leisure'], poses['rest'], poses['work']['pose']])
        if re.search(r'(?:shoulder tube|long reed blowpipe|long slingstaff)[^.;]{0,100}secured at the hip', launcher_carry):
            blockers.setdefault('long_launcher_at_hip', []).append(look_id)
        if row['skill'] == 'ranged' and 'one piece of' in poses['windup']:
            blockers.setdefault('ranged_kit_described_as_pieces', []).append(look_id)
        checked_kit['staff_sling'] += int('slingstaff' in row['primary'])
        checked_kit['bolas'] += int('bolas' in row['primary'])
        if 'slingstaff' in row['primary'] and not (
            'both hands' in poses['windup'] and 'both hands' in poses['attack']
            and 'slingstaff' in poses['windup'] and 'slingstaff' in poses['attack']
        ):
            blockers.setdefault('staff_sling_not_retained_in_both_hands', []).append(look_id)
        if 'bolas' in row['primary'] and not ('joined cords' in poses['windup'] and 'joined cords' in poses['attack']):
            blockers.setdefault('bolas_not_kept_as_one_weapon', []).append(look_id)
        if look_id in EXAMPLES:
            samples[look_id] = {'words': {role: len(prompt.split()) for role, prompt in row['prompts'].items()},
                                'poses': {key: poses[key] for key in ('windup', 'attack', 'work')}}
    baseline = json.loads((HERE / 'source-before.json').read_text())
    sources = {name: sha(ROOT / name) for name in baseline}
    for n in ('v6/tools/merc-looks/installed.json', 'v6/tools/merc-looks/offline-v5-prompts.ts'):
        assert sources[n] == baseline[n]['sha256']
    assert (PRODUCTION / 'pause').is_file() and not (PRODUCTION / 'active-cohort.json').exists()
    report = {'verdict': 'hold' if blockers else 'pass', 'sources': sources,
              'cold_reader_input_sha256': sha(RAW / 'pose-reader-final.txt'),
              'full_prompt_scope': dict(scopes), 'retained_saved_receipts_verified': dict(retained),
              'equipment_checks': dict(checked_kit), 'remaining_blockers': blockers, 'reviewed_example_prompts': samples}
    (HERE / 'review-poses.json').write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
    print(report['verdict'], dict(scopes), dict(retained), {key: len(ids) for key, ids in blockers.items()})


if __name__ == '__main__':
    main()
