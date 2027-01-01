#!/usr/bin/env python3
"""The words of the event list as the game's own (converter 10): what week_news.py makes the events and the small news of. The names that differ are in
names/events.json.

It knows every word of the list, or stops. Rows that can't happen or give nothing are left out and counted (the designer, D-1103 point 4063).
"""
import contextlib
import io
import json
import os
import re
import sys

from rows import CONTENT, HERE, content_rows, experiment, key, star, stop

FINAL = experiment('E-0553') / 'table' / 'final'
ROMANCE = json.loads((experiment('E-0767') / 'roles.json').read_text())
NAMES = json.loads((HERE / 'names' / 'events.json').read_text())
read_lines = lambda name: [json.loads(line) for line in (FINAL / name).read_text().splitlines()]


squashed = lambda name: re.sub(r'[^a-z0-9]', '', name.lower())


def finder(path, also=()):
    """The key of a name, however its hyphens and apostrophes stand."""
    by_name = {squashed(row['key']): row['key'] for row in content_rows(path)} | {squashed(name): made for name, made in dict(also).items()}
    return lambda name: by_name.get(squashed(name)) or stop(f'{path} has no {name!r}')


TIER_NAMES = json.loads((CONTENT / 'text/en/fort/buildings.json').read_text())
building = finder('fort/buildings.json', {says['tier-1']: made for made, says in TIER_NAMES.items()})
background, disposition, people, skill = (finder(f'units/{name}.json') for name in ('backgrounds', 'dispositions', 'peoples', 'skills'))
faction, relation, season = finder('factions/factions.json'), finder('factions/relations.json'), finder('calendar/seasons.json')
place, land, weather = finder('quests/places.jsonl'), finder('quests/land-kinds.json', NAMES['lands']), finder('quests/weathers.json', NAMES['weathers'])
enemy, home = finder('fight/enemy-kinds.json', NAMES['raiders']), finder('retirement/homes.json')
TRAITS, BODIES, GOODS = ({row['key'] for row in content_rows(path)} for path in ('units/traits.json', 'units/bodies.json', 'stock/goods.json'))
NEEDS = {row['key']: row for row in content_rows('needs/needs.json')}
SERVED = {(row['need'], row['good']) for row in content_rows('needs/items.json')}
UPGRADES = json.loads((CONTENT / 'text/en/fort/upgrades.json').read_text())
TOGGLES = {(row['building'], squashed(UPGRADES[row['key']]['name'])): row['key'] for row in content_rows('fort/upgrades.json') if row['group'].endswith('toggle')}


EVENT_STARS = range(1, 6)  # an event has whole stars; what it brings may have half a star more


class LeftOut(Exception):
    """It can't happen, or it gives nothing."""


def good(name):
    made = key(name)
    if made not in GOODS:
        raise LeftOut('a good that is gone')
    return made


def need(name, whose):
    made = NAMES['needs'][whose].get(name)
    if made is None:
        raise LeftOut('a need the other side has')
    return made


def trait(who, name):
    made = key(name)
    if made in BODIES:
        return {'HasBody': {'who': who, 'body': made}}
    return {'HasTrait': {'who': who, 'trait': made}} if made in TRAITS else stop(f'no trait {name!r}')


def life(who, state):
    if state == 'on a loan':
        raise LeftOut('a loan, which has ended by then')
    asked = NAMES['life'].get(state) or stop(f'no state of life {state!r}')
    return json.loads(json.dumps(asked).replace('"?"', json.dumps(who)))


def epithet(who, name):
    """Twenty years with us is one epithet, with as many events as there are kinds of people."""
    asked = lambda made: {'Told': {'fact': 'EpithetEarned', 'unit': who, 'epithet': made, 'isFirst': True}}
    made = squashed(name)
    if made in EPITHETS:
        return [asked(EPITHETS[made])], []
    if squashed(f'master of {name}') in EPITHETS:
        return [asked(EPITHETS[squashed(f'master of {name}')])], []
    return [asked('twenty-years')], [{'IsOfPeople': {'who': who, 'people': people(name)}} if squashed(name) in PEOPLES else trait(who, name)]


PEOPLES = {squashed(row['key']) for row in content_rows('units/peoples.json')}
EPITHETS = {squashed(row['key']): row['key'] for row in content_rows('epithets/epithets.json')}


def condition(word):
    """One word of the list as conditions, and what puts the event into the queue."""
    kind, who, what = word['t'], word.get('u'), word.get('is')
    one = lambda name, **fields: ([], [{name: fields}])
    match kind:
        case 'past': return one('HasBackground', who=who, background=background(what))
        case 'personality' | 'temper' | 'body': return [], [trait(who, what)]
        case 'disposition': return one('HasDisposition', who=who, disposition=disposition(what))
        case 'people': return one('IsOfPeople', who=who, people=people(what))
        case 'job': return one('WorksIn', who=who, building=building(what))
        case 'life' if what == 'escaped': return [{'Told': {'fact': 'UnitRanAway', 'unit': who}}], []
        case 'life': return [], [life(who, what)]
        case 'epithet': return epithet(who, what)
        case 'bond': return one('AreTied', a='A', b='B', **{'as': NAMES['bonds'][what]})
        case 'building': return one('BuildingStands', building=building(what))
        case 'opens': return [{'Told': {'fact': 'BuildingBuilt', 'building': building(what)}}], []
        case 'envoy': return one('SendsFirstEnvoy', faction=faction(word['f']))
        case 'switch': return one('ToggleIsOn', toggle=TOGGLES.get((building(word['b']), squashed(what))) or stop(f'no toggle {word}'))
        case 'have_thralls': return one('PeopleHere', standing='thrall')
        case 'many_thralls': return one('ThrallsAreMany')
        case 'captives_in_training': return one('TrainsAnybody')
        case 'have_people': return one('PeopleHere', people=people(what))
        case 'have_skill': return one('PeopleHere', skill=skill(what))
        case 'stock': return one({'high': 'HasPile', 'low': 'RunsLow'}[what], good=good(word['good']))
        case 'gold': return one({'rich': 'IsRich', 'nearly broke': 'IsNearlyBroke'}[what])
        case 'use':
            served = need(word['need'], word['who']), good(what)
            if served not in SERVED:
                raise LeftOut('a good that serves another need')
            return one('GoodIsUsed', need=served[0], good=served[1])
        case 'need': return one({'good': 'NeedWasMet', 'bad': 'NeedWasMissed'}[what], need=need(word['need'], word['who']))
        case 'quest': return one('QuestWas', **{'this week': {}, 'won': {'won': True}, 'lost': {'won': False}}[what])
        case 'quest_at': return one('QuestWasAt', place=place(what))
        case 'quest_against': return one('QuestWasAgainst', enemy=enemy(what))
        case 'season': return one('SeasonIs', season=season(what))
        case 'weather': return one('QuestWeatherWas', weather=weather(what))
        case 'injured': return one('SomebodyIsHurt')
        case 'day': return [], []  # no such day is in the calendar: the event itself says that it is one
        case 'land': return one('LandIs', kind=land(what))
        case 'region': return one('CountryIs', country=faction(word['f']))
        case 'favour': return one('LikesUs', faction=faction(word['f']), step=NAMES['favour'][what])
        case 'debt': return [{'Told': {'fact': 'CollectorsCame', 'of': faction(word['f'])}}], []
        case 'relation': return one('InRelation', faction=faction(word['f']), kind=relation(what))
        case 'brewing': return [{'Told': {'fact': 'RelationBrews'}}, {'ToldOfRelation': {'kind': relation(what), 'with': [faction(word['f']), faction(word['g'])]}}], []
        case 'famous': return one('TierAtLeast', tier='famous')
        case 'raid_coming': return [{'Told': {'fact': 'RaidCame', 'by': enemy(what)}}], []
        case 'raid_lost': return [{'Told': {'fact': 'FortFell', 'by': enemy(what)}}], []
        case 'vacation': return one('OnVacation', who=who)
        case 'retired': return one('RetiredLivesIn', home=home(word['home'])) if 'home' in word else one('SomebodyRetired')
        case 'any_of': return [], [{'AnyOf': {'these': [condition({**inner, 'u': who})[1][0] for inner in word['of']]}}]
    stop(f'a condition nobody knows: {word}')


GROUPS = {'A': 'a', 'B': 'b', 'A and B': 'a-and-b', 'mercs': 'mercs', 'thralls': 'thralls', 'squad': 'squad', 'guards': 'guards', 'everybody': 'everybody'}


def asked_of(row):
    """What puts it into the queue, what it asks when it comes, and who plays in it."""
    after, when, cast = [], [], {}
    for word in row.get('when') or []:
        if word['t'] == 'kind':
            cast[word['u'].lower()] = word['is']
            continue
        puts, asks = condition(word)
        after += puts
        when += [one for one in asks if one not in when]
        if word['t'] == 'retired' and 'home' in word:
            cast['a'] = 'retired'
    for card in row['cards']:
        for part in set(re.findall(r'\{([AB])\}', card['who'] + card['title'] + card['text'])):
            cast.setdefault(part.lower(), 'either')
    if 'a' not in cast and any(word.get('who') == 'A' for word in row['does']):
        cast['a'] = 'merc'  # "one of our mercs" learns something, and no story says who
    if not any(told.get('Told', {}).get('fact') == 'BuildingBuilt' for told in after):
        when = [one for one in when if 'SendsFirstEnvoy' not in one]  # only the Embassy's opening asks who comes first: a debt is collected by whoever has one
    return after, when, dict(sorted(cast.items()))  # whoever a set named first: the file stays the same


def outcome(word, row, sure=None):
    kind, way = word['t'], word.get('by')
    of = GROUPS.get(word.get('who'))
    words = {inner['t'] for inner in row['does']}
    one = lambda name, **fields: {name: {field: value for field, value in fields.items() if value is not None}}
    match kind:
        case 'gold': return one('MovesGold', way=way)
        case 'good': return one('MovesGood', good=good(word['is']), way=way)
        case 'work': return one('MovesWork', of=of, way=way)
        case 'output': return one('MovesOutput', of=building(word['is']), way=way)
        case 'need': return one('MovesNeed', need=need(word['need'], word['who']), pace=word['is'])
        case 'morale': return one('MovesMorale', of=of, way=way)
        case 'terror': return one('MovesTerror', of=of, way=way)
        case 'bond': return one('TiesThem', **{'as': word['is']})
        case 'xp':
            if word['who'] == 'skill':
                return one('TeachesThem', skill=skill(word['skill']))
            return one('TeachesThem', of=of) if of else one('TeachesThem', of='mercs', people=people(word['who']))
        case 'training': return one('MovesTraining', sooner=way == 'sooner')
        case 'recovery': return one('MovesRecoveryOf', of=of, sooner=way == 'sooner')
        case 'injury': return one('HurtsThem', of=of)
        case 'heal': return one('HealsSomebody')
        case 'recruit' | 'captive' | 'relic' | 'lootbox':
            if word.get('star', row['star']) != row['star']:
                stop(f'{row["id"]} brings something of other stars')
            return one('BringsFind', kind='chest' if kind == 'lootbox' else kind, oneOf=[skill(sure['skill'])] if sure else None, people=people(word['people']) if 'people' in word else None, **{'from': faction(word['f']) if 'f' in word else None})
        # All their texts speak of a book, or of what is written in one.
        case 'skill_item': return one('BringsItem', kind='book-of-skill', skill=skill(word['skill']) if 'skill' in word else None)
        case 'potion' | 'item': return one('BringsItem', kind=word.get('is', 'healing-potion'), star=None if row['star'] in EVENT_STARS else row['star'])
        case 'favour':
            named = word['f'] not in NAMES['any faction']
            return one('MovesFavour', way=way, of=faction(word['f']) if named else None, orOf=None if named else NAMES['any faction'][word['f']])
        case 'quest_pay': return one('MovesQuestPay', way=way)
        case 'quest_harder': return one('HardensQuest') if 'quest_pay' in words else one('LaysOnQuests', what='blood-moon')
        case 'quests_weary': return one('LaysOnQuests', what='dread-fog')
        case 'land_harder' | 'land_pay':
            return one('LaysOnQuests', what='land-in-danger' if kind == 'land_harder' else 'land-s-good-week', land=land(word['land'] if 'land' in word else NAMES['lands unnamed'][row['id']]))
        case 'enemy_harder' | 'enemy_pay': return one('LaysOnQuests', what='enemy-on-the-rise' if kind == 'enemy_harder' else 'bounty-on-an-enemy', enemy=enemy(word['foe']))
        case 'region_favour': return one('LaysOnQuests', what='faction-s-region', country=faction(word['f']))
        case 'faction_quests': return one('FillsBoard', **{'from': faction(word['f'])})
        case 'extra_quest':
            prize = NAMES['prizes'].get(word['reward']) or key(word['reward'])
            return one('BringsQuest', prize='good', good=good(prize)) if prize in GOODS else one('BringsQuest', prize=prize)
        case 'need_goods': return one('RuinsGoodsOfNeed', need=need(word['need'], word['who']))
        case 'building_goods': return one('RuinsGoodsOfBuilding', building=building(word['is']))
    stop(f'an effect nobody knows: {word}')


def asked_besides(when, does):
    """What an effect needs and the list left unsaid: nobody gets what nobody can make, and nothing is done to what isn't there."""
    stand = {fields['building'] for one in when for word, fields in one.items() if word in ('BuildingStands', 'WorksIn')}
    for one in does:
        (word, fields), = one.items()
        where = None
        if word in ('MovesGood', 'BringsQuest') and fields.get('way') != 'down' and 'good' in fields:
            yield {'CanBeMade': {'good': fields['good']}}
        elif word == 'MovesNeed' and not NEEDS[fields['need']].get('isExtra'):
            yield {'NeedIsServed': {'need': fields['need']}}
        elif word == 'TiesThem':
            yield {'CouldBecomeTied': {'a': 'A', 'b': 'B', 'as': fields['as']}}
        elif word == 'MovesOutput':
            where = fields['of']
        elif word == 'RuinsGoodsOfBuilding':
            where = fields['building']
        elif word == 'BringsFind' and fields['kind'] == 'captive':
            where = 'prison'
        elif word in ('MovesFavour', 'FillsBoard') or word == 'LaysOnQuests' and ('country' in fields or fields.get('enemy') in FACTIONS):
            where = 'embassy'
        if where and where not in stand:
            stand.add(where)
            yield {'BuildingStands': {'building': where}}


FACTIONS = {row['key'] for row in content_rows('factions/factions.json')}


# The adventures say who leads and who is with them: A, B, and who stands there when nobody is named.
LEADS = {'everybody in it is a man': ('man', 'man', 'men'), 'everybody in it is a woman': ('woman', 'woman', 'women'), 'the lead is a man': ('man', 'woman', 'men'), 'the lead is a woman': ('woman', 'man', 'women')}


def led(card):
    """None: the card says it in another way."""
    if (lead := next((cast for says, cast in LEADS.items() if says in card['who']), None)) is None:
        return None
    a, b, crowd = lead
    told = card['title'] + card['text']
    return {'a': a, **({'b': b} if '{B}' in told else {})} if '{A}' in told else {'crowd': crowd}


def story(card):
    """Who it is told of: "{A} a man, the father; {B} a woman, the mother", "men and women", "our squad, nobody named". Some speak of a crowd and name
    one of them all the same: a man in the first and third of the four, a woman in the second and fourth."""
    who, poses = card['who'], card['sprites']
    made = led(card) or {part.lower(): 'woman' if re.match('a (woman|girl)', says) else 'man' if re.match('a (man|boy)', says) else stop(f'who is {who!r}?')
            for part, says in re.findall(r'\{([ABC])\} (?:ours, )?([^;{]*)', who)}
    if not made and '{A}' in card['title'] + card['text']:
        made = {'a': {1: 'man', 2: 'woman', 3: 'man', 4: 'woman'}[card['v']]}
    if not made:
        crowd = NAMES['crowds'][who] if who in NAMES['crowds'] else stop(f'who are {who!r}?')
        made = {'crowd': crowd} if crowd else {}
    if 'crowd' in made and poses.keys() == {'A'}:
        poses = {'all': poses['A']}  # four stories of the list write it so
    seen = made.keys() | ({'a'} if 'you, not described' in who else set())
    if strangers := [part for part in poses if part.lower() not in ('a', 'b', 'c') and made.keys() & {'a', 'b', 'c'} or part != 'all' and part.lower() not in seen]:
        stop(f'{card["title"]}: {strangers} has a pose, and it is about {who!r}')
    if poses:
        made['poses'] = {part.lower(): pose for part, pose in poses.items()}
    return {**made, **{field: card[field] for field in ('brings', 'off') if card.get(field)}}


def named(text):
    """A building is called what it is called in this fort: {woodshop} -> {building/workshop}. {other} is the faction that theirs has the war or pact with."""
    return re.sub(r'\{([^}]*)\}', lambda found: '{%s}' % NAMES['placeholders'][found[1]] if found[1] in NAMES['placeholders'] else '{building/%s}' % building(found[1]), text)


def weights():
    """Of each random event in hundredths, by what it does: E-0553 weights.py, which reads its tables from where it stands."""
    folder, was = FINAL.parents[1], os.getcwd()
    sys.path.insert(0, str(folder))
    os.chdir(folder)
    with contextlib.redirect_stdout(io.StringIO()):
        import weights as of_list
    os.chdir(was)
    of = json.loads((FINAL / 'weights.json').read_text())
    return lambda row: round(100 * min((of[f'{row["side"]} {row["star"]}'].get(name, 1) for name in of_list.names(row)), default=1))
