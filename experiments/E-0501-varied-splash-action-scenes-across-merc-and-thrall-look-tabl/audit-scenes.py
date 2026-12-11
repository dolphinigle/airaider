#!/usr/bin/env python3
"""Audit catalog semantics and export separate pose and vignette columns."""
import csv
import hashlib
import json
import re
import subprocess
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
V6 = ROOT / 'v6/tools'
BASE = HERE / 'raw/before-v1'
BATTLE = {'Melee', 'Ranged', 'Magic', 'Spirit'}
ALLOWED = {'vignette', 'splashScene'}


def load(path):
    return json.loads(path.read_bytes())


def experiment(number):
    return next(HERE.parent.glob(f'E-{number}-*'))


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def count_group(rows):
    settings = {row['vignette'] for row in rows}
    return {'rows': len(rows), 'unique_vignettes': len(settings),
            'painted': sum(row['vignette'].startswith('a painted ') for row in rows),
            'small': sum(row['vignette'].startswith('a small ') for row in rows),
            'action': dict(Counter((row.get('splashScene') or {}).get('kind', 'existing pose') for row in rows))}


def classify(kind, row):
    if kind == 'thrall':
        return 'thrall'
    if row.get('styleLook'):
        return 'merc fighting style'
    if row['skill'] in BATTLE:
        return 'archived merc combat'
    return 'merc work skill'


def art_status(row, id, kind, installed, native, pilot):
    frozen = row.get('legacyKey') or row.get('designerApproved')
    evidence = {}
    if row.get('legacyKey'):
        evidence['stock'] = row['legacyKey']
    if row.get('designerApproved'):
        evidence['designerApproved'] = True
    if kind == 'merc' and id in installed:
        evidence['published'] = installed[id]['source']
    if kind == 'merc' and id in native:
        evidence['retainedNativeSplash'] = sorted(native[id])
    if kind == 'thrall' and id in pilot:
        evidence['retainedNativeSplash'] = ['E-0497']
        evidence['pilotStage'] = pilot[id]['stage']
    if frozen:
        return 'Proposal only · stock or designer-approved art retained', evidence
    if evidence:
        return 'Proposed revision · earlier splash retained', evidence
    return 'Proposed direction · no earlier splash found in audited sources', evidence


registry_commit = subprocess.check_output(['git', 'rev-parse', 'origin/main'], cwd=ROOT, text=True).strip()
registry_bytes = subprocess.check_output(['git', 'show', f'{registry_commit}:v6/tools/merc-looks/installed.json'], cwd=ROOT)
installed = load(V6 / 'merc-looks/installed.json') | json.loads(registry_bytes)
pilot = load(experiment('0497') / 'pilot-v5-completion.json')['looks']
merc_native = defaultdict(set)
for number, search in [('0450', 'draws/*/*/splash.png'), ('0492', '**/splash.png'),
                       ('0499', 'merc-v*/window-*/*/*/splash.png')]:
    for path in (experiment(number) / 'raw').glob(search):
        merc_native['/'.join(path.parts[-3:-1])].add('E-' + number)

group_rows = {}
results = {}
changes = []
exports = []
for kind, pose_key in [('merc', 'action'), ('thrall', 'splash')]:
    current = V6 / f'{kind}-looks/looks.json'
    old = load(BASE / f'{kind}.json')
    new = load(current)
    assert list(old) == list(new), f'{kind} IDs or order changed'
    mappings = [(BASE / f'{kind}-mapping.json', V6 / f'{kind}-looks/mapping.json')]
    if kind == 'merc':
        mappings.append((BASE / 'style-mapping.json', V6 / 'merc-looks/style-mapping.json'))
    assert all(before.read_bytes() == after.read_bytes() for before, after in mappings), f'{kind} mappings changed'
    groups = defaultdict(list)
    cohorts = defaultdict(list)
    by_skill = defaultdict(list)
    phases = Counter()
    slots = defaultdict(Counter)
    provenance = Counter()
    for id, row in new.items():
        retained = row.get('legacyKey') or row.get('designerApproved')
        action = row.get('splashScene')
        old_pose = old[id][pose_key]
        pose = row[pose_key]
        vignette = row['vignette']
        assert set(action or {}) <= {'kind', 'phase', 'posture'}, f'{id} scenery leaked into pose metadata'
        assert vignette.startswith(('a painted ', 'a small ')), f'{id} missing authored staging scale'
        assert not re.search(r'Vignette setting:|Scene props:', pose), f'{id} scenery leaked into pose'
        assert bool(action) == (pose != old_pose), f'{id} untracked pose change'
        assert not (retained and action), f'{id} stock or designer-approved source pose changed'
        assert {k: v for k, v in row.items() if k not in ALLOWED | {pose_key}} == {
            k: v for k, v in old[id].items() if k != pose_key
        }, f'{id} identity or sprite data changed'
        match = re.fullmatch(r'(.+)-(\d+)', id)
        group = match[1] if match else id
        cohort = classify(kind, row)
        groups[group].append(row)
        cohorts[cohort].append(row)
        by_skill[row.get('style') or row['skill']].append(row)
        if action:
            phases[action['phase']] += 1
            slots[action['kind']][match[2]] += 1

        status, art = art_status(row, id, kind, installed, merc_native, pilot)
        provenance[status] += 1
        outcome = {'catalog': kind, 'id': id, 'beforePose': old_pose, 'splashPose': pose,
                   'beforeVignette': old[id].get('vignette'), 'vignette': vignette, 'action': action,
                   'artStatus': status, 'artEvidence': art or None}
        changes.append(outcome)
        concept = row.get('concept') or ' · '.join(value for value in (
            row.get('name'), row.get('appearance'), row.get('silhouette')) if value)
        exports.append({'id': id, 'category': cohort, 'race': row['race'], 'gender': row['gender'], 'skill': row['skill'],
                        'style': row.get('style') or '', 'concept': concept, 'splash_pose': pose, 'vignette': vignette,
                        'pose_revision': (action or {}).get('kind', 'existing pose'), 'retained_art_status': status})

    details = {group: count_group(rows) for group, rows in groups.items()}
    assert all(sum(stat['action'].get(k, 0) for k in ('work', 'combat')) <= 1 for stat in details.values())
    assert all(stat['unique_vignettes'] >= min(2, stat['rows']) for stat in details.values())
    assert len(new) == sum(stat['painted'] + stat['small'] for stat in details.values())
    results[kind] = {'before_sha256': sha(BASE / f'{kind}.json'), 'catalog_sha256': sha(current), 'bytes': current.stat().st_size,
                     'cohorts': {key: count_group(rows) for key, rows in cohorts.items()},
                     'by_skill_or_style': {key: count_group(rows) for key, rows in by_skill.items()},
                     'groups': len(groups), 'within_group_unique_vignette_counts': Counter(stat['unique_vignettes'] for stat in details.values()),
                     'action_phases': phases, 'action_slots': slots, 'retained_art_evidence': provenance,
                     'unchanged_mapping_hashes': {p.name: sha(p) for _, p in mappings}}
    group_rows[kind] = details

jsonl = HERE / 'concept-diff.jsonl'
with jsonl.open('w') as out:
    for change in changes:
        out.write(json.dumps(change, ensure_ascii=False, separators=(',', ':')) + '\n')
csv_path = HERE / 'raw/splash-concepts.csv'
with csv_path.open('w', newline='') as out:
    writer = csv.DictWriter(out, fieldnames=list(exports[0]))
    writer.writeheader()
    writer.writerows(exports)
with csv_path.open(newline='') as reproducible:
    assert list(csv.DictReader(reproducible)) == exports
summary = {'published_registry_commit': registry_commit,
           'published_registry_sha256': hashlib.sha256(registry_bytes).hexdigest(),
           'semantic_diff_sha256': sha(jsonl), 'csv_sha256': sha(csv_path), 'csv_data_rows': len(exports), 'catalogs': results}
(HERE / 'audit.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n')
(HERE / 'raw/group-coverage.json').write_text(json.dumps(group_rows, ensure_ascii=False, indent=2) + '\n')
for result in results.values():
    print(json.dumps({'bytes': result['bytes'], 'cohorts': result['cohorts'], 'retained_art_evidence': result['retained_art_evidence']},
                     ensure_ascii=False))
