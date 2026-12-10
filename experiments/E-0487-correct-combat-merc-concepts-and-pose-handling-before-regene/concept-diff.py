"""Verify and render the E-0487 concept change manifest against its saved baseline."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
from runpy import run_path

HERE = Path(__file__).resolve().parent
TOOLS = HERE.parents[1] / 'v6/tools/merc-looks'


def read(path):
    return json.loads(path.read_text())


def main():
    baseline = read(HERE/'raw/concept-baseline-looks.json')
    before = read(HERE/'raw/concept-baseline-mapping.json')
    installed = read(HERE/'raw/concept-baseline-installed.json')
    after = read(TOOLS/'style-mapping.json')
    revised = read(TOOLS/'looks.json')
    planned_faces = read(HERE/'concept-face-corrections.json')
    exact_surface = run_path(str(HERE/'concept-face-plan.py'))['exact_surface']
    field_allowlist = {'appearance', 'appearanceSource', 'artPersona', 'archetypeCount', 'archetypes'}
    assert list(baseline) == list(revised)
    assert before['archetypes'] == after['archetypes']
    assert (TOOLS/'looks.json').stat().st_size < 10_000_000
    faces, concepts, assignments = {}, {}, {}
    counts = Counter()
    for id_, old in baseline.items():
        new = revised[id_]
        revised_fields = {field for field in set(old) | set(new) if old.get(field) != new.get(field)}
        assert revised_fields <= field_allowlist, (id_, revised_fields)
        if not revised_fields:
            continue
        assert old.get('styleLook') and not old.get('legacyKey'), id_
        concepts[id_] = {field: {'before': old.get(field), 'after': new.get(field)} for field in sorted(revised_fields)}
        if 'appearance' in revised_fields:
            face = planned_faces[id_]
            assert all(new[field] == value for field,value in face.items())
            table = id_.split('/')[0]
            before_surface = exact_surface(old['appearance'], table)
            after_surface = exact_surface(new['appearance'], table)
            assert before_surface and before_surface == after_surface, (id_, before_surface, after_surface)
            counts['face_surfaces_verified'] += 1
            faces[id_] = {'before': old['appearance'], 'after': new['appearance'], 'preserved_surface': before_surface,
                          'previous_source': old['appearanceSource'], 'new_source': new['appearanceSource'],
                          'already_installed': id_ in installed}
            counts['installed_face_instructions_updated'] += id_ in installed
    assert set(faces) == set(planned_faces)
    by_name = Counter()
    for table, classes in before['tables'].items():
        for skill, styles in classes.items():
            for style, (ids, old, prior) in styles.items():
                after_ids, new, after_prior = after['tables'][table][skill][style]
                assert ids == after_ids and prior == after_prior
                assert set(new.replace('-', '')) == set('012345')
                assert [i for i,v in enumerate(old) if v=='-'] == [i for i,v in enumerate(new) if v=='-']
                changes = {}
                for name, earlier, current in zip(before['archetypes'],old,new):
                    if earlier == current:
                        continue
                    by_name[name] += 1
                    changes[name] = {'before': ids[int(earlier)], 'after': ids[int(current)]}
                if changes:
                    assignments[f'{table}/{skill}/{style}'] = changes
    print(json.dumps({
        'catalog_rows': len(revised),
        'catalog_bytes': (TOOLS/'looks.json').stat().st_size,
        'catalog_sha256': sha256((TOOLS/'looks.json').read_bytes()).hexdigest(),
        'mapping_sha256': sha256((TOOLS/'style-mapping.json').read_bytes()).hexdigest(),
        'updated_catalog_rows': len(concepts),
        'face_direction_changes': len(faces),
        'face_surfaces_verified': counts['face_surfaces_verified'],
        'installed_face_instructions_updated': counts['installed_face_instructions_updated'],
        'assignment_changes': sum(by_name.values()),
        'assignment_groups_changed': len(assignments),
        'assignment_changes_by_archetype': by_name,
        'concepts_by_id': concepts,
        'face_directions_by_id': faces,
        'assignments_by_group': assignments,
    }, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
