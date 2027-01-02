#!/usr/bin/env python3
"""Skills, peoples, traits, backgrounds, bodies, archetypes, dispositions and wounds, out of v5 and the design pages."""
import ast
import json
import re
import runpy
import sys

from rows import DESIGN, HERE, experiment, hundredths, key, share, stop, v5, write_rows, write_words

V5 = v5()
WORDS, PARAMS = V5['content'], V5['params']
NAMES = json.loads((HERE / 'names' / 'traits.json').read_text())
ATTRIBUTES = {short: key(name) for short, name in WORDS['ATTR_NAME'].items()}


def born(shifts):
    """{"STR": 10} in v5's tenths: one point of Strength."""
    return [{'stat': 'BornAttribute', 'of': ATTRIBUTES[one], 'plus': tenths * 10} for one, tenths in shifts.items()]


def attributes():
    # Whoever has no fighting skill fights by the attribute of the best one they have (Units.md part 10, "The main skill").
    fights_as = {'STR': 'melee', 'CON': 'melee', 'DEX': 'ranged', 'INT': 'magic', 'CHA': 'spirit'}
    each_point = {'CON': {'each': [{'stat': 'Hp', 'share': share(PARAMS['fight']['attrHp'])}]},
                  'INT': {'otherSkillsEach': share(PARAMS['roster']['intSkill'])},
                  'CHA': {'each': [{'stat': 'QuestGold', 'share': share(PARAMS['roster']['attrEffect'])}]}}
    write_rows('units/attributes.json', [
        {'key': ATTRIBUTES[one], 'order': order, 'fightsAs': fights_as[one], **each_point.get(one, {})}
        for order, one in enumerate(WORDS['ATTRS'], 1)], expect=5)
    write_words('units/attributes.json', {ATTRIBUTES[one]: {'name': name, 'short': one} for one, name in WORDS['ATTR_NAME'].items()})


def skills():
    def group(name):
        return 'combat' if name in WORDS['BATTLE_SKILLS'] else 'common' if name in WORDS['COMMON_SKILLS'] else 'special'
    write_rows('units/skills.json', [
        {'key': key(name), 'group': group(name), 'attribute': ATTRIBUTES[WORDS['SKILL_ATTR'][name]], 'leastStar': WORDS['SKILL_MIN_STAR'].get(name),
         'element': {'Magic': 'always', 'Melee': 'sometimes', 'Ranged': 'sometimes'}.get(name)}
        for name in WORDS['ALL_SKILLS']], expect=21)
    # "I am good at treating wounds": how a letter calls it (E-0778), never by its name.
    def listed(file, begins):
        return ast.literal_eval(re.search(rf"^{re.escape(begins)}.*?(\['.*?'\])\)*$", (experiment('E-0778') / file).read_text(), re.MULTILINE).group(1))
    doing = dict(zip(listed('lists.py', 'SKILLS ='), listed('letters.py', 'SAY ='), strict=True))
    write_words('units/skills.json', {key(name): {'name': name, 'doing': doing[name]} for name in WORDS['ALL_SKILLS']})


def injuries():
    kinds = WORDS['INJURY_KINDS']
    write_rows('units/injuries.json', [{'key': kind, 'attribute': ATTRIBUTES[of['attr']]} for kind, of in kinds.items()], expect=5)
    stars = [f'{1 + half // 2}{"-and-a-half" if half % 2 else ""}' for half in range(9)]
    told = json.loads((HERE / 'names' / 'wound-memories.json').read_text())

    def by_star(of, says):
        return {star: {str(number): says(name) for number, name in enumerate(names, 1)} for star, names in zip(stars, of['names'], strict=True)}

    write_words('units/injuries.json', {
        kind: {**by_star(of, lambda name: name), 'got': by_star(of, lambda name: told[kind][name][0]), 'healed': by_star(of, lambda name: told[kind][name][1])}
        for kind, of in kinds.items()})


def peoples():
    names = WORDS['RACE_NAMES']
    write_rows('units/peoples.json', [
        {'key': one, 'weight': PARAMS['roster']['raceWeight'][one], 'bonuses': born(WORDS['RACE_ATTRS'][one]),
         'about': names[one]['ai'] if names[one]['ai'] != one else None}
        for one in WORDS['RACES']], expect=9)
    write_words('units/peoples.json', {one: {'name': names[one]['shown']} for one in WORDS['RACES']})


def where_a_trait_helps():
    """Each personality and background: +10% of one's own work in one building (4102), E-0772."""
    building_of = json.loads((HERE / 'names' / 'trait-buildings.json').read_text())
    table = runpy.run_path(str(experiment('E-0772') / 'traits.py'))['T']
    return {key(trait): {'stat': 'UnitWork', 'of': building_of[building], 'share': 10_000} for _, trait, building, _, _ in table}


def traits():
    helps = where_a_trait_helps()
    fight, morale, wage = PARAMS['fight']['traits'], PARAMS['morale']['traitMorale'], PARAMS['roster']['traitWage']
    more = {
        'temperate': [{'stat': 'Wage', 'share': share(wage['Temperate'])}, {'stat': 'QuestGold', 'share': -5_000}],
        'greedy': [{'stat': 'Wage', 'share': share(wage['Greedy'])}, {'stat': 'QuestGold', 'share': 5_000}],
        'diligent': [{'stat': 'UnitWork', 'share': share(PARAMS['base']['diligentMod'])}],
        'lazy': [{'stat': 'UnitWork', 'share': share(PARAMS['base']['lazyMod'])}],
        'tall': [{'stat': 'Damage', 'share': share(fight['tallDamage'])}, {'stat': 'Cooldown', 'share': share(fight['tallCooldown'])}],
        'short': [{'stat': 'Damage', 'share': share(fight['shortDamage'])}],
        'sharp-eyed': [{'stat': 'Crit', 'plus': share(fight['sharpCrit'])}],
    }
    rows, words = [], {}

    def add(name, group, **fields):
        one = key(name)
        bonuses = born(WORDS['TRAIT_ATTRS'].get(name, {})) + more.pop(one, [])
        if name in morale:
            bonuses.append({'stat': 'TraitMood', 'plus': hundredths(morale[name])})
        if group == 'personality':
            bonuses.append(helps[one])
        rows.append({'key': one, 'group': group, **fields, 'bonuses': bonuses})
        words[one] = {'name': name, **({'woman': NAMES['women'][one]} if one in NAMES['women'] else {})}

    def pairs(group, all_pairs):
        for a, b in all_pairs:
            for one, other in ((a, b), (b, a)):
                stronger = f'very-{key(one)}' if group == 'looks' else None
                add(one, group, opposite=key(other), stronger=stronger)

    looks = [pair for pair in WORDS['BODY_AXES'] if 'Ugly' in pair]
    pairs('body', [pair for pair in WORDS['BODY_AXES'] if pair not in looks])
    pairs('looks', looks)
    for name in ('Very Handsome', 'Very Ugly'):
        add(name, 'looks')
    pairs('height', [WORDS['SIZE_TRAITS']])
    pairs('personality', WORDS['PERSONALITY_PAIRS'])
    for name in WORDS['MARKS']:
        # Nobody is born with a scar (Units.md part 10, "A child of two mercs").
        add(name, 'mark', isNotInherited=name == 'Scarred' or None)
    for name in WORDS['MOODS']:
        add(name, 'mood')
    for name, weight in PARAMS['relations']['orientation'].items():
        add(name, 'orientation', weight=weight)
    if more:
        stop(f'no such trait: {sorted(more)}')
    write_rows('units/traits.json', rows, expect=8 + 4 + 2 + 24 + 2 + 4 + 4)
    write_words('units/traits.json', words)


def backgrounds():
    helps = where_a_trait_helps()
    merged = json.loads((HERE / 'names' / 'background-styles.json').read_text())
    class_of = {style: f'{key(skill)}/{key(style)}' for skill, styles in WORDS['FIGHT_STYLES'].items() for style in styles if style != 'Unorthodox'}
    rows, words = [], {}
    for line in (experiment('E-0710') / 'backgrounds' / 'defs.txt').read_text().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        _, name, who, covers, suits = line.split('|')
        one = key(name)
        rows.append({'key': one, 'suits': [key(skill) for skill in suits.split(',')], 'bonuses': [helps[one]], 'covers': covers.strip(),
                     'styles': merged.get(one) or [class_of[style] for style in WORDS['BACKGROUND_STYLES'].get(name, [])]})
        words[one] = {'name': name, 'about': who}
    page = (DESIGN / 'backgrounds.md').read_text()
    for row in rows:
        name = words[row['key']]['name']
        if f'| **{name}** | {words[row["key"]]["about"]}' not in page:
            stop(f'{name} reads otherwise in backgrounds.md')
    write_rows('units/backgrounds.json', rows, expect=38)
    write_words('units/backgrounds.json', words)


def bodies():
    """The tables of body-types.md: the word on the screen, in brackets the one of the drawings, and the words for whoever draws."""
    rows, gender = {}, None
    for line in (DESIGN / 'body-types.md').read_text().splitlines():
        if line.startswith('## '):
            gender = {'Women': 'ofWoman', 'Men': 'ofMan'}.get(line[3:].strip())
        if gender and line.startswith('| **'):
            name, _, _, painter = [cell.strip() for cell in line.strip('| \n').split(' | ')]
            name = name.split('**')[1]
            rows.setdefault(key(name), {'key': key(name), 'name': name})[gender] = painter.strip('"')
    words = {one: {'name': row.pop('name')} for one, row in rows.items()}
    write_rows('units/bodies.json', list(rows.values()), expect=13)
    write_words('units/bodies.json', words)


def characters():
    data = json.loads((DESIGN / 'archetypes-data.json').read_text())
    genders = {'any': ['man', 'woman'], 'man': ['man'], 'woman': ['woman']}
    write_rows('units/archetypes.json', [
        {'key': key(one['name']), 'genders': genders[one['gender']], 'traits': [key(trait) for trait in one['traits']],
         'clashes': [key(trait) for trait in one['clashes']], 'peoples': one['races'], 'disposition': key(one['disposition']), 'about': one['who']}
        for one in data['archetypes']], expect=165)
    words = {}
    for one in data['archetypes']:
        name = one['name']
        man, woman = NAMES['archetypes'].get(name, (None, None))
        words[key(name)] = {'name': man, 'woman': woman} if man else {'name': name[0].upper() + name[1:]}
        if '/' in name and not man:
            stop(f'{name!r} needs its two names in names/traits.json')
    write_words('units/archetypes.json', words)
    write_rows('units/dispositions.json', [
        {'key': key(one['name']), 'about': one['who'], 'onlyWhenPicked': one['onlyWhenPicked']} for one in data['dispositions']], expect=31)
    write_words('units/dispositions.json', {key(one['name']): {'name': one['name']} for one in data['dispositions']})
    ends = {frozenset(map(key, pair)) for pair in data['pairs']}
    if ends != {frozenset(map(key, pair)) for pair in WORDS['PERSONALITY_PAIRS']}:
        stop('the twelve pairs of archetypes-data.json are not those of v5')


if __name__ == '__main__':
    for convert in (attributes, skills, injuries, peoples, traits, backgrounds, bodies, characters):
        convert()
    sys.exit(0)
