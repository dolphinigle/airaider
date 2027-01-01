#!/usr/bin/env python3
"""Prestige's ladder, its tiers and its numbers (after fort.py, items.py, finds.py):

    content/prestige/rungs.json                 110 rungs: what each asks, adds to the manpower and gives is the paper's (balance.json)
    content/prestige/tiers.json                 21 tiers, each from a rung on; the first from nothing
    content/prestige/numbers.json
    content/text/en/prestige/tiers.json

The ladder is that which v5 works out from five lists of its paper (v5/ladder.mts). Here it is written out, and no code makes it again.
"""
import json

from rows import HERE, hundredths, key, share, star, stop, write_balance, write_rows, write_words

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


rungs = {rung_key(number): {'at': hundredths(rung['at']), 'manpower': hundredths(rung['manpower']), 'gives': gives(rung)} for number, rung in enumerate(LADDER['rungs'], 1)}
chests = {f'chest-{number}': {'at': hundredths(box['at']), 'manpower': 0, 'gives': [find('box', box['star'], box['worth'])]} for number, box in enumerate(LADDER['boxes'], 1)}
ladder = rungs | chests
if len({row['at'] for row in ladder.values()}) != len(ladder):
    stop('two rungs ask for the same')

write_rows('prestige/rungs.json', [{'key': one} for one in ladder], 110)
write_balance('prestige/rungs', ladder)
write_rows('prestige/tiers.json', [{'key': key(name), 'order': order, 'from': rung_key(first) if first else None} for order, (first, name) in enumerate(LADDER['standings'], 1)], 21)
write_words('prestige/tiers.json', {key(name): {'name': name} for _, name in LADDER['standings']})
write_rows('prestige/numbers.json', [{'key': 'prestige', 'epithetsForAll': EPITHETS_FOR_ALL, 'graceWeeks': LADDER['grace']['weeks'], 'graceBackEvery': LADDER['grace']['refillWeeks']}], 1)
write_balance('prestige/numbers', {'prestige': {'forWork': hundredths(LADDER['buildingPerW']), 'ownBonus': share(LADDER['bonusEff'])}})
