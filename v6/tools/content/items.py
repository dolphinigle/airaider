#!/usr/bin/env python3
"""The sixteen kinds of items and the 22 battle items: v5's lists, the plain names of Items.md, worths by the paper's levels."""
import json
import math

from rows import CONTENT, experiment, hundredths, key, share, star, stop, v5, write_balance, write_rows, write_words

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
# How rare, by v5's number of it: its key and its name.
RARITIES = ['Common', 'Common+', 'Uncommon', 'Uncommon+', 'Rare', 'Rare+', 'Epic', 'Epic+', 'Legendary', 'Legendary+', 'Mythic', 'Mythic+', 'Mythic++']
RARITY_KEYS = [name.lower().replace('++', '-plus-plus').replace('+', '-plus') for name in RARITIES]
WORDS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11, 12]]
OUT_OF = 10_000_000  # The rarest has a share of 0.0005%.
INVENTORY = V5['params']['inventory']
# Items.md part 10, "The sixteen kinds".
DOES = {
    'raise-skill': {'RaisesStar': {'which': 'picked'}},
    'raise-any-skill': {'RaisesStar': {'which': 'picked'}},
    'raise-main-skill': {'RaisesStar': {'which': 'main'}},
    'risky-star': {'RaisesStar': {'which': 'picked', 'fails': share(1 - INVENTORY['volatileUp'])}},
    'add-craft-skill': {'TeachesSkill': {'from': [{'group': 'special', 'fewerThan': INVENTORY['craftMax']}]}},
    'add-fighting-skill': {'TeachesSkill': {'from': [{'group': 'combat', 'fewerThan': 1}]}},
    'risky-new-skill': {'TeachesSkill': {'from': [{'group': 'combat', 'fewerThan': 2}, {'group': 'special', 'fewerThan': 15}], 'losesOne': True}},
    'book-of-skill': {'GivesXp': {'which': 'picked', 'alsoCaptives': True}},
    'book-of-random-skill': {'GivesXp': {'which': 'random', 'alsoCaptives': True}},
    'book-of-any-skill': {'GivesXp': {'which': 'picked', 'alsoCaptives': True}},
    'attribute-trade': {'TradesAttributes': {'alsoCaptives': True}},
    'healing-potion': {'HealsWound': {}},
    'new-attack': {'DealsAttack': {}},
    'forget-skill': {'MakesForget': {'needs': 3, 'atLeast': 1.5}},  # 3262, 3847, 3903.
    'reroll-orb': {'RerollsRelic': {}},
    'exalt-orb': {'ExaltsRelic': {}},
}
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


def odds_in_chest(of_star):
    """v5 loot/table.ts, tierOdds and boxIr: every word above Common so many times, Common what is left, and no word likelier than the one below it."""
    base = LOOT['base']
    words = [sum(base[one] for one in word) for word in WORDS]
    times = (1 + LOOT['boxTopIr']) ** ((of_star - 1) / 4)
    chances = [0] + [word / sum(words) * times for word in words[1:]]
    chances[0] = 1 - sum(chances)
    pools = []
    for chance in chances:
        pools.append([chance])
        while len(pools) > 1 and sum(pools[-2]) / len(pools[-2]) < sum(pools[-1]) / len(pools[-1]):
            pools[-2:] = [pools[-2] + pools[-1]]
    even = [sum(pool) / len(pool) for pool in pools for _ in pool]
    return [round(OUT_OF * even[at] * base[one] / words[at]) for at, word in enumerate(WORDS) for one in word]


def rarities():
    odds = {one: odds_in_chest(one) for one in ALL_STARS}
    write_rows('items/rarities.json', [{'key': one, 'order': order} for order, one in enumerate(RARITY_KEYS, 1)], expect=13)
    write_words('items/rarities.json', {one: {'name': name} for one, name in zip(RARITY_KEYS, RARITIES)})
    write_balance('items/rarities', {one: {'odds': [[star(of_star), row[at]] for of_star, row in odds.items()]} for at, one in enumerate(RARITY_KEYS)})


def cells_of(old, rows):
    """At which of v5's rarities it is found, and with which stars there. None: as many as are paid for."""
    found = {}
    for row in rows:
        for at, things in row['cells'].items():
            for thing in things:
                kind, *rest = thing.split(':')
                name = ':'.join(part for part in rest if not part[0].isdigit())
                if kind == 'item' and name == old:
                    found.setdefault(int(at), []).extend(float(part) for part in rest if part[0].isdigit())
    return dict(sorted(found.items()))


def rarities_of(old, stars):
    """The most common one it is found at with so many stars; for stars it is never found with, a step for each half star from the nearest."""
    cells = cells_of(old, LOOT['rows'] + V5['params']['factions']['lootRows']) or stop(f'{old} has no rarity')
    if not any(cells.values()):
        return [min(cells)] * max(1, len(stars))
    first = {}
    for at, some in cells.items():
        for one in some:
            first.setdefault(one, at)
    nearest = lambda one: min(first, key=lambda other: abs(other - one))
    return [first[one] if one in first else min(len(RARITIES) - 1, first[nearest(one)] + round((one - nearest(one)) * 2)) for one in stars]


def numbers():
    write_rows('items/numbers.json', [{'key': 'items', 'sellShare': share(INVENTORY['sellShare'])}], expect=1)
    write_balance('items/numbers', {'items': {'battleItemWork': [share(work) for work in V5['params']['quest']['itemWp']]}})


def items():
    if known := set(LOOT['itemLevel']) ^ {old for _, old, *_ in KINDS if old != 'heal'}:
        stop(f'kinds only one side knows: {known}')
    rows, worths, words = [], {}, {}
    for order, (one, old, names_skill, says) in enumerate(KINDS, 1):
        by_star = worths_of(old)
        stars = [] if old in WITHOUT_STAR else [star(one) for one in by_star]
        rows.append({'key': one, 'order': order, 'stars': stars, 'does': DOES[one], 'namesSkill': names_skill,
                     'rarities': [RARITY_KEYS[at] for at in rarities_of(old, list(by_star))],
                     'found': [{'rarity': RARITY_KEYS[at], 'stars': [star(one) for one in some]} for at, some in cells_of(old, LOOT['rows']).items()]})
        worths[one] = {'worths': [hundredths(worth) for worth in by_star.values()]}
        words[one] = says
    write_rows('items/items.json', rows, expect=16, may_be_empty=['stars'])
    # What each does is written there by hand, and stays.
    was = json.loads((CONTENT / 'text/en/items/items.json').read_text())
    write_words('items/items.json', {one: {**was.get(one, {}), **says} for one, says in words.items()})
    write_balance('items/items', worths)


def upgrades_of_arsenal():
    """E-0648 upgrades.txt: "tier | v5's name | v6's name, = the same | what one sees"."""
    lines = (experiment('E-0648') / 'upgrades.txt').read_text().split('= Arsenal\n')[1].split('\n= ')[0].splitlines()
    names = [line.split(' | ') for line in lines if line and not line.startswith(('#', 'gold'))]
    return {old: old if new == '=' else new for _, old, new, _ in names}


def what_it_does(item):
    """What v5's "effect" of a battle item stands for (P.items). What only answers a mod says what is left of it."""
    numbers, effect = V5['params']['items'], item['effect']
    gain = lambda more: share(1 + more)
    raises = lambda stat, more: [{'Raises': {'bonuses': [{'stat': stat, 'share': share(more)}]}}]
    answers = lambda mod, leaves=None, squad=None: {'Answers': {'mod': key(mod), **({'leaves': [leaves]} if leaves else {}), **({'squadHits': squad} if squad else {})}}
    if effect == 'soften':
        left = numbers['elite'][item['elite']][1]
        by = {'Undying': lambda: {'RisesOnce': {'hp': share(left)}}, 'Ironclad': lambda: {'TakesLess': {'by': share(1 / left - 1)}},
              'Frenzied': lambda: {'ActsFaster': {'by': share(left - 1)}}, 'Herculean': lambda: {'HitsMore': {'by': share(left - 1)}}}
        return [answers(item['elite'], by[item['elite']](), gain(numbers['t4Gain']))]
    damage = {'Chaos': 'dark'}.get(item.get('type'), key(item.get('type', 'none')))
    return {
        'rope': lambda: [{'HelpsAtChecks': {'plus': share(numbers['rope'])}}],
        'map': lambda: [{'HelpsAtChecks': {'times': gain(numbers['map'])}}],
        'whetstone': lambda: raises('Damage', numbers['whetstone']),
        'jack': lambda: raises('Hp', numbers['jack']),
        'draught': lambda: [{'HealsOnce': {'below': share(numbers['draughtBelow']), 'hp': share(numbers['draughtHeal'])}}],
        'salts': lambda: [{'StandsUpOnce': {'hp': share(numbers['saltsHp'])}}],
        'counter': lambda: [answers(item['mod'], squad=gain(numbers['t3Gain']))],
        'ward': lambda: [answers(item['mod'], {'HitsMore': {'by': share(V5['params']['fight']['counter']['touched'] * numbers['ward'] - 1), 'with': damage}})],
        'bomb': lambda: [answers(item['mod']), {'ThrowsBombs': {'damage': damage, 'size': share(numbers['bombShare']), 'everySeconds': numbers['bombEvery'], 'whereAnswered': share(numbers['bombSkin'])}}],
    }[effect]()


def battle_items():
    unlocked_by, rows, words = upgrades_of_arsenal(), [], {}
    for item in V5['battleItems']:
        front, _, back = item['name'].partition(': ')
        name = f'{back} {front.lower()}' if back else item['name'].capitalize()  # "Coating: Venom" -> "Venom coating".
        is_free = item['unlock'] in V5['battleItemsFree']
        rows.append({'key': key(name), 'tier': item['tier'], 'goods': [key(good) for good in item['goods']], 'onlyFor': None if item['who'] == 'any' else key(item['who']),
                     'unlockedBy': None if is_free else f'arsenal/{key(unlocked_by[item["unlock"]])}', 'oneASquad': item['id'] in ONE_A_SQUAD, 'does': what_it_does(item)})
        words[key(name)] = {'name': name}
    write_rows('items/battle-items.json', rows, expect=22)
    write_words('items/battle-items.json', words)


if __name__ == '__main__':
    rarities()
    numbers()
    items()
    battle_items()
