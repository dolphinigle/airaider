#!/usr/bin/env python3
"""The map, the 360 places with their rooms and curios, what may lie on the quests, and all that is said about them (after fight.py):

    content/quests/*.json, places.jsonl       what is told on a quest, weathers, countries, kinds of land, lands, kinds of place, places, mixes, conditions, voices of people at curios
    content/big/en/quests/places/<place>      what its rooms and curios are called, what is done there and how it looks after
    content/big/en/quests/notices/<place>     what stands on the notice: from ordinary people ("people") and from each faction
    content/big/en/quests/openings/<place>    what an envoy says as the squad sets out, with its expression, in the order of the notices
    content/big/en/quests/askers              who of the ordinary people, or of a faction, asks
    content/big/about/quests/places/<place>   what a room or curio looks like, for the AI
"""
import collections
import json
import re
from pathlib import Path

from big_words import write_big
from rows import CONTENT, DESIGN, REPO, experiment, hundredths, key, share, sound, stop, v5, without_empty, write_balance, write_rows, write_words

read = lambda path: json.loads(Path(path).read_text())
lines = lambda path: [json.loads(line) for line in Path(path).read_text().splitlines()]

PLACES, SOUNDS = experiment('E-0676'), experiment('E-0758') / 'sounds'
MAP = read(DESIGN / 'world-map.json')
FROM = read(DESIGN / 'quest-levels.json')['places']  # D-1103 points 4776, 4780.
PARAMS = v5()['params']
FACTIONS = {one['id']: key(one['name']) for one in v5()['factions']}
VOICES = Path('/mnt/work/airaider/assets/v6/voices')

WEATHERS = {'clear': 'Clear', 'rain': 'Rain', 'downpour': 'Downpour', 'storm': 'Thunderstorm', 'fog': 'Fog', 'snowfall': 'Snow', 'blizzard': 'Blizzard', 'sandstorm': 'Sandstorm',
            'ashfall': 'Ashfall', 'dusty': 'Dust', 'smoky': 'Smoke', 'gloom': 'Gloom', 'cold': 'Cold snap'}  # particles.md, "Weather": the names there, the keys of their sounds.
LAND_WEATHERS = {'rain': 'rain', 'thunderstorm': 'storm', 'fog': 'fog', 'snow': 'snowfall', 'downpour': 'downpour', 'a rare downpour': 'downpour', 'dust storm': 'sandstorm', 'sandstorm': 'sandstorm',
                 'blizzard': 'blizzard', 'ashfall': 'ashfall'}
ONLY_IN_WINTER, NEVER_IN_WINTER = {'snowfall', 'blizzard'}, {'rain', 'storm', 'downpour'}  # land-and-sky.md.
SEASONS = ['spring', 'summer', 'autumn', 'winter']
LAND_KINDS = {'Coast': 'Waterside', 'Snowy pine forest': 'Taiga', 'Snow and ice': 'Tundra'}  # The map says the first, all else the second.
PLACE_KINDS = {'Mountains / Frozen North': 'Mountains', 'Caves & Mines': 'Caves'}
ARRIVING = {'otherworld': 'another-world', 'sanctum': 'holy-place', 'settlement': 'town'}  # The lands' names in E-0684; the others are the same.
ENVOYS = {'catfolk-bazaar': 'catfolk', 'elven-woods': 'elven', 'southern-isles': 'isles', 'northern-jarldom': 'jarldom', 'orc-horde': 'orc', 'wolfkin-tribes': 'wolfkin'}  # The same.
COVER = {'outdoors': 'outdoors', 'half covered': 'half-covered', 'indoors': 'indoors'}
STEPS = {'carpet': 'cloth', 'tile': 'stone', 'leaves': 'grass', 'ice': 'stone'}  # Grounds that have no step of their own (Claude's).
HOLDS = {'gold': 'gold', 'goods': 'goods', 'material': 'relic', 'valuable item': 'item', 'loot box': 'chest', 'recruit': 'recruit', 'captive': 'captive', 'heals the squad': 'healing',
         'next fight easier': 'strength', 'danger: everyone is hurt': 'hurt', 'danger: next fight harder': 'weakness', 'danger: one injury': 'wound', 'danger: the quest ends': 'gate'}
THEN_REST = ', then all Rest'
GENDER = {'him': 'man', 'her': 'woman'}


def small_tables():
    write_rows('quests/weathers.json', [{'key': one, 'heard': sound(None, f'wx-{one}') if one != 'clear' else None} for one in WEATHERS], expect=13)
    write_words('quests/weathers.json', {one: {'name': name} for one, name in WEATHERS.items()})
    # Quests.md rule 1: "| Light hard; Hard | medium, hard; two medium, hard | Hard Quests |". v5 quest/board.ts has the same.
    mixes = [('Easy', 'easy', []), ('Light medium', 'medium', ['medium']), ('Medium', 'medium', ['medium'] * 2), ('Light hard', 'hard', ['medium', 'hard']), ('Hard', 'hard', ['medium', 'medium', 'hard']),
             ('Light nightmare', 'nightmare', ['medium', 'medium', 'hard']), ('Nightmare', 'nightmare', ['medium', 'hard', 'hard'])]
    write_rows('quests/mixes.json', [{'key': key(name), 'order': order, 'openedBy': by, 'cards': cards, 'hasStanding': by == 'nightmare'} for order, (name, by, cards) in enumerate(mixes, 1)], expect=7, may_be_empty=('cards',))
    write_words('quests/mixes.json', {key(name): {'name': name} for name, *_ in mixes})


# v5 events/read.ts, questSky: the moon has to be seen.
SKY = {'blood-moon': {'weather': 'clear', 'hour': 22}, 'dread-fog': {'weather': 'fog'}}


def conditions():
    """Quests.md rule 7: a table of seven, with a row of text made from its numbers."""
    page = (DESIGN / 'v6-modules' / 'Quests.md').read_text()
    on = {'all': 'all', 'in that land': 'land', 'against it': 'enemy', 'in that country': 'country'}
    rows, words, numbers = [], {}, {}
    for line in re.search(r'\| Condition \| Quests \|.*?\n\n', page, re.DOTALL).group().splitlines()[2:]:
        if not line.strip():
            continue
        name, lies, hp, start, reward, gold, sure = [cell.strip() for cell in line.strip('|').split('|')]
        of = lambda cell: int(found.group().replace('−', '-')) if (found := re.search(r'[+−]\d+', cell)) else 0
        changes = {'foeHp': of(hp), 'startHp': of(start), 'reward': of(reward), 'gold': of(gold)}
        pays = 'favour' in reward
        one = key(re.sub('^An? ', '', name))
        rows.append({'key': one, 'on': on[lies], 'hasSureCard': sure.startswith('yes'), 'paysFavour': pays, **SKY.get(one, {})})
        numbers[one] = {field: share(percent / 100) for field, percent in changes.items()}
        says = [text.format(abs(changes[field])) for field, text in {'foeHp': 'Foes have {}% more HP', 'startHp': 'the squad starts with {}% less HP', 'reward': '{}% more reward', 'gold': '{}% more gold'}.items() if changes[field]]
        about = ', '.join(says + (['extra favour'] if pays else []))
        words[one] = {'name': name, 'about': about[0].upper() + about[1:]}
    write_rows('quests/conditions.json', rows, expect=7)
    write_balance('quests/conditions', numbers)
    write_words('quests/conditions.json', words)


def shapes():
    """What a quest of each difficulty is like, and how quests are dealt (Quests.md rules 1 to 21)."""
    quest, foes, loot, friends = PARAMS['quest'], PARAMS['foes'], PARAMS['loot'], PARAMS['relations']['effects']
    every = lambda pair: list(range(pair[0], pair[1] + 1))
    elites = {'easy': 0, 'medium': foes['mediumElite'], 'hard': 1, 'nightmare': 1}
    mods = {'hard': ['counter'], 'nightmare': ['counter', 'elite']}
    rows, numbers = [], {}
    for one, pays in quest['mult'].items():
        middle, more = quest['hazardH'][one], quest['hazardRoll'] if quest['hazardH'][one] else 0
        rows.append({'key': one, 'size': 2 if one == 'easy' else 3, 'sizeAtFirst': 1 if one == 'easy' else None, 'fights': every(foes['fights'][one]), 'checks': every(quest['checkCount'][one]), 'elites': share(elites[one]),
                     'pack': quest['pack'][one], 'hazards': {'from': share(middle - more), 'until': share(middle + more)}, 'weeks': quest['nightmareWeeks'] if one == 'nightmare' else 1,
                     'leastLevel': quest['nightmareMinLevel'] if one == 'nightmare' else None, 'mods': mods.get(one, []), 'hasGates': one in mods})
        numbers[one] = {'pays': share(pays), 'gold': share(loot['questGold'][one])}
    write_rows('quests/difficulties.json', rows, expect=4, may_be_empty=('pack',))
    write_balance('quests/difficulties', numbers)
    write_rows('quests/numbers.json', [{'key': 'quests', 'cards': hundredths(3), 'bigFrom': hundredths(quest['squadManpower']), 'peoplesOften': share(quest['factionFoeWeight']),
                                        'chance': dict(zip(('from', 'until'), map(share, foes['questRoll']))), 'prizeMost': share(quest['prizeCap']), 'alwaysPrizeFrom': 'mythic', 'prizeGold': share(quest['prizeGold']),
                                        'gates': share(quest['checkFailChance']), 'wounds': share(quest['woundShare']), 'askedSkill': PARAMS['factions']['leanWeight'], 'oddAsks': share(PARAMS['factionDeals']['weirdCheckLean']),
                                        'check': {'atItsLevel': share(quest['checkAt']), 'eachLevelMore': share(quest['checkSlope']), 'least': share(quest['checkClamp'][0]), 'most': share(quest['checkClamp'][1])},
                                        'trying': {'safe': share(1.5), 'hopeless': share(2 / 3), 'firstRuns': PARAMS['fight']['oddsFirstRuns'], 'runs': PARAMS['fight']['oddsRuns'], 'candidates': 6},  # Claude's but the runs: Quests.md rules 39, 41 (E-0750)
                                        'friend': share(friends['friendDamage']), 'rival': share(friends['rivalDamage']), 'rest': share(PARAMS['fight']['healAfterFight']), 'woundsCost': share(PARAMS['roster']['injuryCapShare']),
                                        'canBeWanted': ['recruit', 'captive', 'relic', 'goods']}], expect=1)


def the_talk():
    """Quests.md rules 34, 34a. What each moment is for stands in E-0684 lines.txt."""
    ai, feats = PARAMS['ai'], PARAMS['ai']['moments']
    of = lambda group, **moments: {one: f'{group}/{name}' for one, name in moments.items()}
    write_rows('quests/talk.json', [{
        'key': 'talk', 'speakBefore': share(PARAMS['quest']['dialogueFraction']), 'sure': share(.6), 'unhurt': share(ai['flawless']), 'close': share(ai['closeCall']), 'quick': ai['quickFight'] * 1000,
        
        'featsFrom': {'blocked': share(feats['ward']), 'healed': share(feats['heal']), 'almostDown': share(feats['low']), 'hugeBlow': share(feats['blow']), 'barely': share(feats['brink']), 'many': feats['streak']},
        'feats': [{'feat': feat, 'weight': weight, 'moment': f'after/{moment}'} for feat, weight, moment in (
            ('felledSeveral', 6, 'i-felled-several-at-once'), ('struckAll', 2, 'i-hit-them-all'), ('shielded', 6, 'b-shielded-me'), ('healed', 5, 'b-healed-me'), ('felledLast', 4, 'i-felled-the-last-one'),
            ('criticalKill', 3, 'perfect-hit-felled'), ('critical', 2, 'perfect-hit'), ('felledMany', 3, 'b-felled-one-after-another'), ('woreDown', 2, 'worn-down-at-last'),
            ('tookHugeBlow', 1, 'i-took-a-huge-blow'), ('tookCritical', 2, 'enemys-perfect-hit'), ('barelyStands', 6, 'barely-standing'))],  # v5 quest/moments.ts WEIGHT
        'envoys': {country: f'envoy/{ENVOYS.get(country, country)}' for country in FACTIONS.values()},
        'leaving': of('out', shout='shout', plain='plain-job', strangeTime='strange-time-to-go', fortAttacked='fort-is-attacked', toughFoes='enemies-are-very-tough',
                      couldBeHurt='could-get-rough', likelyHurt='somebody-will-likely-get-hurt', surelyHurt='somebody-will-surely-get-hurt', wantsMySkill='client-wants-my-skill', wantsAnotherSkill='client-wants-a-skill-i-lack',
                      wantsMyPeople='client-wants-my-people', wantsOthers='client-wants-other-people', noFighter='i-am-no-fighter', packed='i-packed-something', wrongPlace='standing-in-the-wrong-place', suitsMe='suits-me', worriesMe='worries-me')
                   | {'byDifficulty': of('out', hard='hard-quest', nightmare='nightmare-quest'), 'strange': ['blood-moon', 'dread-fog', 'land-in-danger']},
        'onTheWay': of('curio', toThing='thing', toPerson='person') | of('after', somebodyFell='somebody-is-down', hurt='i-got-hurt', felledBoss='i-felled-the-boss', packedHelped='what-i-packed-helped', close='it-was-very-close', didMost='b-did-most-of-it',
                                                     unhurt='nobody-was-hurt', long='took-very-long', quick='over-quickly', won='won', ran='we-ran'),
        'home': of('home', easyBoss='boss-fell-easily-to-me', easyBossOther='boss-fell-easily-to-b', hardBoss='hard-boss-fell-to-me', hardBossOther='hard-boss-fell-to-b', beatenByBoss='boss-beat-us',
                   didMostOther='b-did-most-of-the-fighting', tookBlowsOther='b-took-the-blows-for-us', greatOther='what-a-moment-b-had', hurt='i-am-hurt', hurtOther='b-is-hurt', nearlyDied='i-nearly-died', nearlyDiedOther='b-nearly-died',
                   passed='i-did-well-on-the-way', passedOther='b-did-well-on-the-way', failed='i-failed-on-the-way', failedOther='b-failed-on-the-way', allPay='all-the-pay', partPay='part-of-the-pay', noPay='no-pay',
                   found='we-found-something', packedWorth='what-i-packed-was-worth-it', packedIdle='i-never-needed-what-i-packed', packedYetHurt='packed-it-and-got-hurt-anyway',
                   good='good-quest', costly='we-won-but-it-cost-us', lost='failed', turnedBack='we-turned-back-in-time'),
        'longestLine': 90, 'longestName': 40}], expect=1)  # Claude's: as long as the longest written one


def the_map():
    point = lambda pair: {'x': round(pair[0]), 'y': round(pair[1])}
    write_rows('quests/countries.json', [{'key': FACTIONS[one], 'colour': of['colour'], 'label': point(of['label']), 'outline': of['outline']} for one, of in MAP['kingdoms'].items()], expect=9)
    write_words('quests/countries.json', {FACTIONS[one]: {'name': of['name']} for one, of in MAP['kingdoms'].items()})

    kind_of = lambda biome: LAND_KINDS.get(biome, biome)
    bonuses = collections.defaultdict(set)
    for land in MAP['lands'].values():
        if not land['city'] and land['fort']:  # Of the farmlands, where no fort stood when this was written, the other plains tell.
            bonuses[kind_of(land['biome'])].add(land['fort'])
    much = {'+': PARAMS['worldMap']['bonus'], '−': -PARAMS['worldMap']['penalty']}
    skies = {row[0]: row[-1] for row in ([cell.strip() for cell in line.split('|')] for line in (experiment('E-0700') / 'lands.txt').read_text().splitlines() if line and not line.startswith('#'))}
    rows = []
    for name, sky in skies.items():
        said = bonuses.get(name) or stop(f'no land of the map is {name}')
        if len(said) != 1:
            stop(f'{name} gives {said}')
        gives = re.findall(r"([A-Z][\w' ]+?) ([+−])10%", said.copy().pop())
        if len(gives) != (0 if said == {'no bonus'} else 2):
            stop(f'{name} gives {said}')
        may = [LAND_WEATHERS[one.strip()] for one in sky.split(',')]
        rows.append({'key': key(name), 'weathers': {season: [one for one in may if one not in (NEVER_IN_WINTER if season == 'winter' else ONLY_IN_WINTER)] for season in SEASONS},
                     'bonuses': [{'stat': 'GoodsMade', 'share': share(much[sign]), 'whom': {'InBuilding': {'building': key(building)}}} for building, sign in gives]})
    write_rows('quests/land-kinds.json', rows, expect=14)
    write_words('quests/land-kinds.json', {key(name): {'name': name} for name in skies})
    write_rows('quests/lands.json', [{'key': key(one), 'country': FACTIONS[of['kingdom']], 'kind': key(kind_of(of['biome'])), 'isCity': of['city'], 'outline': of['outline']} for one, of in MAP['lands'].items()], expect=44)
    write_words('quests/lands.json', {key(one): {'name': of['name']} for one, of in MAP['lands'].items()})

    kinds = {PLACE_KINDS.get(name, name.split(' / ')[0].split(' & ')[0]): of['weather'] for name, of in read(REPO / 'v5' / 'src' / 'engine' / 'data' / 'locations.json')['types'].items()}
    write_rows('quests/place-kinds.json', [{'key': key(name), 'weathers': weathers, 'arriving': f'lands/{ARRIVING.get(key(name), key(name))}'} for name, weathers in kinds.items()], expect=10)
    write_words('quests/place-kinds.json', {key(name): {'name': name} for name in kinds})


class Drawn:
    """One place as the tables have it, with the keys of its pictures and what is heard there."""
    pictures = read(PLACES / 'points.json')
    rooms, curios, places = [read(SOUNDS / f'{file}.json') for file in ('quest-rooms', 'curios', 'places')]
    voices = read(experiment('E-0770') / 'curio-voices.json')

    def __init__(self, file, on_map):
        self.of, self.key = read(file), file.stem
        self.on_map = on_map.get(self.of['location']) or stop(f'{self.key} is not on the map')
        self.picture = f"q{self.on_map['id'] + 1:03}"
        self.room_keys = {room['name']: f'r{number}' for number, room in enumerate(self.of['rooms'], 1)}
        if len(self.room_keys) != len(self.of['rooms']):
            stop(f'{self.key}: two rooms have one name')
        # Who stands there as the other sex is drawn in pairs, named by their numbers in the table: "o3-4-1", "o3-4-2".
        both = [(number, curio['name']) for number, curio in enumerate(self.of['curios'], 1) if curio.get('other')]
        pairs = [both[at:at + 2] for at in range(0, len(both), 2)]
        self.others = {name: f"o{'-'.join(str(number) for number, _ in pair)}-{at}" for pair in pairs for at, (_, name) in enumerate(pair, 1)}

    def sheet(self, curio):
        sheet = self.pictures[self.key][curio['name']]['sheet']
        return sheet.removeprefix(f'{self.picture}-') if sheet.startswith(f'{self.picture}-') else stop(f'{self.key}: {curio["name"]} has the picture {sheet}')

    def row(self):
        heard = self.places[self.of['location']]
        ambience = lambda names: [sound('ambience', name) for name in names]
        return {'key': self.key, 'enemy': key(self.of['enemy']), 'kind': key(self.of['land']), 'country': FACTIONS[self.on_map['kingdom']], 'land': key(self.on_map['land']) if self.on_map['land'] else None,
                'point': dict(zip('xy', map(round, self.on_map['point']))), 'outline': self.on_map['outline'], 'isLandmark': self.on_map['landmark'], 'picture': self.picture, 'from': FROM[self.key],
                'sounds': without_empty({'air': ambience(heard['air']), 'life': ambience(heard['life']), 'far': ambience(heard['far'])}),
                'rooms': [self.room(room) for room in self.of['rooms']], 'curios': [self.curio(curio) for curio in self.of['curios']]}

    def room(self, room):
        one = self.room_keys[room['name']]
        heard = self.rooms[f'{self.picture}-{one}']
        return without_empty({'key': one, 'cover': COVER[room['cover']], 'heard': [sound('ambience', name) for name in heard['heard']], 'isForBoss': 'boss' in room['holds'],
                              'step': sound(None, f"step-{STEPS.get(heard['step'], heard['step'])}") if heard['step'] else None}, may_be_empty=('heard',))

    def curio(self, curio):
        sheet, other = self.sheet(curio), self.others.get(curio['name'])
        heard = self.curios[f'{self.picture}-{sheet}']
        if len(heard['skills']) != len(curio['skills']):
            stop(f'{self.key}: {curio["name"]} has {len(heard["skills"])} sounds for {len(curio["skills"])} skills')
        voice = self.voices.get(f'{self.picture}-{sheet}')
        if other and (len(self.curios.get(f'{self.picture}-{other}', {'skills': []})['skills']) != len(curio['skills']) or not voice or GENDER[voice[1]] == curio['other']['sex']):
            stop(f'{self.key}: who stands in the place of {curio["name"]} has no sounds, or is of the same sex')
        return without_empty({'key': sheet, 'is': curio['kind'], 'holds': [HOLDS[one] for one in curio['holds']], 'rooms': [self.room_keys[room] for room in curio['rooms']],
                              'skills': [self.way(way, sounds) for way, sounds in zip(curio['skills'], heard['skills'])],
                              'sounds': without_empty({'struck': sound('struck', heard['of']), 'waits': sound('ambience', heard['waits']), 'after': sound('ambience', heard['after']), 'cry': sound('cry', heard['cry'])}),
                              'voice': {'manner': voice[0], 'gender': GENDER[voice[1]]} if voice else None, 'other': other})

    @staticmethod
    def way(way, heard):
        skill, _, pose = way
        loud = heard.get('loud') or None
        return without_empty({'skill': key(skill), 'pose': key(pose.removesuffix(THEN_REST)), 'thenAllRest': pose.endswith(THEN_REST), 'work': sound('effect', heard['work']), 'loud': loud if loud != 'normal' else None,
                              'done': sound('effect', heard['gives'])})

    def words(self):
        said = {self.room_keys[room['name']]: {'name': room['name']} for room in self.of['rooms']}
        for curio in self.of['curios']:
            said[self.sheet(curio)] = {'name': curio['name'], 'does': [does for _, does, _ in curio['skills']], 'after': curio['after']}
            if other := curio.get('other'):
                said[self.others[curio['name']]] = {'name': other['name'], 'does': other['skills'], 'after': other['after']}
        return said

    def about(self):
        said = {self.room_keys[room['name']]: room['concept'] for room in self.of['rooms']}
        for curio in self.of['curios']:
            said[self.sheet(curio)] = curio['concept']
            if other := curio.get('other'):
                said[self.others[curio['name']]] = other['concept']
        return said


def places():
    on_map = {place['name']: place for place in MAP['places']}
    drawn = [Drawn(file, on_map) for file in sorted((PLACES / 'final').glob('*.json')) if file.stem != 'heights']
    if left := on_map.keys() - {one.of['location'] for one in drawn}:
        stop(f'the map has places without a table: {left}')
    write_rows('quests/places.jsonl', [one.row() for one in drawn], expect=360)
    write_words('quests/places.json', {one.key: {'name': one.on_map['name'], 'short': one.on_map['short'], 'about': one.on_map['text']} for one in drawn})
    for one in drawn:
        write_big(f'en/quests/places/{one.key}.json', one.words())
        write_big(f'about/quests/places/{one.key}.json', one.about())
    print(f"{sum(len(one.of['rooms']) for one in drawn)} rooms, {sum(len(one.of['curios']) for one in drawn)} curios, {sum(1 for one in drawn for curio in one.of['curios'] if curio.get('other'))} of them for both sexes")
    spoken()


def spoken():
    notices = {row['id']: row for row in lines(experiment('E-0683') / 'quest-texts.jsonl')}
    openings, faces = {row['id']: row for row in lines(experiment('E-0725') / 'openings.jsonl')}, read(experiment('E-0770') / 'envoy-kinds.json')
    noises = {row['key'] for row in read(CONTENT / 'units' / 'noises.json') if row.get('expresses')}
    count = collections.Counter()
    for place, row in notices.items():
        said = {FACTIONS.get(who, 'people'): texts for who, texts in row.items() if who in FACTIONS or who == 'none'}
        opened = {}
        for who, faction in FACTIONS.items():
            if who not in openings[place]:
                continue
            of_each = openings[place][who], faces[place][who]
            if len(of_each[0]) != len(of_each[1]) or len(of_each[0]) != len(row[who]):
                stop(f'{place}, {who}: not as many notices, openings and expressions')
            opened[faction] = [[text, key(face) if key(face) in noises else stop(f'nobody says anything {face}')] for text, face in zip(*of_each)]
        if said.keys() - {'people'} != opened.keys():
            stop(f'{place}: who asks and who speaks differ')
        write_big(f'en/quests/notices/{place}.json', said)
        write_big(f'en/quests/openings/{place}.json', opened)
        count['notices'] += sum(map(len, said.values()))
        count['openings'] += sum(map(len, opened.values()))
    givers = read(REPO / 'v5' / 'src' / 'engine' / 'data' / 'quest-givers.json')
    write_big('en/quests/askers.json', {'people': givers['general'], **{FACTIONS[who]: names for who, names in givers['factions'].items()}})
    print(f"{count['notices']} notices, {count['openings']} openings, {len(givers['general']) + sum(map(len, givers['factions'].values()))} who ask")


def curio_voices():
    rows = []
    for name, voice in read(VOICES / 'index.json').items():
        if name.startswith('curio-'):
            _, manner, whose = name.split('-')
            if missing := [clip for clip in voice['clips'] if not (VOICES / name / f'{clip}.ogg').exists()]:
                stop(f'{name} has no file for {missing}')
            rows.append({'key': f'{manner}/{GENDER[whose]}', 'manner': manner, 'gender': GENDER[whose], **collections.Counter(clip.rsplit('-', 1)[0] for clip in voice['clips'])})
    write_rows('quests/curio-voices.json', rows, expect=12)


if __name__ == '__main__':
    for convert in (small_tables, conditions, shapes, the_talk, the_map, places, curio_voices):
        convert()
