#!/usr/bin/env python3
"""Prestige's ladder, its tiers and its numbers (after fort.py, items.py, finds.py):

    content/prestige/rungs.json                 111 rungs: what each opens; what it asks, adds to the manpower and gives is the paper's (balance.json)
    content/prestige/tiers.json                 22 tiers, each from a rung on; the first, 0, from nothing
    content/prestige/numbers.json
    content/text/en/prestige/tiers.json

The ladder is that which v5 works out from five lists of its paper (v5/ladder.mts). Here it is written out, and no code makes it again.
"""
import json

from rows import CONTENT, HERE, hundredths, key, share, star, stop, write_balance, write_rows, write_words

LADDER = json.loads((HERE / 'v5' / 'ladder.json').read_text())
# What v5's items are called here. "generic" is for any skill, "best" for the main one.
ITEMS = {
    ('heal', None): 'healing-potion', ('skillXp', 'generic'): 'book-of-any-skill', ('raise', 'generic'): 'raise-any-skill', ('raise', 'best'): 'raise-main-skill',
    ('addSkill', 'craft'): 'add-craft-skill', ('addSkill', 'martial'): 'add-fighting-skill', ('reroll', None): 'reroll-orb', ('exalt', None): 'exalt-orb',
    ('attrTrade', None): 'attribute-trade', ('rerollAttack', None): 'new-attack', ('annul', None): 'forget-skill',
}
SOMEBODY = ('recruit', 'captive')
FINDS = {'recruit': 'recruit', 'captive': 'captive', 'relicUnknown': 'relic', 'box': 'chest'}
# The designer's: 2988 (the Guild Hall counts to ten); 612 (three weeks of grace, one back every twelve weeks).
EPITHETS_FOR_ALL = 10


def item(given):
    name = ITEMS.get((given['kind'], given.get('form'))) or stop(f'no item for {given}')
    return {'GiveItem': {'item': name, **({'star': star(given['star'])} if given.get('star') else {})}}


def find(kind, stars, worth=None):
    return {'AddCovered': {'kind': FINDS[kind], 'star': star(stars), 'weWereThere': False,
                           **({'worth': hundredths(worth)} if worth else {}), **({'hasMoreLeans': True} if kind in SOMEBODY else {})}}


def gives(rung):
    first = item(rung['item']) if rung['kind'] == 'item' else find(rung['kind'], rung['star'], rung.get('worth'))
    return [first, *(item(more) for more in rung.get('extra', []))]


def rung_key(number):
    return f'rung-{number}'


# The start of a game (D-1103 points 4403 to 4416, prestige-gates.md). The first tier comes with the gate's Prestige, at the end of week 1. Its event brings a worker for a
# Prestige building and a fighter, a man and a woman as in its pictures, both of the country's people.
BUILDINGS = json.loads((CONTENT / 'fort/buildings.json').read_text())
SKILLS = [row['key'] for row in json.loads((CONTENT / 'units/skills.json').read_text()) if row['group'] == 'combat']
FROM_START = {row['key'] for row in BUILDINGS if row.get('fromStart')} | {'war-room'}


def of_group(*groups):
    return [row['key'] for row in BUILDINGS if row['group'] in groups and row['key'] not in FROM_START]


AT_PRESTIGE = sorted({job['skill'] for row in BUILDINGS if row['group'] == 'prestige' for job in row.get('jobs', [])} - set(SKILLS))


def ticket(gender, skills):
    return {'AddCovered': {'kind': 'recruit', 'star': star(2), 'weWereThere': False, 'oneOf': skills, 'leans': [{'GenderLean': {'strength': 'guaranteed', 'gender': gender}}]}}


FIRST = {'rung-0': {'at': hundredths(LADDER['gate'][0]), 'manpower': 0, 'gives': [ticket('man', AT_PRESTIGE), ticket('woman', SKILLS)]}}
STEP = {'step-15': {'at': hundredths(15), 'manpower': 0, 'gives': []}}
# What opens at how much Prestige (point 4417).
OPENS_AT = {10: ['farm', 'work-yard', *of_group('prestige')], 15: of_group('morale'), 22: ['inn', *of_group('workshops'), 'mine', 'pasture', 'hunter-s-lodge'], 25: ['market'], 28: ['warehouse'], 34: ['reliquary'],
            51: ['arsenal'], 77: ['prison', 'training-ground'], 102: ['contracts-office', 'embassy'], 143: ['mail-room'], 271: ['holiday-room']}
# The Gate's tiers (point 4702), and the Love Interest of the player's own person (point 4711).
TIERS_AT, COURTING_AT = {77: {'building': 'gate', 'tier': 2}, 376: {'building': 'gate', 'tier': 3}, 1546: {'building': 'gate', 'tier': 4}}, 271
# The chest of 11 is gone, and the one of 25 (4417); in place of the potion of 22 there are goods (4419).
GONE = 11
GIVES_AT = {22: [{'Gain': {'what': {good: hundredths(10) for good in ('wood', 'water', 'vegetables')}}}], 25: []}
TIERS = [(None, 'Nameless'), (0, LADDER['standings'][0][1]), *LADDER['standings'][1:]]
rungs = {rung_key(number): {'at': hundredths(rung['at']), 'manpower': hundredths(rung['manpower']), 'gives': GIVES_AT.get(rung['at'], gives(rung))} for number, rung in enumerate(LADDER['rungs'], 1)}
chests = {f'chest-{number}': {'at': hundredths(box['at']), 'manpower': 0, 'gives': [find('box', box['star'], box['worth'])]} for number, box in enumerate(LADDER['boxes'], 1) if box['at'] != GONE}
ladder = FIRST | STEP | rungs | chests
OPENS = {one: OPENS_AT.pop(row['at'] // 100) for one, row in ladder.items() if row['at'] % 100 == 0 and row['at'] // 100 in OPENS_AT}
if OPENS_AT:
    stop(f'no rung at {list(OPENS_AT)}')
OPEN = {*FROM_START, *(building for opened in OPENS.values() for building in opened)}
if free := [row['key'] for row in BUILDINGS if row['key'] not in OPEN and not row.get('needs')]:
    stop(f'{free} could be built from the first day')
if len({row['at'] for row in ladder.values()}) != len(ladder):
    stop('two rungs ask for the same')

write_rows('prestige/rungs.json', [{'key': one, 'opens': OPENS.get(one, []), 'opensTiers': [TIERS_AT[at]] if (at := row['at'] // 100) in TIERS_AT else [], 'opensCourting': at == COURTING_AT, 'letsTheFortGrow': one in FIRST, 'isOfOurCountry': one in FIRST} for one, row in ladder.items()], 111)
write_balance('prestige/rungs', ladder)
write_rows('prestige/tiers.json', [{'key': key(name), 'order': order, 'from': None if first is None else rung_key(first)} for order, (first, name) in enumerate(TIERS)], 22)
write_words('prestige/tiers.json', {key(name): {'name': name} for _, name in TIERS})
write_rows('prestige/numbers.json', [{'key': 'prestige', 'epithetsForAll': EPITHETS_FOR_ALL, 'graceWeeks': LADDER['grace']['weeks'], 'graceBackEvery': LADDER['grace']['refillWeeks']}], 1)
write_balance('prestige/numbers', {'prestige': {'forWork': hundredths(LADDER['buildingPerW']), 'ownBonus': share(LADDER['bonusEff'])}})
