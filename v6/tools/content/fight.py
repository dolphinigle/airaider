#!/usr/bin/env python3
"""Enemies: their 20 classes, what can lie on them, the 36 kinds, each one drawn, and what they are called (after attacks.py)."""
import json
import re

from big_words import write_big
from rows import CONTENT, DESIGN, REPO, experiment, hundredths, key, share, stop, v5, without_empty, write_rows, write_words

V5 = v5()
WORDS, PARAMS = V5['content'], V5['params']
FOES = json.loads((REPO / 'v5' / 'src' / 'engine' / 'data' / 'foes.json').read_text())
CLASSES = json.loads((DESIGN / 'enemy-classes.json').read_text())
MOVES = {row['key']: row for row in json.loads((CONTENT / 'units' / 'attack' / 'moves.json').read_text())}
TABLE = experiment('E-0654')
POOLS = REPO / 'v5' / 'src' / 'engine' / 'data' / 'pools'
SOUNDS = json.loads((experiment('E-0758') / 'sounds' / 'enemies.json').read_text())
DAMAGE = {'Storm': 'lightning', 'Lightning': 'lightning', 'Chaos': 'dark'}
# Fight.md part 9: how much of each place a class wants. The fourth column of the page is no place: a fight has three foes at most.
WANTS = PARAMS['foes']['rankWant']
PLACES = PARAMS['foes']['count'][1]
# The one class whose name differs from v5's.
OLD_NAME = {'Witch / Shaman': 'Witch'}
# Enemies whose words come from elsewhere: v5 had Unknown in the Fae's place.
OWN_NAMES = {'fae': TABLE / 'names' / 'fae.json'}


def damage(name):
    return None if name == 'none' else DAMAGE.get(name, key(name))


def classes():
    rows, words = [], {}
    for one in CLASSES['classes']:
        moves = {key(FOES['abilities'][move]['name']): FOES['abilities'][move] for move in one['pool']}
        own = {move: share(old['byArch'][name] / 100) for move, old in moves.items() if (name := OLD_NAME.get(one['name'], one['name'])) in old.get('byArch', {})}
        rows.append({'key': key(one['name']), 'class': key(one['cls']), 'places': [WANTS[want] for want in one['ranks'][:PLACES]], 'hp': share(one['hp']),
                     'moves': list(moves), 'hits': {move: hit for move, hit in own.items() if hit != MOVES[move]['hit']}, 'about': one['job']})
        words[key(one['name'])] = {'name': one['name']}
    write_rows('fight/classes.json', rows, expect=20)
    write_words('fight/classes.json', words)


def mods():
    fight, items = PARAMS['fight'], PARAMS['items']
    counter, lengths = fight['counter'], PARAMS['foes']['length']
    more, less = lambda times: share(times - 1), lambda times: share(1 / times - 1)  # "By": all of it is twice as much, or half.
    in_hand, at_range = ['melee', 'ranged'], ['magic', 'spirit']
    does = {
        'Tough': {'MoreHp': {'by': share(1)}}, 'Resistant': {'TakesLess': {'by': share(1)}}, 'Strong': {'HitsMore': {'by': share(1)}}, 'Fast': {'ActsFaster': {'by': share(1)}},
        'Poisonous': {'Poisons': {'size': share(PARAMS['foes']['poisonStar'])}},
        'Regenerating': {'Regenerates': {'size': share(counter['regen'])}}, 'Vampiric': {'DrinksLife': {'size': share(1 / counter['vampDiv'])}},
        'Thorns': {'HurtsBack': {'size': share(counter['reflect']), 'from': in_hand}}, 'Mirrored': {'HurtsBack': {'size': share(counter['reflect']), 'from': at_range}},
        'Ethereal': {'TakesLess': {'by': less(counter['ethereal']), 'from': in_hand}},
        'Ambush': {'Ambushes': {'speed': share(fight['ambushSpeed']), 'seconds': lengths['normal'], 'secondsWithBoss': lengths['boss']}},
        **{one: {'HitsMore': {'by': more(counter['touched']), 'with': damage(kind)}} for one, kind in WORDS['TOUCHED'].items()},
        **{one: {'TakesLess': {'by': less(counter['skin'])}} for one in WORDS['SKINNED']},
        'Weakened': {'HitsMore': {'by': share(-.5)}},  # D-1103 point 4408: "a mod that reduce enemy damage by 50%"
        'Undying': {'RisesOnce': {'hp': share(items['elite']['Undying'][0])}}, 'Ironclad': {'TakesLess': {'by': less(items['elite']['Ironclad'][0])}},
        'Frenzied': {'ActsFaster': {'by': more(items['elite']['Frenzied'][0])}}, 'Herculean': {'HitsMore': {'by': more(items['elite']['Herculean'][0])}}}
    groups = {'starred': ['Tough', 'Resistant', 'Strong', 'Fast', 'Poisonous'], 'counter': WORDS['BATTLE_MODS'], 'elite': list(items['elite']), 'easier': ['Weakened']}
    rows = [{'key': key(name), 'group': group, 'does': [does.pop(name)]} for group, names in groups.items() for name in names]
    if does:
        stop(f'no group has {list(does)}')
    write_rows('fight/foe-mods.json', rows, expect=22)
    write_words('fight/foe-mods.json', {key(name): {'name': name} for names in groups.values() for name in names})


def kinds():
    # enemy-types.md: "| Bandits | who they are | resist | weak |", twice; E-0774: "Bandits | its line | what its icon shows".
    told = {name: rest for name, *rest in re.findall(r'^\| (\w[^|]*?) \| ([^|]{60,}?) \| (\w+) \| (\w+) \|$', (DESIGN / 'enemy-types.md').read_text(), re.MULTILINE)}
    lines = dict(line.split(' | ')[:2] for line in (experiment('E-0774') / 'types' / 'table.txt').read_text().splitlines() if line and not line.startswith('#'))
    if not told.keys() == lines.keys() or {key(name) for name in told} != CLASSES['kinds'].keys():
        stop(f"the kinds differ: {told.keys() ^ lines.keys()}, {({key(name) for name in told}) ^ CLASSES['kinds'].keys()}")
    rows = [{'key': key(name), 'classes': {key(one): share(lean) for one, lean in CLASSES['kinds'][key(name)].items() if lean}, 'resists': damage(resists), 'weakTo': damage(weak),
             'raids': resists == weak == 'none', 'about': about} for name, (about, resists, weak) in told.items()]
    if sum(row['raids'] for row in rows) != 6:
        stop('six kinds raid the fort (1594)')
    write_rows('fight/enemy-kinds.json', rows, expect=36)
    write_words('fight/enemy-kinds.json', {key(name): {'name': name, 'line': line} for name, line in lines.items()})


def sounds_of(heard):
    figure = lambda part, name: f'{part}/{key(name)}' if name else None
    attack = heard['attack']
    return without_empty({
        'attack': without_empty({'start': figure('start', attack['start']), 'blow': figure('blow', attack['blow']), 'touches': figure('touches', attack['touches']),
                                 'along': [figure('along', what) for what in attack['along']], 'loud': attack['loud'] if attack['loud'] != 'normal' else None}),
        'struck': key(heard['struck']), 'under': key(heard['under']) if heard['under'] else None, 'cry': heard['cry'] or None})


def enemies():
    rows = []
    for kind in CLASSES['kinds']:
        for row in json.loads((TABLE / 'table' / f'{kind}.json').read_text()):
            one, rank, _ = row['id'].rsplit('-', 2)
            heard = SOUNDS.get(f"{kind}-{row['id']}") or stop(f"{kind} {row['id']} has no sounds")
            rows.append({'key': f"{kind}-{row['id']}", 'kind': kind, 'class': one, 'rank': rank, 'sex': row['sex'] if row['sex'] != 'monster' else None,
                         'sounds': sounds_of(heard), 'member': row['member'], 'about': row['who']})
    write_rows('fight/enemies.jsonl', rows, expect=4608)


def names():
    """Foes have names whole. A boss has one on a word that fits it, or a first half and the word."""
    foes, bosses, firsts = [json.loads((POOLS / f'{file}.json').read_text()) for file in ('foe-names', 'boss-names', 'boss-descriptors')]
    words = {'any': ['Warden', 'Butcher', 'Brute', 'Glutton', 'Hunter', 'Tyrant', 'Jailer'], 'people': ['Captain', 'Hermit', 'Prophet', 'Saint', 'Smith', 'Fool', 'Shepherd'],
             'man': ['King', 'Baron', 'Bishop', 'Knight'], 'woman': ['Widow', 'Hag', 'Matron', 'Queen']}  # v5's text/atoms.ts, BOSS_WORDS.
    write_rows('fight/boss-words.json', [{'key': key(word), 'forPeople': who != 'any', 'onlyFor': who if who in ('man', 'woman') else None} for who, some in words.items() for word in some], expect=22)
    write_words('fight/boss-words.json', {key(word): {'name': word} for some in words.values() for word in some})
    count = 0
    for name in json.loads((CONTENT / 'text' / 'en' / 'fight' / 'enemy-kinds.json').read_text()).items():
        kind, shown = name[0], name[1]['name']
        if own := OWN_NAMES.get(kind):
            given = json.loads(own.read_text())
            of_foes, of_words, of_firsts = given['foe-names'], given['boss-names'], given['boss-descriptors']
        else:
            of_foes, of_firsts = foes[shown], firsts[shown]
            of_words = {word.split('/')[1]: some for word, some in bosses.items() if word.split('/')[0] == shown}
        said = {'foes': of_foes, 'boss-firsts': of_firsts, **{f'bosses/{key(word)}': some for word, some in of_words.items()}}
        write_big(f'en/fight/names/{kind}.json', said)
        count += sum(map(len, said.values()))
    print(f'{count} names of foes and bosses')


def any_share(ends):
    return {'from': share(ends[0]), 'until': share(ends[1])}


def difficulties():
    """Fight.md rules 29 and 30; the order is that of v5's prices."""
    foes, mults = PARAMS['foes'], PARAMS['quest']['mult']
    rows = []
    for order, one in enumerate(sorted(mults, key=mults.get), 1):
        starred, is_easy = foes['starred'][one], one == 'easy'
        low, high = starred['stars']
        rows.append(without_empty({
            'key': one, 'order': order, 'items': share(foes['pack'][one] - 1), 'lastLeader': 'elite' if is_easy else 'boss', 'lastLength': round(1000 * foes['length']['easy' if is_easy else 'boss']),
            'stars': [star(low + half / 2) for half in range(round((high - low) * 2) + 1)], 'bossMods': starred['n'], 'eliteAlways': 'tough' if is_easy else None, 'easier': any_share(foes['leeway']) if is_easy else None}) | {'items': share(foes['pack'][one] - 1)})
    write_rows('fight/difficulties.json', rows, expect=4)
    write_words('fight/difficulties.json', {one: {'name': one.capitalize()} for one in mults})


def star(number):
    return int(number) if number == int(number) else number


def numbers():
    """Fight.md parts 6, 10 and rule 42; v5's P.fight and P.foes."""
    fight, foes, ms = PARAMS['fight'], PARAMS['foes'], lambda seconds: round(seconds * 1000)
    write_rows('fight/numbers.json', [{
        'key': 'fight', 'damage': hundredths(fight['wpDps']), 'damageEachLevel': share(0.5), 'improvised': share(2 / 3), 'cooldown': ms(foes['cooldown']), 'slow': share(foes['slowCd']), 'quick': share(foes['quickCd']),
        'opening': share(fight['opening']), 'criticalChance': share(fight['critChance']), 'critical': share(fight['critMult']), 'weak': share(fight['typeWeak']), 'resisted': share(fight['typeResist']),
        'places': {key(name): [share(one) for one in places] for name, places in fight['place'].items()}, 'damageOf': {'magic': 'fire', 'melee': 'physical', 'ranged': 'physical', 'spirit': 'spirit'}, 'helpsItselfOnly': 'spirit',
        'hurtsFor': foes['dotSeconds'], 'harderFrom': ms(fight['clockAt']), 'harderFromWithBoss': ms(fight['clockBoss']), 'harderEachSecond': share(fight['clockRate']), 'end': ms(fight['hardStop']), 'beat': ms(fight['dt']),
        'leastHit': hundredths(1), 'bigBlow': share(0.3), 'mediumBlow': share(0.15)}], expect=1)
    write_rows('fight/foes.json', [{
        'key': 'fight', 'howMany': list(range(foes['count'][0], foes['count'][1] + 1)), 'worth': [share(1 + step * foes['versionBonus']) for step in range(3)], 'modsAt': [foes['modStar'][rank] for rank in ('normal', 'elite', 'boss')],
        'chance': any_share(foes['roll']), 'starsFrom': share(foes['starCurve'][0]), 'starsAdd': share(foes['starCurve'][1]), 'bossAlways': 'tough',
        'length': ms(foes['length']['normal']), 'costs': share(foes['fightShare']), 'rest': share(fight['healAfterFight']), 'lastHits': share(foes['edgeMargin'])}], expect=1)
    write_rows('fight/expected.json', [{'key': 'fight', 'levels': foes['eLevels'], 'relic': [share(one) for one in foes['relic']], 'mods': [share(one) for one in foes['mods']], 'modWorth': share(foes['modWorth'])}], expect=1)


if __name__ == '__main__':
    for convert in (numbers, difficulties, classes, mods, kinds, enemies, names):
        convert()
