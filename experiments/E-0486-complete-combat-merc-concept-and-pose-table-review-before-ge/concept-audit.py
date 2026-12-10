"""Read combat concept families and exact stock/appearance provenance for E-0486."""
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
TOOLS = ROOT / 'v6/tools/merc-looks'
STOCK = next((ROOT / 'experiments').glob('E-0354-*'))
CHUUN = ('chuunibyou', 'chuunibyou hero', 'chuunibyou villain')


def read(path):
    return json.loads(path.read_text())


def stock_key(style, skill):
    if style == 'Unorthodox':
        return f'unorthodox-{skill}'
    if style == 'Nature' and skill == 'spirit':
        return 'spirit-nature'
    if style in ('Fire', 'Frost', 'Lightning', 'Dark', 'Elemental', 'Blood'):
        return style.lower() + '-magic'
    return style.lower().replace(' ', '-')


def named_colors(row, spec):
    colors = row.get('palette')
    if isinstance(colors, str):
        return colors.split(' / ')
    if colors:
        return [entry['name'] for entry in colors]
    return [name for name, _ in spec['colors']]


def describe(id_, slot, catalog, table, style, skill, rows, specs):
    row = catalog.get(id_, {})
    source = row.get('legacyKey')
    key = source.split('/')[-1] if source else stock_key(style, skill)
    native = rows[key]
    spec = specs[key]
    kit = row.get('kit', spec['gear']).split('. Finish the carried tools')[0]
    return {
        'id': id_ or f'{table}/{key} (stock)',
        'slot': slot,
        'name': row.get('name', native['name']),
        'seed': row.get('seedName') or ('stock:' + key if not row or source else row['name']),
        'body': row.get('body', native['body']),
        'wardrobe': row.get('clothingFamily', native['clothing_family']),
        'appearance': row.get('appearanceSource', f'E-0354/specs/{table}.json#{key}'),
        'face': row.get('appearance', spec['face']).removeprefix('Striking adult features. '),
        'heritage': row.get('heritage', native.get('heritage', '')),
        'kit': kit.casefold().strip(),
        'palette': named_colors(row, spec),
        'face_direction': row.get('face', spec['expression']),
        'temperament': row.get('group', 'stock'),
        'splash': row.get('action', spec['poses']['splash']),
    }


def distribution(groups, key):
    return dict(sorted(Counter(len({key(row) for row in g['looks']}) for g in groups).items()))


def repeats(rows, key):
    matches = defaultdict(list)
    for row in rows:
        matches[key(row)].append(row['id'])
    return {v: ids for v, ids in matches.items() if len(ids) > 1}


def main():
    paths = [TOOLS / 'looks.json', TOOLS / 'style-mapping.json']
    catalog, mapping = map(read, paths)
    groups = []
    seed_menus = defaultdict(Counter)
    global_faces = defaultdict(Counter)
    chuun_groups = {name: Counter() for name in CHUUN}
    shared_chuun = 0
    for table, skills in mapping['tables'].items():
        rows = {row['key']: row for row in read(STOCK / 'table' / f'{table}.json')}
        specs = read(STOCK / 'specs' / f'{table}.json')
        for skill, styles in skills.items():
            for style, (ids, assignments, _) in styles.items():
                assert len(ids) == 6 and set(assignments) >= set('012345')
                looks = [describe(id_, i, catalog, table, style, skill, rows, specs) for i, id_ in enumerate(ids)]
                chuun = {}
                for name in CHUUN:
                    row = looks[int(assignments[mapping['archetypes'].index(name)])]
                    chuun[name] = row['id']
                    chuun_groups[name][row['temperament']] += 1
                shared_chuun += int(len(set(chuun.values())) == 1)
                group = {'table': table, 'skill': skill, 'style': style, 'looks': looks, 'chuun': chuun}
                groups.append(group)
                # Treat stock variants as one local slot in this cross-race authored-seed comparison.
                seed_menus[(skill, style)][tuple(sorted(row['seed'] for row in looks))] += 1
                global_faces[table].update(row['appearance'] for row in looks)
    assert len(groups) == 504
    facial_duplicates = []
    build_duplicates = []
    palette_black = []
    kit_duplicates = []
    for g in groups:
        root = {k:g[k] for k in ('table','skill','style')}
        face = repeats(g['looks'], lambda row: row['face'])
        if face:
            facial_duplicates.append({**root, 'same_face_descriptions': list(face.values())})
        body_clothes = repeats(g['looks'], lambda row: row['body'] + ' / ' + row['wardrobe'])
        if body_clothes:
            build_duplicates.append({**root, 'same_body_and_wardrobe_family': body_clothes})
        kit = repeats(g['looks'], lambda row: row['kit'])
        if kit:
            kit_duplicates.append({**root, 'same_base_gear': kit})
        black = [row['id'] for row in g['looks'] if re.search(r'\bblack\b', row['palette'][0], re.I)]
        if len(black) >= 4:
            palette_black.append({**root, 'black_named_leads': black})
    samples = {
        ('northerner-man','melee','Two-handed heavy'), ('northerner-man','melee','Polearm'),
        ('easterner-woman','magic','Dark'), ('catkin-woman','spirit','Fae'), ('elf-man','spirit','Draconic'),
        ('northerner-man','melee','Dual wield'), ('northerner-woman','spirit','Holy'), ('orc-woman','ranged','Throwing'),
        *((v['table'],v['skill'],v['style']) for v in facial_duplicates[:4]),
        *((v['table'],v['skill'],v['style']) for v in sorted(build_duplicates, key=lambda row: max(map(len,row['same_body_and_wardrobe_family'].values())), reverse=True)[:4]),
    }
    menus = [{'skill': skill, 'style': style, 'distinct_across_18_tables': len(sets),
              'most_reused_menu': max(sets.values())} for (skill,style),sets in seed_menus.items()]
    result = {
        'input_sha256': {path.name: sha256(path.read_bytes()).hexdigest() for path in paths},
        'groups': len(groups),
        'distribution_of_distinct_families_per_group': {
            field: distribution(groups, lambda row: row[field])
            for field in ('seed','body','wardrobe','kit','face','appearance','heritage','face_direction','temperament')
        },
        'same_face_groups': facial_duplicates,
        'same_body_and_wardrobe_groups': build_duplicates,
        'named_black_lead_groups': palette_black,
        'same_base_gear_groups': kit_duplicates,
        'chuun_all_three_share': shared_chuun,
        'chuun_temperament_assignments': chuun_groups,
        'seed_menus': menus,
        'single_most_used_face_source': max((n, table, source) for table,count in global_faces.items() for source,n in count.items()),
        'samples': [g for g in groups if (g['table'],g['skill'],g['style']) in samples],
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
