"""Independently audit the D-1253 catalog and print samples for the visual brief review."""

import argparse
from collections import Counter, defaultdict
import hashlib
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT / 'v6/tools/thrall-looks'
REGISTRY = ROOT / 'v5/src/web/unit-art.json'
ARCHETYPES = ROOT / 'v5/src/engine/data/archetypes.json'
DISPOSITION_RULES = ROOT / 'v5/src/engine/roster/archetypes.ts'
RESTRAINT_RULES = ROOT / 'v5/src/unitart/deal.ts'
LEGACY_MEDIA = ROOT / 'v5/public/img/units'
LEGACY_RECORD = next((ROOT / 'experiments').glob('E-0359-*'))
LEGACY_RUNS = ('full', 'heavy2', 't1', 't2', 't6', 'heavy3', 't7')
WEIGHTS = ('none', 'light', 'middle', 'heavy')
ROLES = (
    'idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate',
    'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack',
)
EXPORTS = (*ROLES, 'splash', 'face', 'face-happy', 'face-serious', 'face-shocked')
SAMPLES = (
    'wolfkin-man/thrall-cooking', 'dragonkin-woman/thrall-magic',
    'catkin-woman/thrall-artistry', 'northerner-man/thrall-nature',
    'easterner-woman/thrall-doctor', 'westerner-woman/thrall-ranged',
    'southerner-man/thrall-spirit', 'orc-man/thrall-melee',
    'elf-woman/thrall-tailoring', 'catkin-man/thrall-artistry',
    'wolfkin-woman/thrall-athletics', 'dragonkin-man/thrall-leadership',
)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def unique_object(pairs):
    obj = {}
    for key, value in pairs:
        if key in obj:
            raise ValueError(f'Duplicate JSON key: {key}')
        obj[key] = value
    return obj


def load(path):
    return json.loads(path.read_text(), object_pairs_hook=unique_object)


def expected_dispositions():
    archetypes = {entry['temperament'] for entry in load(ARCHETYPES)['archetypes']}
    definition = DISPOSITION_RULES.read_text().split('const CAPTIVITY_DISPOSITIONS:', 1)[1].split('\n};', 1)[0]
    captivity = {quoted or bare for quoted, bare in re.findall(r"^\s*(?:'([^']+)'|(\w+)): '", definition, re.M)}
    return (archetypes | captivity | {'Violent'}) - {'Dangerous'}


def restraint_shares():
    definition = RESTRAINT_RULES.read_text().split('const RESTRAINT_SHARES:', 1)[1].split('\n};', 1)[0]
    result = {}
    for quoted, bare, shares in re.findall(r"(?:'([^']+)'|(\w+)):\s*(\[[0-9, ]+\])", definition):
        result[quoted or bare] = dict(zip(WEIGHTS, json.loads(shares), strict=True))
    if 'Dangerous' in result and result.pop('Dangerous') != result.get('Violent'):
        raise ValueError('Dangerous and Violent must share the same restraint weights')
    return result


def add_condition(errors, condition, description):
    if not condition:
        errors.append(description)


def print_sample(looks, groups, group_id):
    entry = groups[group_id]
    print('\n##', group_id)
    for look_id in entry['looks']:
        row = looks[look_id]
        spec = row['spec']
        print(f"\n{look_id} {row['origin']} / {row['temperament']} / {row['restraint']['weight']}")
        print('Assignments:', ', '.join(name for name, value in entry['dispositions'].items() if value == look_id))
        print('Sources:', json.dumps(row['sources'], ensure_ascii=False))
        print('Concept:', json.dumps(row['concept'], ensure_ascii=False))
        print('Body:', spec['body'])
        print('Face:', spec['face'])
        print('Clothes:', spec['clothes'])
        print('Keepsake:', spec['details'])
        print('Gear:', spec['gear'])
        print('Restraint:', row['restraint']['worn'])
        print('Expression:', spec['expression'])
        print('Splash:', row.get('splash', spec.get('splash', '')))
        for role, line in row.get('poses', spec.get('poses', {})).items():
            print(f'  {role}: {line}')


def audit(looks, mapping, input_hashes, stock_digests):
    errors = []
    groups = mapping['groups']
    roster = mapping['dispositions']
    registry = {key for key in load(REGISTRY)['v3'] if '/thrall-' in key}
    expected = expected_dispositions()
    shares = restraint_shares()
    add_condition(errors, len(expected) == 30 and set(shares) == expected, 'Current source dispositions/weights disagree')
    add_condition(errors, len(roster) == 30 and set(roster) == expected, 'Catalog disposition list disagrees with current source')
    add_condition(errors, len(registry) == 378 and set(groups) == registry, 'Groups differ from the current 378 runtime art groups')
    add_condition(errors, len(looks) == 1890, 'Expected exactly 1,890 looks')

    assignments = Counter()
    assigned_weights = defaultdict(Counter)
    partitions = Counter()
    partition_groups = defaultdict(list)
    look_references = Counter()
    legacy_keys = Counter()
    heavy_signatures = defaultdict(Counter)
    male_build_coverage = defaultdict(Counter)
    look_bands = defaultdict(Counter)
    origins = Counter()
    identities = defaultdict(list)
    detail_repeats = defaultdict(list)
    family_sizes = defaultdict(Counter)
    repeat_poses = defaultdict(list)
    examples = defaultdict(list)
    stock_hashes = {}
    stock_source_runs = Counter()
    legacy_exports = {folder.name: {path.name for path in folder.iterdir()} for folder in LEGACY_MEDIA.iterdir() if folder.is_dir()}
    historical_sources = {}
    for run in LEGACY_RUNS:
        files = {path.name for path in (LEGACY_RECORD / 'raw' / run).iterdir()}
        for name in files:
            if name.endswith('-sheet.png') and name.removesuffix('-sheet.png') + '-splash.png' in files:
                historical_sources[name.removesuffix('-sheet.png')] = run
    archived_specs = {path.stem: load(path) for path in (LEGACY_RECORD / 'specs').glob('*.json')}
    inspiration_pool = load(ROOT / 'v5/src/engine/data/pools/thrall-looks.json')
    for group_id, group in groups.items():
        expected_ids = [f'{group_id}-{slot}' for slot in range(1, 6)]
        add_condition(errors, group['looks'] == expected_ids, f'{group_id}: expected canonical slots 1–5')
        group_map = group['dispositions']
        add_condition(errors, set(group_map) == expected, f'{group_id}: incomplete disposition assignments')
        add_condition(errors, set(group_map.values()) == set(group['looks']), f'{group_id}: unmapped look or foreign destination')
        partition = tuple(sorted(tuple(sorted(name for name, target in group_map.items() if target == look_id))
                                 for look_id in group['looks']))
        partitions[partition] += 1
        partition_groups[partition].append(group_id)

        for name, target in group_map.items():
            if target not in looks:
                errors.append(f'{group_id}: {name} references missing {target}')
                continue
            weight = looks[target]['restraint']['weight']
            leading = looks[target]['temperament']
            assignments[name] += 1
            assigned_weights[name][weight] += 1
            add_condition(errors, shares.get(name, {}).get(weight, 0) > 0, f'{target}: {name} cannot use {weight}')
            if ((name in {'Violent', 'Menacing'} and leading in {'Serene', 'Unruffled', 'Fearful', 'Docile', 'Shy'})
                    or (name in {'Broken will', 'Longing'} and leading in {'Brainwashed', 'Cheerful survivor'})
                    or (name == 'Fearful' and leading in {'Violent', 'Menacing', 'Defiant', 'Gagged defiant'})):
                examples['contrasting acting cues for manual review'].append((target, name, leading))

        per_group_families = defaultdict(set)
        for slot, look_id in enumerate(group['looks'], 1):
            look_references[look_id] += 1
            if look_id not in looks:
                errors.append(f'Missing look {look_id}')
                continue
            look = looks[look_id]
            spec = look['spec']
            origin = look['origin']
            band = look['restraint']['weight']
            signature = look['restraint']['signature']
            race, gender = group_id.split('/')[0].rsplit('-', 1)
            skill = group_id.split('/thrall-')[1]
            add_condition(errors, (look['race'], look['gender'], look['slot'], look['skill'].lower().replace(' ', '-'))
                          == (race, gender, slot, skill), f'{look_id}: concept identity disagrees with group')
            add_condition(errors, origin in ('stock', 'new'), f'{look_id}: invalid origin {origin}')
            add_condition(errors, bool(look['sources']), f'{look_id}: source missing')
            origins[origin] += 1
            look_bands[gender][band] += 1
            if band == 'heavy':
                heavy_signatures[gender][signature] += 1
            if gender == 'man':
                build = spec['_sheet']['body']
                if build in {'bara', 'musclegut', 'bear', 'hunk'}:
                    coverage_group = 'hunk' if build == 'hunk' else 'bara/musclegut/bear'
                    male_build_coverage[coverage_group][spec['_sheet'].get('bulge', 'none')] += 1
            gear, clothes, body, face, details = (spec[key] for key in ('gear', 'clothes', 'body', 'face', 'details'))
            for name, value in {'build': spec['_sheet']['body'], 'gear': gear, 'face': face, **look['families']}.items():
                per_group_families[name].add(str(value).casefold())
            identities[(race, gender, body.casefold(), face.casefold())].append(look_id)
            detail_repeats[(race, gender, details.casefold())].append(look_id)
            poses = look.get('poses', spec.get('poses', {}))
            add_condition(errors, set(poses) == set(ROLES) and all(isinstance(line, str) and line.strip() for line in poses.values()),
                          f'{look_id}: expected all 14 complete pose descriptions')

            if origin == 'stock':
                legacy_key = look['legacyKey']
                legacy_keys[legacy_key] += 1
                add_condition(errors, legacy_key == group_id, f'{look_id}: wrong legacy art key {legacy_key}')
                paths = [LEGACY_MEDIA / f'{legacy_key}-{role}.webp' for role in EXPORTS]
                missing = [path.name for path in paths if path.name not in legacy_exports.get(path.parent.name, set())]
                add_condition(errors, not missing, f'{look_id}: missing legacy exports {missing}')
                if stock_digests or group_id in SAMPLES:
                    stock_hashes[look_id] = {role: digest(path) for role, path in zip(EXPORTS, paths, strict=True) if path.name not in missing}
                archived = archived_specs[f'{race}-{gender}'][skill]
                for field in ('body', 'face', 'details', 'gear', 'faces'):
                    add_condition(errors, archived[field] == spec[field], f'{look_id}: altered stock {field}')
                add_condition(errors, archived['weight'] == band, f'{look_id}: altered stock restraint band')
                stem = f'{race}-{gender}__{skill}'
                run = historical_sources.get(stem)
                stock_source_runs[run] += 1
                for role in ('splash', 'sheet'):
                    source = look['sources'].get('native' + role.capitalize())
                    add_condition(errors, source == f'E-0359/raw/{run}/{stem}-{role}.png', f'{look_id}: {role} provenance differs from current historical version')
                if gender == 'man' and race in ('catkin', 'wolfkin') and archived['furry'] is False:
                    examples['shared stock phenotype exceptions'].append(look_id)
                continue

            add_condition(errors, not look['legacyKey'], f'{look_id}: fresh art must not claim a legacy export')
            expected_fur = ('scales' if gender == 'man' and race == 'dragonkin' else gender == 'man' and race in ('catkin', 'wolfkin'))
            add_condition(errors, spec['furry'] == expected_fur and type(spec['furry']) is type(expected_fur),
                          f'{look_id}: invalid phenotype marker; expected {expected_fur}')
            source_key = look['sources'].get('complexion', '').split('#')[-1]
            source_base = archived_specs[f'{race}-{gender}'].get(source_key)
            if source_base:
                appearance = look['families'].get('complexion', '')
                legacy_description = ' '.join((source_base['face'], source_base['body'])).casefold()
                if not appearance or appearance.casefold() not in legacy_description:
                    examples['complexion wording changed from source'].append((look_id, source_key, appearance))
                if expected_fur and re.search(r'\b(?:crown fur|hair)\b', appearance, re.I):
                    examples['fur or scale color might describe hair'].append((look_id, source_key, appearance))
            else:
                errors.append(f'{look_id}: missing explicit complexion source')
            inspiration = look['sources'].get('idea', '').split('#')[-1]
            reference = re.fullmatch(r'([a-z-]+)/(\d+)', inspiration)
            add_condition(errors, bool(reference and reference[1] == f'{race}-{gender}'
                          and int(reference[2]) < len(inspiration_pool[reference[1]])), f'{look_id}: invalid person inspiration reference')
            worn = look['restraint']['worn'].casefold()
            if band == 'middle':
                add_condition(errors, 'manacle' in worn and 'collar' in worn, f'{look_id}: middle requires manacles and collar')
            if band == 'none':
                add_condition(errors, not worn or worn == 'no restraints', f'{look_id}: unexpected restraint {worn}')
            brief = ' '.join((gear, clothes, body, face, details, worn, *poses.values(), look.get('splash', '')))
            add_condition(errors, not re.search(r'\b(?:gags?|gagged|blindfolds?)\b', brief, re.I)
                          and not re.search(r'\byokes?\b', worn, re.I),
                          f'{look_id}: banned or unapproved restraint direction')
            for a, b in (('idle', 'idle-b'), ('rest', 'rest-b'), ('work', 'work-b'), ('walk', 'walk-b'), ('windup', 'attack')):
                add_condition(errors, poses.get(a) != poses.get(b), f'{look_id}: identical {a}/{b}')
            for role, line in poses.items():
                repeat_poses[(role, line.split(';')[0].casefold())].append(look_id)
                if re.search(r'\b(?:glow|sparks?|smoke|lightning|auras?|trails?|flare|explodes?)\b', line, re.I):
                    examples['effect words for manual review'].append((look_id, role, line))
        for family, values in per_group_families.items():
            family_sizes[family][len(values)] += 1

    add_condition(errors, set(look_references) == set(looks) and set(look_references.values()) == {1}, 'Unlisted or multiply listed looks')
    add_condition(errors, sum(assignments.values()) == 11340 and set(assignments.values()) == {378}, 'Primary assignments do not cover 30 × 378')
    add_condition(errors, all(count == 1 for count in legacy_keys.values()), 'Repeated stock sources')
    return {
        'inputSHA256': input_hashes,
        'groupCount': len(groups), 'lookCount': len(looks), 'assignmentCount': sum(assignments.values()),
        'origins': origins, 'catalogWeightByGender': look_bands, 'heavySignaturesByGender': heavy_signatures,
        'maleBuildCoverage': male_build_coverage,
        'stockSourceRuns': stock_source_runs, 'stockSetsWithAllExportsHashed': len(stock_hashes),
        'dispositionWeights': assigned_weights, 'distinctPartitionsIgnoringSlots': len(partitions),
        'largestIdenticalPartitionGroups': [partition_groups[partition] for partition, _ in partitions.most_common(10)],
        'distinctFamiliesPerGroup': family_sizes,
        'repeatedExactBodyAndFace': [ids for ids in identities.values() if len(ids) > 1],
        'largestRepeatedKeepsakeGroups': sorted(detail_repeats.values(), key=len, reverse=True)[:10],
        'mostRepeatedNewPoseStarts': {
            role: [{'phrase': phrase, 'count': len(ids), 'example': ids[0]}
                   for (role_key, phrase), ids in sorted(repeat_poses.items(), key=lambda item: -len(item[1]))
                   if role_key == role][:5]
            for role in ROLES
        },
        'examples': examples, 'stockExportSHA256': stock_hashes, 'errors': errors,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--samples', action='store_true', help='Print full concepts, poses and mappings for 12 review groups')
    parser.add_argument('--hash-all-stock', action='store_true', help='Hash every installed export, in addition to verifying the inventory and hashing samples')
    arguments = parser.parse_args()
    tables = [CATALOG / 'looks.json', CATALOG / 'mapping.json']
    source_bytes = [path.read_bytes() for path in tables]
    looks, mapping = (json.loads(data, object_pairs_hook=unique_object) for data in source_bytes)
    if arguments.samples:
        for group_id in SAMPLES:
            print_sample(looks, mapping['groups'], group_id)
        return 0
    input_hashes = {str(path.relative_to(ROOT)): hashlib.sha256(data).hexdigest()
                    for path, data in zip(tables, source_bytes, strict=True)}
    for path in (REGISTRY, ARCHETYPES, DISPOSITION_RULES, RESTRAINT_RULES):
        input_hashes[str(path.relative_to(ROOT))] = digest(path)
    result = audit(looks, mapping, input_hashes, arguments.hash_all_stock)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return bool(result['errors'])


if __name__ == '__main__':
    raise SystemExit(main())
