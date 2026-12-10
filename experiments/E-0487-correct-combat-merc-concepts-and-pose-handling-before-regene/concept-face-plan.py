"""Build the targeted E-0487 face direction map from the E-0486 audit and baseline."""
from hashlib import sha256
import json
import re
from pathlib import Path
from runpy import run_path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
E486 = next((ROOT/'experiments').glob('E-0486-*'))
STOCK = next((ROOT/'experiments').glob('E-0354-*'))


def load(path):
    return json.loads(path.read_text())


def text(face):
    return face.removeprefix('Striking adult features. ')


FURRED = {'wolfkin-man', 'catkin-man'}
SCALED = 'dragonkin-man'

# Crown, eyes, muzzle and horns vary independently of the established coat.
ANTHRO_DETAILS = {
    'wolfkin-man': [
        'clear amber eyes, a strong angled muzzle and a short brushed-back crown crest',
        'deep-set hazel eyes, a square muzzle and dark crown hair in a tight side part',
        'steel-blue eyes, a broad muzzle with a narrow bridge and two short crown braids',
        'grey-green eyes, a long straight muzzle and a cropped crown with one swept forelock',
        'golden eyes, a short heavy muzzle and a thick swept-back crown ruff',
    ],
    'catkin-man': [
        'deep turquoise eyes under a straight brow ridge, one notched ear and a short swept crown tuft',
        'warm amber eyes, tall ears with tufted tips and a smooth short crown part',
        'jade-green eyes, a finely nicked outer ear and two short dark braids at the crown',
        'deep brown eyes under prominent brows, upright rounded ears and a swept-back crown crest',
    ],
    SCALED: [
        'deep green eyes, a broad blunt snout and short slate horns swept back from the temples',
        'steel-blue eyes, a long straight snout, ridged brows and a tall smooth crest',
        'amber eyes, a strong square snout and dark hooked horns that curve close to the head',
        'warm brown eyes, a short angular snout and a low row of swept-back crown spines',
        'pale green eyes, a narrow aquiline snout and two flattened horns tapering behind the head',
    ],
}


def skin_clause(face):
    return next((part.strip() for part in re.split(r'[,;:]', text(face)) if re.search(r'\bskin\b', part)), None)


def coat_prefix(face, table):
    fields = text(face).split(', ')
    if table == SCALED:
        assert 'scales' in fields[0]
        return fields[0]
    at = next(i for i, field in enumerate(fields) if 'eyes' in field)
    kept = fields[:at]
    if 'mask round ' in fields[at]:
        kept.append(fields[at].split(' round ', 1)[0])
    assert any('fur' in field for field in kept)
    return ', '.join(kept)


def exact_surface(face, table):
    return coat_prefix(face, table) if table in FURRED or table == SCALED else skin_clause(face)


def seed_order(items, id_, key):
    return sorted(items, key=lambda item: sha256(f'{id_}/{key(item)}'.encode()).digest())


def main():
    catalog = load(HERE/'raw/concept-baseline-looks.json')
    mapping = load(HERE/'raw/concept-baseline-mapping.json')
    installed = load(HERE/'raw/concept-baseline-installed.json')
    audit = load(E486/'raw/concept-audit.json')
    stock_key = run_path(str(E486/'concept-audit.py'))['stock_key']
    assert sha256((HERE/'raw/concept-baseline-looks.json').read_bytes()).hexdigest() == audit['input_sha256']['looks.json']
    edits = {}
    for group in audit['same_face_groups']:
        table, skill, style = (group[field] for field in ('table','skill','style'))
        ids = mapping['tables'][table][skill][style][0]
        rows = load(STOCK/'table'/f'{table}.json')
        specs = load(STOCK/'specs'/f'{table}.json')
        used = {text(catalog[id_]['appearance']) for id_ in ids if id_ is not None}
        if None in ids:
            used.add(text(specs[stock_key(style, skill)]['face']))
        for matches in group['same_face_descriptions']:
            ordered = sorted(matches, key=lambda id_: (
                bool(catalog.get(id_, {}).get('styleLook')), id_ not in installed,
                ids.index(None if id_.endswith(' (stock)') else id_),
            ))
            for id_ in ordered[1:]:
                row = catalog[id_]
                assert row.get('styleLook') and row['legacyKey'] is None, id_
                candidates = [candidate for candidate in rows if
                    candidate.get('skin','') == row['skin'] and candidate.get('heritage','') == row['heritage']
                    and (table != 'catkin-man' or candidate.get('furry') == 'furry')
                    and text(specs[candidate['key']]['face']) not in used
                    and not re.search(
                        r'\b(?:magenta|fuchsia|hot pink)\b|\b(?:big|large|huge|long|massive) (?:lower )?tusks\b'
                        r'|\b(?:under|beneath) (?:his |her |a |the )?(?:[\w-]+ )?(?:cap|hat|helmet|hood|cowl|mask|veil)\b',
                        specs[candidate['key']]['face'], re.I)]
                original = row['appearance']
                surface = exact_surface(original, table)
                assert surface, (id_, original)
                source = f'E-0487/concept-face-corrections.json#{id_}'
                if table in ANTHRO_DETAILS:
                    # Keep breed, coat pattern and scale coloration verbatim.
                    detail = next(value for value in seed_order(ANTHRO_DETAILS[table], id_, str)
                                  if f'{surface}, {value}, mature adult face' not in used)
                    appearance = f'{surface}, {detail}, mature adult face'
                else:
                    usable = []
                    for candidate in seed_order(candidates, id_, lambda entry: entry['key']):
                        key = candidate['key']
                        face = specs[key]['face']
                        source_skin = skin_clause(face)
                        if source_skin:
                            adapted = face.replace(source_skin, surface, 1)
                            if adapted not in used:
                                usable.append((source_skin == surface, adapted, key))
                    if usable:
                        intact, appearance, key = max(usable, key=lambda choice: choice[0])
                        if intact:
                            source = f'E-0354/specs/{table}.json#{key}'
                    else:
                        # Rare source complexions can be combined with authored facial features.
                        authored = {
                            'northerner-man/unorthodox-ranged-6': 'a broad nose, deep-set steel-grey eyes, dark hair swept back from the temples and a close-cropped square beard',
                            'northerner-man/unorthodox-spirit-5': 'a strong cleft chin, narrow hazel eyes, wavy chestnut hair brushed to one side and a short russet moustache',
                            'northerner-woman/spirit-nature-4': 'a heart-shaped face, straight dark brows, clean-cut grey eyes and dark blonde hair in one thick side braid',
                        }
                        appearance = f'Slavic adult face, {surface}, {authored[id_]}'
                assert surface in appearance, (id_, surface)
                assert text(appearance) not in used, id_
                used.add(text(appearance))
                edits[id_] = {
                    'appearance': f'Striking adult features. {appearance}',
                    'appearanceSource': source,
                }
    json.dump(dict(sorted(edits.items())), sys.stdout, indent=2, ensure_ascii=False)
    print()


if __name__ == '__main__':
    main()
