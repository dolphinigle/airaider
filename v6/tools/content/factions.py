#!/usr/bin/env python3
"""The nine factions and their envoys (after fort.py, quests.py):

    content/factions/factions.json, steps.json, relations.json, loot.json, numbers.json, envoys.json, envoy-voices.json
    content/big/en/factions/greetings/<faction>.json           what an envoy greets us with, by how much they like us
    content/big/about/factions/factions.json, envoys.json      who they are, for the AI

Run again as the envoys' voices are recorded (docs/design/voices.md, part 11).
"""
import collections
import json
import re
from pathlib import Path

from big_words import write_big
from items import RARITY_KEYS
from looks import sounds_of
from rows import CONTENT, DESIGN, experiment, hundredths, key, share, star, stop, v5, write_balance, write_rows, write_words

read = lambda path: json.loads(Path(path).read_text())

ENVOYS = Path('/mnt/work/airaider/assets/v6/envoys')
VOICES = Path('/mnt/work/airaider/assets/v6/voices')
PAPER, DEALS = v5()['params']['factions'], v5()['params']['factionDeals']
# The loot each leans to (Factions.md part 9), as rows of finds/rows.json.
LEANS = {
    'recruits': ['recruit'], 'captives': ['captive'], 'relics': ['relic'], 'chests': ['chest'], 'goods': ['goods'], 'gold': [], 'none': [], 'Skill XP items': ['book-of-any-skill', 'book-of-random-skill'],
    'items': ['add-craft-skill', 'add-fighting-skill', 'attribute-trade', 'forget-skill', 'healing-potion', 'new-attack', 'raise-any-skill', 'raise-main-skill', 'risky-new-skill', 'risky-star'],
}
BELOW_TEN = {'hostile': None, 'cold': DEALS['debtLine'] + 0.01, 'neutral': 0}  # In debt is -10 or less; favour is kept in hundredths.
SKILL_PAYS = 3.75  # Brought down from 5 as the rule asks (point 3334).
OF_V5 = {one['id']: one for one in v5()['factions']}
KEYS = {one: key(of['name']) for one, of in OF_V5.items()}
GENDER = {'him': 'man', 'her': 'woman'}
GREETINGS = ('cool', 'warm')


def page_table():
    """Factions.md, part 9: "| Northern Jarldom | Northerner | recruits | Melee, Leadership | ... |". It is newer than v5."""
    page = (DESIGN / 'v6-modules' / 'Factions.md').read_text()
    rows = re.search(r'\| Faction \| People \|.*?\n\n', page, re.DOTALL).group().replace('**', '').splitlines()[2:]
    return {key(cells[0]): cells for cells in ([cell.strip() for cell in row.strip('|').split('|')] for row in rows if row.strip())}


def step_names():
    """Factions.md, "The names of the steps": those all share, then each faction's own from 40 on."""
    page = (DESIGN / 'v6-modules' / 'Factions.md').read_text()
    cells = lambda row: [cell.strip() for cell in row.strip('|').split('|')]
    shared = cells(re.search(r'^\| Every faction \|.*$', page, re.MULTILINE).group())[1:]
    own = re.search(r'^\| \| 40 \| 80 .*?\n\n', page, re.DOTALL | re.MULTILINE).group().splitlines()
    return shared, {key(row[0]): row[1:] for row in map(cells, own[2:]) if row[0]}


def steps():
    shared, own = step_names()
    begins = list(BELOW_TEN.items()) + [(key(name), at) for name, at in zip(shared[3:], PAPER['ladder'])] + [(f'favour-{at}', at) for at in PAPER['ladder'][len(shared) - 3:]]
    if [key(name) for name in shared] != [name for name, _ in begins[:len(shared)]] or set(own) != set(KEYS.values()):
        stop('the names of the steps are not those of the ladder')
    gifts, people = {row['step']: row for row in PAPER['value']}, {row['step']: row for row in PAPER['free']}
    rows, words, numbers = [], {}, {}
    for name, at in begins:
        gift = gifts.get(at)
        is_shared = name in map(key, shared)
        rows.append({'key': name, 'from': None if at is None else hundredths(at), 'shares': 0 if at is None or at < PAPER['questsAt'] else 1 + sum(at >= more for more in DEALS['weightSteps']),
                     'gift': gift and {'difficulty': gift['difficulty'], 'level': gift['level']}, 'namedBy': [] if is_shared else sorted(own)})
        numbers[name] = {'giftWork': hundredths(gift['wp']) if gift else 0, 'peopleTake': share(people[at]['share']) if at in people else 0}
        words[name] = {'name': shared[[key(one) for one in shared].index(name)]} if is_shared else {one: names[len(rows) - 1 - len(shared)] for one, names in sorted(own.items())}
    write_rows('factions/steps.json', rows, expect=11)
    write_balance('factions/steps', numbers)
    write_words('factions/steps.json', words)


def relations():
    rows, words = [], {}
    for brings, conflict, alliance in ((['quest'], 'War', 'Military alliance'), (['goods', 'relic'], 'Trade war', 'Trade alliance'), (['loan', 'captive'], 'Cold war', 'Spy alliance')):
        for name, stance in ((conflict, 'conflict'), (alliance, 'alliance')):
            pays = DEALS['stance'][stance]
            rows.append({'key': key(name), 'isConflict': stance == 'conflict', 'brings': brings, 'paysThem': share(pays['side']), 'paysOther': share(pays['other'])})
            words[key(name)] = {'name': name}
    write_rows('factions/relations.json', rows, expect=6)
    write_words('factions/relations.json', words)


def loot():
    """What only they give: a skill raised, and a book for one."""
    raises, book = ({row['row']: row for row in PAPER['lootRows']}[one] for one in ('itsRaise', 'itsXp'))
    write_rows('factions/loot.json', [
        {'key': 'their-raise', 'holds': {'item': 'raise-skill', 'found': [{'rarity': RARITY_KEYS[int(at)], 'stars': [star(float(what[0].split(':')[-1]))]} for at, what in raises['cells'].items()]}},
        {'key': 'their-book', 'holds': {'item': 'book-of-skill', 'found': [{'rarity': RARITY_KEYS[int(at)], 'stars': []} for at in book['cells']]}},
    ], expect=2)
    write_balance('factions/loot', {'their-raise': {'weight': hundredths(raises['weight'])}, 'their-book': {'weight': hundredths(book['weight'])}})


def numbers():
    lanes, relation = PAPER['freeWeeks'], DEALS['relation']
    if lanes['unit'] != lanes['blueprint'] or DEALS['lean'] != PAPER['leanWeight']:
        stop('people and blueprints take other times now, or deals lean otherwise than gifts')
    write_rows('factions/numbers.json', [{
        'key': 'factions', 'leaning': PAPER['leanWeight'], 'fromNowhere': share(PAPER['factionless']), 'clearSky': share(0.5),
        # The designer's: one point (D-1103 point 4492).
        'otherEnvoy': hundredths(1),
        'lanes': {'giftWeeks': PAPER['valueWeeks'], 'peopleWeeks': lanes['unit'], 'peopleBonus': share(PAPER['freeBonus']), 'headStart': share(PAPER['headStart']),
                  'recruits': PAPER['unitWeights']['recruit'], 'captives': PAPER['unitWeights']['captive'], 'blueprint': share(PAPER['blueprintChance'])},
        'deals': {'quests': share(DEALS['cardOdds']), 'requests': share(DEALS['perWeek'] * (1 - DEALS['questShare']) / DEALS['offers']), 'enoughShares': DEALS['cap'],
                  'questPays': share(DEALS['bonus']['quest']), 'requestPays': share(DEALS['bonus']['request'])},
        'odd': {'comes': share(DEALS['weirdChance']), 'pays': share(DEALS['weirdPay']), 'damage': share(DEALS['weirdSquad']), 'withSkill': share(SKILL_PAYS), 'ofPeople': share(DEALS['weirdAnswer']), 'paysFavour': share(DEALS['bonus']['weird'])},
        'between': {'brews': share(relation['chance']), 'most': relation['max'], 'ahead': relation['forecast'], 'shortest': relation['weeks'][0], 'longest': relation['weeks'][1], 'work': share(relation['deals'])},
        'favourRow': {'weight': hundredths(1), 'rarity': 'common'},
        'says': {'ownPeople': 'out/job-for-my-own-people', 'atOdds': 'out/job-for-my-peoples-enemies', 'side': 'out/taking-a-side-in-a-conflict'},
    }], expect=1)
    write_balance('factions/numbers', {'factions': {'workForFavour': share(PAPER['favourWp']), 'decay': [{'at': hundredths(at), 'goes': hundredths(goes)} for at, goes in PAPER['decayCurve']]}})


def greetings():
    names = {str(at): name for at, name in zip([-10, -1, 0] + PAPER['ladder'], [row['key'] for row in sorted(json.loads((CONTENT / 'factions/steps.json').read_text()), key=lambda row: row.get('from', -10 ** 9))])}
    for one, lines in read(experiment('E-0753') / 'lines.json').items():
        if set(lines) != set(names):
            stop(f'{one} greets at {list(lines)}')
        write_big(f'en/factions/greetings/{KEYS[one]}.json', {names[at]: says for at, says in lines.items()})


def of_cards(field):
    """The accepted card of each faction on the factions' page: its personality, its story."""
    page = (DESIGN / 'factions.artifact.html').read_text()
    found = re.findall(rf"^\s+{field}: '(.*)',$", page, re.MULTILINE)
    return dict(zip(OF_V5, found)) if len(found) == len(OF_V5) else stop(f'{len(found)} factions have a {field}')


def colours(name):
    line = re.search(rf'^{name} = dict\((.*?)\)', (experiment('E-0725') / 'flags.py').read_text(), re.MULTILINE).group(1)
    return dict(re.findall(r"(\w+)='(#[0-9a-f]{6})'", line))


def factions():
    table, cloth, edge, mind = page_table(), colours('CL'), colours('ED'), of_cards('personality')
    keys = lambda cell: [key(one.strip()) for one in cell.split(',')]
    rows, words = [], {}
    for one, of in OF_V5.items():
        _, people, lean, skills, traits, backgrounds, goods, crown = table.pop(KEYS[one])
        rows.append({'key': KEYS[one], 'people': key(people), 'skills': keys(skills), 'traits': keys(traits), 'backgrounds': keys(backgrounds), 'goods': keys(goods), 'crown': key(crown), 'loot': LEANS[lean], 'likesGold': lean == 'gold', 'cloth': cloth[one], 'edge': edge[one]})
        words[KEYS[one]] = {field: of[field] for field in ('leader', 'envoy', 'home', 'story')}
    if table:
        stop(f'v5 has no {list(table)}')
    write_rows('factions/factions.json', rows, expect=9)
    write_words('factions/factions.json', words)
    write_big('about/factions/factions.json', {KEYS[one]: {'personality': mind[one].replace("\\'", "'"), 'writes': of['voice'], 'arrives': of['form']} for one, of in OF_V5.items()})


def envoys():
    heard = read(experiment('E-0758') / 'sounds' / 'envoys.json')
    drawn = read(ENVOYS / 'envoys.json')['envoys']
    if missing := [one for one in drawn if one not in heard or not (ENVOYS / f'{one}.webp').exists()]:
        stop(f'without sounds or picture: {missing}')
    of_box = lambda percent: share(percent / 100)
    write_rows('factions/envoys.json', [{'key': one, 'faction': KEYS[of['faction']], 'gender': of['sex'], 'sounds': sounds_of(heard[one]), 'height': of_box(of['height']), 'top': of_box(of['top']), 'right': of_box(of['right'])}
                                        for one, of in drawn.items()], expect=72)
    write_big('about/factions/envoys.json', {one: {'type': of['type'], 'dressedAs': of['concept'], 'body': of['body'], 'who': of['who']} for one, of in drawn.items()})


def voices():
    rows = []
    for name, voice in read(VOICES / 'index.json').items():
        if not name.startswith('envoy-'):
            continue
        _, faction, whose = name.split('-')
        clips = collections.Counter(clip.rsplit('-', 1)[0] for clip in voice['clips'])
        if missing := [clip for clip in voice['clips'] if not (VOICES / name / f'{clip}.ogg').exists()]:
            stop(f'{name} has no file for {missing}')
        rows.append({'key': f'{KEYS[faction]}/{GENDER[whose]}', 'faction': KEYS[faction], 'gender': GENDER[whose], 'voice': name, 'clips': {kind: count for kind, count in sorted(clips.items()) if kind not in GREETINGS}, **{kind: clips[kind] for kind in GREETINGS}})
    write_rows('factions/envoy-voices.json', rows, expect=len(rows))
    print(f'{18 - len(rows)} of 18 voices are not recorded yet')


if __name__ == '__main__':
    for convert in (factions, steps, relations, loot, numbers, greetings, envoys, voices):
        convert()
