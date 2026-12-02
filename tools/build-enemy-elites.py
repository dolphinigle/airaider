#!/usr/bin/env python3
"""Build the elite concept and pose rows used by the Enemy Concepts table."""
import argparse
import json
import re
from itertools import permutations
from math import dist
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESIGN = ROOT / 'docs/design'
OUT = DESIGN / 'enemy-concepts-data.json'

ACCENTS = [
    ('red ochre', '#9d473b'), ('plum dye', '#722c59'), ('copper oxide', '#508078'),
    ('indigo', '#344766'), ('wine lacquer', '#522435'), ('old gold', '#d2aa56'),
    ('pearl grey', '#a9a5a0'), ('verdigris', '#589d82'), ('beeswax', '#c28a36'),
    ('pale horn', '#e1c6aa'), ('black iron', '#252b31'), ('umber', '#604239'),
    ('blue slate', '#658aa7'), ('bone white', '#dfddd0'), ('walnut', '#785b45'),
    ('claret', '#94334a'), ('moss green', '#66734a'), ('coral', '#cf775f'),
    ('lilac dye', '#a787ac'), ('charcoal', '#414047'), ('cinnabar', '#b04836'),
    ('black teal', '#173f42'), ('chalk pink', '#d1a1a8'), ('sea blue', '#437b89'),
    ('unbleached linen', '#a69876'), ('malachite', '#3e664d'), ('brown leather', '#995f44'),
    ('dull silver', '#bac8cc'), ('granite', '#777184'), ('birch yellow', '#cebb81'),
]

# One readable silhouette per role. Use fitted insignia on people and a change
# in the outline or surface of the creature on monsters, including limbless ones.
ROLE = {
    'Guardian': ('a broad shoulder guard with a deep vertical ridge', 'a low, layered shield-like ridge on the front'),
    'Heavyweight': ('a blocky one-sided harness with square ends', 'a thick raised mantle in broken rectangular tiers'),
    'Rogue': ('a thin diagonal harness gathered tight on one side', 'a single swept-back crest with a razor-thin edge'),
    'Balanced Fighter': ('a short split guard coat with plates on alternate sides', 'overlapping surface plates staggered left and right'),
    'Sniper': ('a tall split collar with one cheek screened', 'a long narrow sighting edge along the upper surface'),
    'Shooter': ('a ribbed crowd of short tabs along the near side', 'a row of close-set ridges angled toward the target'),
    'Thrower': ('a short wrap in three bands weighted at one end', 'a three-banded ridge curling around one side'),
    'Alchemist': ('a stout half-apron with an inset heat plate', 'a quilt of rounded shielded pockets along the lower surface'),
    'Hexer': ('a folded half-veil with a comb edge over one eye', 'an irregular jagged rim framing the forward surface'),
    'Area Damage Wizard': ('a rounded mantle cut into broad radiating segments', 'a segmented fan that spreads from the upper outline'),
    'Single Target Wizard': ('a sharply tapered bib pinned at two corners', 'two narrow ribs meeting in a point on the forward surface'),
    'Frontline Mage': ('a high narrow guard along the lead side of the coat', 'a diagonal ridge across the forward edge of the body'),
    'Support Mage': ('a short rectangular stole set with paired plates', 'a pair of short parallel raised bands on the upper surface'),
    'Witch': ('a shallow cowl split into hooked points', 'a low hoodlike silhouette with two curled tips'),
    'Paladin': ('a broad padded collar with a single tall centre plate', 'a tall centre ridge with two shorter flanking ridges'),
    'Animal Master': ('a close side sash sewn into flat overlapping loops', 'an oblong patch of overlapping ridges along one side'),
}

# The existing pose names the unit's actual held gear, limbs, stance and direction.
# Give the elite its own beat within that pose and keep the movement inside its cell.
POSE_BEATS = {
    'idle': ('crest in profile', 'insignia in profile'),
    'hurt': ('crest tipped askew', 'insignia knocked askew'),
    'cry': ('crest turned outward', 'insignia turned outward'),
    'kneel': ('crest held low', 'insignia still visible'),
    'windup': ('a brief pause', 'a brief pause'),
    'attack': ('', ''),
    'corpse': ('crest at rest', 'insignia slack'),
    'castWindup': ('a measured pause', 'a measured pause'),
    'cast': ('a held finish', 'a held finish'),
}

# Each role has a timing or body cue for the decisive beat. No new mechanical
# move or weapon is implied by the cue.
ATTACK_BEATS = {
    'Guardian': 'a low steady stop',
    'Heavyweight': 'one weighty finish',
    'Rogue': 'a sharp angled finish',
    'Balanced Fighter': 'a square controlled finish',
    'Sniper': 'the line stays steady',
    'Shooter': 'a clipped recoil',
    'Thrower': 'a snapping release',
    'Alchemist': 'a compact recoil',
    'Hexer': 'posture locked at release',
    'Area Damage Wizard': 'a wide open finish',
    'Single Target Wizard': 'a narrow held line',
    'Frontline Mage': 'weight held forward',
    'Support Mage': 'a lingering release',
    'Witch': 'a diagonal finish',
    'Paladin': 'a firm braced finish',
    'Animal Master': 'a clipped final signal',
}


def read_profiles():
    profiles = {}
    for line in (DESIGN / 'enemy-elite-profiles.tsv').read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        slug, *fields = line.split('|')
        if slug in profiles or len(fields) != 8 or not all(fields):
            raise ValueError(f'invalid elite profile: {slug}')
        profiles[slug] = list(zip(fields[:4], fields[4:]))
    return profiles


ORDERS = tuple(permutations(range(3)))


def rgb(hex_color):
    return tuple(bytes.fromhex(hex_color[1:]))


def scheme_distance(left, right):
    gaps = [[dist(a, b) for b in right] for a in left]
    return min(sum(gaps[i][j] for i, j in enumerate(order)) for order in ORDERS) / 3


def elite_palette(normal, faction, used, slug):
    colors = normal['colors']
    palette = [rgb(hex_color) for _, hex_color in colors]
    # Keep the two colours that bind the normal to the faction most closely.
    # Keep the original order for the drawing prompt.
    by_faction = sorted(range(3), key=lambda i: min(dist(palette[i], tone) for tone in faction))
    best = None
    for free in reversed(by_faction[1:]):
        for accent in ACCENTS:
            if slug == 'slavers' and 'leather' in accent[0]:
                continue
            candidate = palette.copy()
            candidate[free] = rgb(accent[1])
            if candidate == palette:
                continue
            near = [old for old in used if scheme_distance(candidate, old) < 35]
            if len(near) > 2 or (best and len(near) >= best[0]):
                continue
            if any(sum(scheme_distance(o, other) < 35 for other in used) >= 3 for o in near):
                continue
            best = (len(near), candidate, free, accent)
            if not near:
                break
        if best and not best[0]:
            break
    if best:
        _, candidate, free, accent = best
        used.append(candidate)
        recolored = colors.copy()
        recolored[free] = accent
        return recolored, accent[0]
    raise ValueError(f"{slug}: no distinct palette for {normal['name']}")


def elite_row(normal, pose_row, company, material, colors, accent):
    role = normal['archetype']
    person = normal['people']
    marker = ROLE[role][0 if person else 1]
    fitted = f'{marker} in {material}' if person else f'{marker}, textured like {material}'
    name = f"{normal['name']} of {company}"
    poses = {}
    for slot, beats in POSE_BEATS.items():
        line = pose_row['poses'][slot].rstrip('.')
        beat = ATTACK_BEATS[role] if slot == 'attack' else beats[person]
        layered = f'{line}; {beat}'
        # Keep the original gear and stance when a pose is already near the cap.
        poses[slot] = layered if len(re.findall(r"[A-Za-z0-9'-]+", layered)) <= 30 else line
    return {
        **normal,
        'rank': 'elite',
        'name': name,
        'details': f"{fitted}, edged in {accent}; {normal['details']}",
        'twist': f"{company} veteran; {normal['twist']}",
        'colors': colors,
        'held': pose_row['held'],
        'poses': poses,
    }


def build():
    base = json.loads(OUT.read_text())
    profiles = read_profiles()
    types = {t['id']: t for t in base['types']}
    if profiles.keys() != types.keys():
        raise ValueError('elite profiles and enemy types differ')
    groups = {role: index // 4 for index, (_, role, _) in enumerate(base['arch'])}
    if set(groups) != set(ROLE) or set(groups) != set(ATTACK_BEATS):
        raise ValueError('elite role notes and enemy archetypes differ')

    result = {}
    for source in ('E-0403', 'E-0432'):
        exp, = (ROOT / 'experiments').glob(f'{source}-*')
        for tf in sorted((exp / 'table').glob('*.json')):
            slug = tf.stem
            table = json.loads(tf.read_text())
            posed = json.loads((exp / 'poses' / tf.name).read_text())
            if slug in result or len(table) != len(posed):
                raise ValueError(f'{slug}: duplicate type or missing pose rows')
            faction = [rgb(hex_color) for _, hex_color in types[slug]['palette']]
            used = [[rgb(hex_color) for _, hex_color in row['colors']] for row in table]
            rows = []
            for row, pose in zip(table, posed):
                if any(row[k] != pose[k] for k in ('name', 'rank', 'archetype')):
                    raise ValueError(f"{slug}: poses do not match {row['name']}")
                rows.append({**row, **pose})
                if row['rank'] == 'normal':
                    company, material = profiles[slug][groups[row['archetype']]]
                    colors, accent = elite_palette(row, faction, used, slug)
                    rows.append(elite_row(row, pose, company, material, colors, accent))
            expected = {(role, rank) for role in groups for rank in ('normal', 'elite', 'boss')}
            if len(rows) != len(expected) or {(row['archetype'], row['rank']) for row in rows} != expected:
                raise ValueError(f'{slug}: expected all 48 archetype and rank pairs')
            if any(set(row['poses']) != set(POSE_BEATS) or bool(row.get('splash')) != (row['rank'] == 'boss') for row in rows):
                raise ValueError(f'{slug}: incomplete poses or splash assignment')
            result[slug] = rows
    if result.keys() != profiles.keys():
        raise ValueError('elite source tables and profiles differ')
    if len({row['name'] for rows in result.values() for row in rows if row['rank'] == 'elite'}) != 560:
        raise ValueError('elite names must be unique')
    return '{"arch":' + json.dumps(base['arch'], ensure_ascii=False) + ',\n"types":[\n' + ',\n'.join(
        json.dumps({k: v for k, v in kind.items() if k != 'rows'}, ensure_ascii=False)[:-1]
        + ',"rows":[\n' + ',\n'.join(json.dumps(row, ensure_ascii=False) for row in result[slug]) + '\n]}'
        for slug, kind in types.items()
    ) + '\n]}\n'


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='verify the generated table is current')
    args = parser.parse_args()
    data = build()
    if args.check:
        if OUT.read_text() != data:
            raise SystemExit('enemy-concepts-data.json is stale')
    else:
        OUT.write_text(data)
    print('35 types, 1,680 concepts and pose sets, 560 boss splash poses')
