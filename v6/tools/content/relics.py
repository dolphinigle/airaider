#!/usr/bin/env python3
"""What relics can do (Relics.md part 9), and the 2,112 finished things of E-0660. Run it after fort.py and units.py: effects are named by their keys."""
import json

from rows import CONTENT, experiment, hundredths, key, share, star, stop, v5, write_balance, write_rows, write_words

V5 = v5()
MORALE = V5['params']['morale']
A_HALF, THREE_TENTHS = 50, 30


def one(stat, of=None, plus=None, percent=None):
    return [{'stat': stat, **({'of': of} if of else {}), **({'plus': plus} if plus else {}), **({'share': share(percent / 100)} if percent else {})}]


# Key: Value star it opens at, what it gives for a star.
OTHERS = {
    'damage': (3, one('Damage', percent=4)),
    'hp': (3, one('Hp', percent=4)),
    # The paper keeps Terror on its own scale; the game shows it on Morale's (Needs.md, "Terror").
    'morale': (4, one('Morale', plus=hundredths(MORALE['roomRelicPerPoint'])) + one('Dread', plus=hundredths(MORALE['cellRelicPerPoint'] / MORALE['thrallWeight']))),
    'thrifty': (4, one('Takes', percent=-6)),
    'all-skills': (4, one('SkillLevel', plus=THREE_TENTHS)),
    'all-attributes': (4, one('Attribute', plus=THREE_TENTHS)),
    'squad-leader': (4, one('LeadsSquad', percent=2)),
    'prodigy-fighter': (4, one('ImprovisedDamage', percent=10)),
}


RELIC = V5['params']['relic']
MERC = {'StandingIs': {'who': 'A', 'standing': 'merc'}}
# For whom it does nothing else: Relics.md part 9, "Serves".
SERVES = {'damage': [MERC], 'hp': [MERC], 'squad-leader': [MERC], 'prodigy-fighter': [MERC, {'IsNoFighter': {'who': 'A'}}]}


def keys_of(path):
    return [row['key'] for row in json.loads((CONTENT / path).read_text())]


def effects(shown):
    """The rows, and for each effect as E-0660 calls it the key it has here: a building is called there by its first tier's name."""
    skills, attributes = set(keys_of('units/skills.json')), set(keys_of('units/attributes.json'))
    names = json.loads((CONTENT / 'text/en/fort/buildings.json').read_text())
    building_of = {key(says['tier-1']): building for building, says in names.items()}
    if len(building_of) != len(names):
        stop('two buildings begin with the same name')
    key_of, rows, gives, words = {}, [], {}, {}
    for old, name in shown:
        new, weight, serves = old, None, SERVES.get(old)
        if old in OTHERS:
            opens_at, bonuses = OTHERS[old]
            words[new] = {'name': name}
        elif old in skills:
            opens_at, bonuses, serves = 1, one('SkillLevel', of=old, plus=A_HALF), [{'HasSkill': {'who': 'A', 'skill': old}}]
        elif old in attributes:
            opens_at, bonuses = 3, one('Attribute', of=old, plus=A_HALF)
        elif new := building_of.get(key(name)):
            opens_at, bonuses, weight, serves = 2, one('UnitWork', of=new, percent=6), share(0.5), [{'MayWorkIn': {'who': 'A', 'building': new}}]
        else:
            stop(f'{old} is no skill, attribute, building or other effect')
        key_of[old] = new
        rows.append({'key': new, 'opensAt': opens_at, 'weight': weight, 'serves': serves})
        gives[new] = {'bonuses': bonuses}
    write_rows('relics/effects.json', rows, expect=66)
    write_words('relics/effects.json', words)
    write_balance('relics/effects', gives)
    return key_of


def relics(table, key_of):
    rows, words = [], {}
    for effect, star, number, kind, name, story, _for_the_artist, tag in table:
        picture = f'{effect}-{star}-{number}'
        rows.append({'key': picture, 'effect': key_of[effect], 'star': star, 'tag': key(tag)})
        words[picture] = {'name': name, 'kind': kind, 'story': story}
    write_rows('relics/relics.jsonl', rows, expect=2112)
    write_words('relics/relics.json', words)
    write_rows('relics/tags.json', [{'key': tag} for tag in {row['tag'] for row in rows}], expect=34)
    write_words('relics/tags.json', {tag: {'name': tag.replace('-', ' ').capitalize()} for tag in {row['tag'] for row in rows}})


def numbers():
    price = V5['params']['loot']['ticketValue']
    write_rows('relics/numbers.json', [{
        'key': 'relics', 'places': RELIC['slots'], 'howMany': [[star(float(of_star)), odds] for of_star, odds in sorted(RELIC['count'].items(), key=lambda one: float(one[0]))],
        'above': share(RELIC['overCap']), 'price': hundredths(price['base']), 'priceEachStar': hundredths(price['perStar']), 'sellShare': share(V5['params']['captives']['marketCut'])}], expect=1)
    write_balance('relics/numbers', {'relics': {'values': [hundredths(value) for value in RELIC['valueRows']]}})


if __name__ == '__main__':
    numbers()
    source = json.loads((experiment('E-0660') / 'table.json').read_text())
    relics(source['rows'], effects(source['effects']))
