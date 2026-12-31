#!/usr/bin/env python3
"""What loot is made of: the nineteen rows, what comes from quests of each difficulty, the Prestige ladder's further promises, the numbers (Finds.md part 9)."""
from items import ALL_STARS, KINDS, RARITY_KEYS, WORDS
from rows import hundredths, key, share, star, stop, v5, write_balance, write_rows

V5 = v5()['params']
LOOT, TICKETS = V5['loot'], V5['tickets']
UNITS = LOOT['unitTicket']
ITEMS = {old: one for one, old, *_ in KINDS}
STANDS = {'always': None, 'goods': None, 'prison': 'prison', 'reliquary': 'reliquary'}  # What of goods is open goes by the level.
OUT_OF = 10_000_000
STRENGTHS = ['guaranteed', 'probably', 'maybe']  # v5 roster/tickets.ts, DEALT: what a row's weights stand for.
CHEST_FROM = {'easy': 1, 'medium': 3, 'hard': 4, 'nightmare': 5}  # v5 loot/index.ts, boxDifficulty.


def found(row, kind):
    """At which rarity, and with which stars there."""
    return [{'rarity': RARITY_KEYS[int(at)], 'stars': [star(float(thing.split(':')[1])) for thing in things]} for at, things in row['cells'].items() if things[0].startswith(kind)]


def holds(row):
    what = next(iter(row['cells'].values()))[0].split(':')
    if what[0] == 'item':
        return {'HoldsItem': {'item': ITEMS[':'.join(part for part in what[1:] if not part[0].isdigit())]}}
    if what[0] == 'goods':
        return {'HoldsGoods': {'tiers': [RARITY_KEYS[int(at)] for at in row['cells']]}}
    if what[0] in ('recruit', 'captive'):
        return {'HoldsUnit': {'as': 'merc' if what[0] == 'recruit' else 'captive', 'rarities': [RARITY_KEYS[int(at)] for at in row['cells']]}}
    return {'relic': lambda: {'HoldsRelic': {'found': found(row, 'relic')}}, 'box': lambda: {'HoldsChest': {'found': found(row, 'box')}}}[what[0]]()


def rows():
    names, weights = {'anyXp': 'book-of-any-skill', 'box': 'chest'}, {}
    made = []
    for row in LOOT['rows']:
        what = holds(row)
        name = what['HoldsItem']['item'] if 'HoldsItem' in what else names.get(row['row'], row['row'])
        needs = STANDS[row['unlock']]
        made.append({'key': name, 'holds': what, 'price': None if row['price'] == 1 else share(row['price']), 'needs': [{'BuildingStands': {'building': needs}}] if needs else []})
        weights[name] = {'weight': hundredths(LOOT['ticketWeights'].get(row['row'], row['weight']))}
    write_rows('finds/rows.json', made, expect=19)
    write_balance('finds/rows', weights)


def difficulties():
    base, made, throws = LOOT['base'], [], {}
    for one, words in LOOT['odds'].items():
        chances = {RARITY_KEYS[at]: round(OUT_OF * words[number] / sum(words) * base[at] / sum(base[other] for other in word)) for number, word in enumerate(WORDS) for at in word}
        people = UNITS['rolls'][one]
        made.append({'key': one, 'gold': share(LOOT['goldChance'][one]), 'rarities': {rarity: chance for rarity, chance in chances.items() if chance},
                     'most': star(people['cap']), 'chestFrom': CHEST_FROM[one], 'moreHalfStars': round(people['up'] * 2) or None})
        throws[one] = {'throws': share(people['workers'])}
    write_rows('finds/difficulties.json', made, expect=4)
    write_balance('finds/difficulties', throws)


def leans():
    """v5 throws a promised skill's star between two, each half star so many times as often as the one below."""
    made = []
    for whole, row in enumerate(TICKETS['unitBudget'], 1):
        low, high = row['star']
        stars = [low + step / 2 for step in range(round((high - low) * 2) + 1)]
        made.append({'key': f'from-{whole}', 'from': whole, 'howMany': row['count'], 'strengths': dict(zip(STRENGTHS, row['strength'])),
                     'stars': [[star(one), round(100_000 * TICKETS['leanStarDecay'] ** step)] for step, one in enumerate(stars)]})
    write_rows('finds/leans.json', made, expect=5)


def numbers():
    kinds = TICKETS['traitKinds']
    boxes = V5['prestige']['ladder']['boxes']
    if [box['star'] for box in boxes] != [1, 2, 3, 4, 5]:
        stop('the ladder has not one chest of each star')
    write_rows('finds/numbers.json', [{
        'key': 'finds', 'varies': {'from': share(1 - LOOT['variance']), 'until': share(1 + LOOT['variance'])}, 'mostThings': LOOT['draws'], 'unitCosts': hundredths(UNITS['token']), 'leastStar': star(UNITS['floor']),
        'tiersFrom': V5['quest']['tierStart'], 'chestPictures': 3, 'promisedFrom': 1.5, 'sure': 'guaranteed', 'askedSkill': key(V5['quest']['innSeekStrength']),
        'aboutSkill': share(TICKETS['skillShare']), 'aboutFighting': share(TICKETS['battleShare']), 'aboutElse': [['people', kinds['race']], ['gender', kinds['gender']], ['body', kinds['body']]],
        'atOnce': 5, 'waitWeeks': V5['roster']['metWeeks'], 'rareUnopened': star(V5['finds']['ticketStar']), 'rareOpened': star(V5['finds']['revealStar'])}], expect=1)
    write_balance('finds/numbers', {'finds': {
        'oneThrow': [[star(one), round(1000 * chance)] for one, chance in V5['roster']['ticketOne']],
        'unitWorths': [hundredths(int(LOOT['ticketValue']['base'] + LOOT['ticketValue']['perStar'] * (one - 1) + 0.5)) for one in ALL_STARS],
        'ordinaryWork': [hundredths(work) for work in V5['roster']['mercWp'][1:]],
        # What an easy quest of the level brings beside its gold (v5 roster/value.ts, outsideValue).
        'relicWorths': [hundredths(int(reward * (1 - LOOT['questGold']['easy']) + 0.5)) for reward in LOOT['easyReward']],
        'chestWorths': [hundredths(box['worth']) for box in boxes]}})


if __name__ == '__main__':
    rows()
    difficulties()
    leans()
    numbers()
