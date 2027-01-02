#!/usr/bin/env python3
"""The week's events and the small news (converter 10; the words of the list: events.py):

    content/events/events.jsonl                     when each comes, what it asks and does, its stories    (E-0553 table/final: four.jsonl, one.jsonl, fame.jsonl)
    content/records/news-kinds.json, news.jsonl     small news, and the fact each tells of                 (one.jsonl, slot "minor")
    content/big/en/events/<e00 ...>.json            "e0001": [[title, text], ...]: the stories in the order of the row
    content/big/en/records/news/<n00 ...>.json      "n0001": {"head": what stands before the title, "stories": [[title, text], ...]}

Rows that can't happen or give nothing are left out and counted (the designer, D-1103 point 4063).
"""
import collections
import json
import re

import events as of
from big_words import write_big
from events import EPITHETS, NAMES, ROMANCE, LeftOut, building, enemy, faction, good, named, people, relation, skill, squashed, story
from front_remarks import remark_on
from rows import at_least, key, star, stop, told, write_rows

# What the fact behind it brings by itself, and no row repeats: a raid's card and its gold, the hunt, a faction's first gift, a family's moods.
BROUGHT = {
    'Raiders are coming': {'raid_quest', 'extra_quest'}, 'The raid hit us': {'gold'}, 'A faction comes to collect': {'raid_quest', 'extra_quest'},
    'A captive or thrall escapes': {'escape', 'extra_quest'}, 'A faction may start raiding us': {'may_raid'},
    'A faction does something for us for the first time': {'recruit', 'lootbox', 'blueprint', 'extra_quest', 'relic', 'captive'},
    **{row: {'mood'} for row in NAMES['family']},
}
# The Embassy's opening brings the first envoys, and they ten points of favour (Events.md rule 23).
ENVOYS_BRING = {'favour'}


def queued_by(row):
    """What one.jsonl says only in words: "Southern Isles / recruit20", "Wolfkin Tribes + Orc Horde + trade war"."""
    thing = row['thing']
    match row['row']:
        case 'A faction does something for us for the first time':
            who, what = thing.split(' / ')
            return [told('FirstReady', faction=faction(who), what=NAMES['firsts'][what])]
        case 'A faction may start raiding us':
            return [told('FirstReady', faction=faction(thing), what={'kind': 'may-raid'})]
        case 'Two factions start a conflict or an alliance':
            one, other, kind = thing.split(' + ')
            return [told('RelationDue'), {'ToldOfRelation': {'kind': relation(kind), 'with': [faction(one), faction(other)]}}]
        case 'A conflict or an alliance ends':
            who, kind = thing.split(' / ')
            return [told('RelationOver'), {'ToldOfRelation': {'kind': relation(re.sub(r'^A | \(.*', '', kind)), 'with': [faction(who)]}}]
    return None


def family(row):
    """Each story fits certain people only; a wedding's four fit the same two."""
    made = {'step': NAMES['family'][row['row']]}
    first = row['thing'].split(',')[0]
    if first in ('girl', 'woman', 'boy', 'man'):
        made['isA'] = 'woman' if first in ('girl', 'woman') else 'man'
    stories = []
    for card in row['cards']:
        fits = card.get('fits') or dict(zip(('father', 'mother'), row['thing'].split(', ')))
        of_own = made['step'] == 'own-birth'
        # Of the player's own child B is the other parent, whoever that is.
        fits = {'b': fits.get('father') or fits.get('mother'), 'child': fits['child']} if of_own else {'a': fits.get('father'), 'b': fits.get('mother'), 'child': fits.get('child')}
        one = {**story(card), 'fits': {part: people(who) for part, who in fits.items() if who}}
        if any(part in one and part not in one['fits'] for part in 'ab'):
            one['off'] = 'no couple is left that it fits'
        stories.append(one)
    return made, stories


def event(row, weight):
    brought = BROUGHT.get(row['row'], set()) | (ENVOYS_BRING if any(word['t'] == 'envoy' for word in row.get('when') or []) else set())
    does = [word for word in row['does'] if word['t'] not in brought]
    made = {'key': row['id'], 'comes': row['slot'], 'star': int(row['star']), 'side': row.get('side')}
    if row['row'] in NAMES['family']:
        made['family'], stories = family(row)
        return {**made, 'stories': stories}
    after, when, cast = of.asked_of(row)
    sure = row.get('sure') or [None] * len(does)
    made_does = [of.outcome(word, row, skill_of) for word, skill_of in zip(does, sure, strict=True)]
    if row['row'] == 'The raid hit us':
        made_does = [{'RaidersTake': {'good': fields['good']}} if name == 'MovesGood' else {name: fields} for one in made_does for name, fields in one.items()]
    when += [asked for asked in of.asked_besides(when, made_does) if asked not in when]
    return {
        **made, 'after': queued_by(row) or after, 'when': when, 'cast': cast, 'does': made_does,
        'weight': lighter if row['slot'] == 'random' and (lighter := weight(row)) < 100 else None,
        'romantic': [part.lower() for part in ROMANCE['roles'].get(row['id'], '') if part.lower() in cast],
        'stories': stories_of(row),
    }


def stories_of(row):
    """Of an epithet's event the player's own character gets none of the romantic ones."""
    not_theirs = ROMANCE['stories'].get(row['id'], ())
    return [{**story(card), **({'notForAvatar': True} if number in not_theirs else {})} for number, card in enumerate(row['cards'], 1)] + [{**story(card), 'onlyForAvatar': True} for card in row.get('avatar_cards', ())]


def fame(row):
    """One of the two that are written for a tier and a country: of its faction if that bears us no grudge, else of somebody else there."""
    country = NAMES['countries'][row['land']]
    likes = {'LikesUs': {'faction': country, 'step': 'neutral'}}
    whom = [likes if row['kind'] == 'faction' else {'Not': {'that': likes}}]
    if row['tier'] == 1:
        # It comes in the second week, when nobody has a grudge yet: either may come (D-1103 point 4409).
        whom = []
    return {
        'key': row['id'], 'comes': 'queued', 'star': 2 if row['tier'] <= 5 else 3 if row['tier'] <= 10 else 4, 'after': [told('TierReached', tier=NAMES['tiers'][str(row['tier'])])],
        'when': [{'CountryIs': {'country': country}}, *whom],
        'stories': [story({'who': 'none', **row})],
    }


DIFFICULTIES = ('easy', 'medium', 'hard', 'nightmare')
WON = {'walk__end': 'won'}
SEASONS = lambda row: [told('SeasonTurned', season=key(row['thing']))]
RARE = {'a relic': 'relic', 'a lootbox': 'chest', 'news of a recruit': 'recruit'}
TIES = {
    'good friends': [told('StatusChanged', a='A', b='B', to='good-friends', **{'from': {'atMost': 'friends'}})],
    'best friends': [told('StatusChanged', a='A', b='B', to='best-friends')],
    'sworn enemies': [told('StatusChanged', a='A', b='B', to='sworn-enemies')],
    'drifting apart': [told('StatusChanged', a='A', b='B', to={'atMost': 'friends'}, **{'from': at_least('good-friends')})],
    'making peace': [told('StatusChanged', a='A', b='B', to=at_least('rivals'), **{'from': 'sworn-enemies'})],
    'falling in love': [told('FellInLove', a='A', b='B')],
    'engaged': [told('GotEngaged', a='A', b='B')],
    'trouble': [told('InTrouble', a='A', b='B')],
    'breaking up': [told('BrokeUp', leaver='A', left='B')],
    'back together': [told('MadeUp', a='A', b='B')],
    'divorced': [told('Divorced', leaver='A', left='B')],
    'lost family found': [told('KinFound', newcomer='B', of='A')],
    'family in chains': [told('KinInChains', captive='B', of='A')],
}
JOINS = told('UnitJoined', unit='A', **{'as': 'merc', 'from': 'hired'})


def no_news(why):
    def refuse(row):
        raise LeftOut(why)
    return refuse


def tie(row):
    if row['thing'] == 'the wedding':
        raise LeftOut('a wedding, which is the event of its week (point 4011)')
    return TIES[row['thing']]


def rare_find(row):
    if row['thing'] == 'an item':
        return [told('ItemGained', item__star=at_least(4))]
    # A recruit and a relic only at 5 stars (points 4821, 4824).
    return [told('RareFound', star=at_least(4 if RARE[row['thing']] == 'chest' else 5), find__kind=RARE[row['thing']])]


def epithet_again(row):
    if row['thing'] == 'Master of a skill':
        masters = [made for name, made in sorted(EPITHETS.items()) if made.startswith('master-of-')]
        return [{'AnyOf': {'these': [told('EpithetEarned', unit='A', epithet=made, isFirst=False) for made in masters]}}]
    return [told('EpithetEarned', unit='A', epithet=EPITHETS[squashed(row['thing'])], isFirst=False)]


# The list's row -> the kind, how often it is told, and the fact it tells of.
KINDS = {
    'A new building stands': ('building-stands', 'always', lambda row: [told('BuildingBuilt', building=building(row['thing']))]),
    'A building reaches tier 2, 3 or 4': ('building-rises', 'always', lambda row: [told('TierRaised', building=building(row['thing']), tier=row['tier'])]),
    'We make something for the first time': ('first-of-a-good', 'once-each', lambda row: [told('GoodFirstMade', good=good(row['thing']))]),
    'A merc joins, by what they were before': ('merc-joins', 'always', lambda row: [JOINS, {'HasBackground': {'who': 'A', 'background': of.background(row['thing'])}}]),
    'A merc joins, by people': ('merc-joins', 'always', lambda row: [JOINS, {'IsOfPeople': {'who': 'A', 'people': people({'elves': 'elf', 'wolfkin': 'wolfkin', 'catfolk': 'catfolk', 'dragonkin': 'dragonkin'}.get(row['thing'], row['thing'].rstrip('s')))}}]),
    'Somebody rare joins (4★ or 5★)': ('rare-merc-joins', 'always', lambda row: [JOINS, {'HasStars': {'who': 'A', 'atLeast': 4}}]),
    'A captive agrees to join us as a merc': ('captive-joins', 'always', lambda row: [told('Converted', unit='A', **{'as': 'merc'})]),
    'A captive becomes a thrall, by disposition': ('captive-becomes-thrall', 'always', lambda row: [told('Converted', unit='A', **{'as': 'thrall'}), {'HasDisposition': {'who': 'A', 'disposition': of.disposition(row['thing'])}}]),
    'A rare captive is taken (4★ or 5★)': ('rare-captive', 'always', lambda row: [told('UnitJoined', unit='A', **{'as': 'captive'}), {'HasStars': {'who': 'A', 'atLeast': 5}}]),
    'How an escape ended': ('escape-ends', 'always', lambda row: [told('UnitCaughtAgain', unit='A') if row['thing'] == 'brought back' else told('UnitLeft', unit='A', by='escaped')]),
    'A merc walks out': ('merc-walks-out', 'always', lambda row: [told('UnitLeft', unit='A', by={'no drink': 'thirsty', 'no food': 'hungry'}[row['thing']])]),
    'We send a merc away': ('merc-sent-away', 'always', lambda row: [told('UnitLeft', unit='A', was='merc', by='dismissed')]),
    'The first time we beat each enemy': ('first-win-against', 'once-each', lambda row: [told('QuestEnded', **WON), {'QuestWasAgainst': {'enemy': enemy(row['thing'])}}]),
    'The first win at each difficulty': ('first-win-at', 'once-each', lambda row: [told('QuestEnded', **WON, walk__quest__difficulty=row['thing'])]),
    'The first lost quest': ('first-loss', 'once-in-all', lambda row: [told('QuestEnded'), {'QuestWas': {'won': False}}]),
    'A hard or nightmare quest is lost': ('hard-loss', 'always', lambda row: [{'AnyOf': {'these': [told('QuestEnded', walk__quest__difficulty=one) for one in DIFFICULTIES[2:]]}}, {'QuestWas': {'won': False}}]),
    'Another nightmare quest is won': ('nightmare-won', 'always', lambda row: [told('QuestEnded', **WON, walk__quest__difficulty='nightmare')]),
    'The squad brings home something rare (4★ and 5★ only)': ('rare-find', 'always', rare_find),
    'We beat the raiders': ('raid-beaten', 'always', lambda row: [told('QuestEnded', **WON, walk__quest__origin='at-home'), {'QuestWasAgainst': {'enemy': enemy(row['thing'])}}]),
    'The raiders attack this week': ('raid-this-week', 'always', lambda row: [told('RaidWarned', by=enemy(row['thing']))]),
    'The first injury': ('first-wound', 'once-in-all', lambda row: [told('Wounded', unit='A', wound__kind=row['thing'], isAtHome=False), {'StandingIs': {'who': 'A', 'standing': 'merc'}}]),
    'Somebody comes home hurt': ('comes-home-hurt', 'always', lambda row: [told('Wounded', unit='A', wound__star=int(row['thing'][0]), isAtHome=False)]),
    'A wound has healed': ('wound-healed', 'always', lambda row: [told('Healed', unit='A', wound__kind=row['thing'], wound__star=at_least(2))]),
    "A merc's skill reaches 4★": ('skill-reaches-4', 'always', lambda row: [told('StarChanged', unit='A', to=4, **{'from': {'atMost': 3.5}}), {'StandingIs': {'who': 'A', 'standing': 'merc'}}]),
    'The other ties': ('ties', 'always', tie),
    'The rare ones': ('ties', 'always', tie),
    'The two that happen most': (None, None, no_news('new friends and rivals, which are no news (point 3484)')),
    'A merc or a thrall comes home from a loan, by the skill they were asked for': ('back-from-loan', 'always', lambda row: [told('SideQuestDone', sideQuest__who='A', sideQuest__asks={'isA': 'AsksLoan', 'skill': skill(row['thing'])})]),
    'We deliver the goods somebody needed, by who made them': ('goods-delivered', 'always', lambda row: [told('SideQuestDone'), {'DeliveredGoods': {'madeIn': building(row['thing'])}}]),
    'A captive is handed over to a buyer': ('captive-handed-over', 'always', lambda row: [told('SideQuestDone', sideQuest__who='A', sideQuest__asks={'isA': 'AsksCaptive'})]),
    'The first 5★ captive sold through a captive request': ('first-5-star-captive-sold', 'once-in-all', lambda row: [told('SideQuestDone', sideQuest__who='A', sideQuest__asks={'isA': 'AsksCaptive'}), {'HasStars': {'who': 'A', 'atLeast': 5}}]),
    'A gift, again': ('gift-again', 'always', lambda row: [told('GiftCame', faction=faction(row['thing']), withEvent=False)]),
    'Favour falls under 10: no more work from them': ('work-stops', 'always', lambda row: [told('WorkStopped', faction=faction(row['thing']))]),
    'Favour is back over 10: they give us work again': ('work-again', 'always', lambda row: [told('WorkAgain', faction=faction(row['thing']))]),
    'Favour falls under −10 again: they may raid us': ('in-debt-again', 'always', lambda row: [told('InDebtAgain', faction=faction(row['thing']))]),
    'Favour is back over −10: the debt is settled': ('debt-settled', 'always', lambda row: [told('DebtSettled', faction=faction(row['thing']))]),
    'Our fame slips, but our name still holds (grace left)': ('fame-slips', 'always', lambda row: [told('PrestigeShort', onGrace=True)]),
    'Our fame drops a step (no grace left)': ('fame-drops', 'always', lambda row: [told('TierLost')]),
    'An epithet is earned again': ('epithet-again', 'always', epithet_again),
    'A week without food or drink': ('week-without', 'always', lambda row: [told('WentHungry', need=key(row['thing']))]),
    'Winter arrives, spring arrives': ('season-begins', 'always', SEASONS),
    'Summer and autumn begin': ('season-begins', 'always', SEASONS),
    'The new year': ('new-year', 'always', lambda row: [told('WeekTurned'), {'FirstWeekOfYear': {}}]),
}

# Its stories say "our first quest", not "our first easy one" (D-1103 point 4760).
THE_VERY_FIRST_WIN = 'n0450'


def news(row):
    kind, _, after = KINDS[row['row']]
    cast = of.asked_of({**row, 'when': []})[2]
    return {
        'key': row['id'], 'kind': kind, 'star': star(row['star']), 'isOfTheVeryFirst': row['id'] == THE_VERY_FIRST_WIN, 'after': after(row), 'cast': cast,
        'romantic': [part.lower() for part in ROMANCE['roles'].get(row['id'], '') if part.lower() in cast], 'stories': [story(card) for card in row['cards']],
    }


def write_stories(folder, words):
    files = collections.defaultdict(dict)
    for one, says in words.items():
        files[one[:3]][one] = says  # a hundred or so share a file: EventWords
    for name, says in files.items():
        write_big(f'en/{folder}/{name}.json', says)


def convert():
    listed = of.read_lines('four.jsonl') + of.read_lines('one.jsonl')
    weight, left, made, small = of.weights(), collections.defaultdict(list), [], []
    told_of = lambda row: [[named(card['title']), named(card['text'])] for card in row['cards'] + row.get('avatar_cards', [])]
    words, small_words = {}, {}
    for row in listed:
        try:
            if row['slot'] == 'minor':
                small.append(news(row))
                small_words[row['id']] = {'head': named(row['head']), 'stories': told_of(row)}
            else:
                made.append(event(row, weight))
                words[row['id']] = told_of(row)
        except LeftOut as why:
            left[str(why)].append(row['id'])
    for row in of.read_lines('fame.jsonl'):
        made.append(fame(row))
        words[row['id']] = [[named(row['title']), named(row['text'])]]
    for why, ids in left.items():
        print(f'left out, {why}: {len(ids)}: {" ".join(ids)}')
    for row in made:
        row['remark'] = remark_on(row)
    write_rows('events/events.jsonl', made, len(made), may_be_empty=('stories',))
    kinds = {kind: tells for kind, tells, _ in KINDS.values() if kind}
    write_rows('records/news-kinds.json', [{'key': kind, 'tells': None if tells == 'always' else tells} for kind, tells in kinds.items()], 39)
    write_rows('records/news.jsonl', small, len(small))
    write_stories('events', words)
    write_stories('records/news', small_words)
    return listed, left


if __name__ == '__main__':
    convert()
