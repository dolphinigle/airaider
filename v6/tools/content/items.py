#!/usr/bin/env python3
"""The sixteen kinds of items and the 22 battle items: v5's lists, the plain names of Items.md, worths by the paper's levels."""
import math

from rows import experiment, hundredths, key, stop, v5, write_balance, write_rows, write_words

V5 = v5()
LOOT = V5['params']['loot']
# In the order they are shown: key; v5's name; whether one is for a single skill; its words.
KINDS = [
    ('raise-skill', 'raise:specific', 'always', {'name-with-skill': 'Raise {skill}'}),
    ('raise-any-skill', 'raise:generic', None, {'name': 'Raise any skill'}),
    ('raise-main-skill', 'raise:best', None, {'name': 'Raise the main skill'}),
    ('risky-star', 'raise:volatile', 'sometimes', {'name': 'Risky star', 'name-with-skill': 'Risky star for {skill}'}),
    ('add-craft-skill', 'addSkill:craft', None, {'name': 'Add a craft skill'}),
    ('add-fighting-skill', 'addSkill:martial', None, {'name': 'Add a fighting skill'}),
    ('risky-new-skill', 'addSkill:volatile', None, {'name': 'Risky new skill'}),
    ('book-of-skill', 'skillXp:specific', 'always', {'name-with-skill': '{skill} book'}),
    ('book-of-random-skill', 'skillXp:random', None, {'name': 'Book of a random skill'}),
    ('book-of-any-skill', 'skillXp:generic', None, {'name': 'Book of any skill'}),
    ('attribute-trade', 'attrTrade', None, {'name': 'Attribute trade'}),
    ('healing-potion', 'heal', None, {'name': 'Healing potion'}),
    ('new-attack', 'rerollAttack', None, {'name': 'New attack'}),
    ('forget-skill', 'annul', None, {'name': 'Forget a skill'}),
    ('reroll-orb', 'reroll', None, {'name': 'Reroll orb'}),
    ('exalt-orb', 'exalt', None, {'name': 'Exalt orb'}),
]
WITHOUT_STAR = {'attrTrade', 'rerollAttack', 'annul'}
ALL_STARS = [halves / 2 for halves in range(2, 11)]
ONE_A_SQUAD = {'rope', 'map'}  # 1072, 1583.


def whole(number):
    """v5 rounds a half up."""
    return math.floor(number + 0.5)


def levels_of(old):
    """The level whose easy quest an item of each star is worth; a half star without one has the rounded middle of its neighbours'."""
    levels = {float(star): level for star, level in LOOT['itemLevel'][old].items()}
    stars = [star for star in ALL_STARS if min(levels) <= star <= max(levels)]
    return {star: levels.get(star) or whole((levels[star - 0.5] + levels[star + 0.5]) / 2) for star in stars}


def worths_of(old):
    """Items.md part 10, "Value in gold"."""
    if old == 'heal':
        return dict(zip(ALL_STARS, V5['params']['roster']['injuryFee']))
    levels = levels_of(old)
    if old in ('reroll', 'exalt'):
        ticket = LOOT['ticketValue']
        return {star: whole(ticket['base'] + ticket['perStar'] * (star - 1)) for star in levels}
    kind, _, form = old.partition(':')
    times = LOOT['skillXpScale'][form] if kind == 'skillXp' else 1
    is_less = kind == 'skillXp' and form != 'generic'
    return {star: whole(LOOT['easyReward'][level - 1] * times * (LOOT['skillXpOneStar'] if is_less and star == 1 else 1)) for star, level in levels.items()}


def items():
    if known := set(LOOT['itemLevel']) ^ {old for _, old, *_ in KINDS if old != 'heal'}:
        stop(f'kinds only one side knows: {known}')
    rows, worths, words = [], {}, {}
    for order, (one, old, names_skill, says) in enumerate(KINDS, 1):
        by_star = worths_of(old)
        rows.append({'key': one, 'order': order, 'stars': [] if old in WITHOUT_STAR else [int(star) if star == int(star) else star for star in by_star], 'namesSkill': names_skill})
        worths[one] = {'worths': [hundredths(worth) for worth in by_star.values()]}
        words[one] = says
    write_rows('items/items.json', rows, expect=16, may_be_empty=['stars'])
    write_words('items/items.json', words)
    write_balance('items/items', worths)


def upgrades_of_arsenal():
    """E-0648 upgrades.txt: "tier | v5's name | v6's name, = the same | what one sees"."""
    lines = (experiment('E-0648') / 'upgrades.txt').read_text().split('= Arsenal\n')[1].split('\n= ')[0].splitlines()
    names = [line.split(' | ') for line in lines if line and not line.startswith(('#', 'gold'))]
    return {old: old if new == '=' else new for _, old, new, _ in names}


def battle_items():
    unlocked_by, rows, words = upgrades_of_arsenal(), [], {}
    for item in V5['battleItems']:
        front, _, back = item['name'].partition(': ')
        name = f'{back} {front.lower()}' if back else item['name'].capitalize()  # "Coating: Venom" -> "Venom coating".
        is_free = item['unlock'] in V5['battleItemsFree']
        rows.append({'key': key(name), 'tier': item['tier'], 'goods': [key(good) for good in item['goods']], 'onlyFor': None if item['who'] == 'any' else key(item['who']),
                     'unlockedBy': None if is_free else f'arsenal/{key(unlocked_by[item["unlock"]])}', 'oneASquad': item['id'] in ONE_A_SQUAD})
        words[key(name)] = {'name': name}
    write_rows('items/battle-items.json', rows, expect=22)
    write_words('items/battle-items.json', words)


if __name__ == '__main__':
    items()
    battle_items()
