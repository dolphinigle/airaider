#!/usr/bin/env python3
"""How a company begins (docs/design/new-company.md):

    content/new-game/scenarios.json, difficulties.json, prices.json     the numbers stand here, from that page's tables
    content/new-game/flag*.json                                         the company's flag, from the artists' list: assets v6/flag/flags.json
"""
import json

from rows import REPO, hundredths, key, share, star, write_rows, write_words

FLAGS = json.loads((REPO.parent / 'assets' / 'v6/flag/flags.json').read_text())
NAMES = {part: words for part, words in json.loads((REPO / 'docs/design/company-names.json').read_text()).items() if part != 'about'}

CHARACTER = 5
BODY = {'strong': 8, 'tough': 8, 'nimble': 8, 'clever': 8, 'handsome': 8, 'very-handsome': 20, 'weak': -3, 'frail': -3, 'clumsy': -3, 'dim': -3, 'ugly': -3, 'very-ugly': -5}
MOOD = {'sanguine': 20, 'optimist': 8, 'pessimist': -3, 'depressive': -5}
SKILLS = {1.5: 4, 2: 5, 2.5: 7, 3: 10, 3.5: 14, 4: 19, 4.5: 26, 5: 36}
ATTRIBUTES = {5: -10, 6: -8, 7: -6, 8: -4, 9: -2, 10: 0, 11: 3, 12: 9, 13: 21, 14: 45, 15: 93}


def scenarios():
    write_rows('new-game/scenarios.json', [{
        'key': 'mercenary-company',
        'buildings': ['dormitory', 'gate'],
        'alsoPaid': ['work-yard', 'war-room'],
        'gold': hundredths(200),
        'goods': {good: hundredths(many) for good, many in {'clay': 10, 'vegetables': 35, 'water': 25, 'wood': 30}.items()},
        'names': NAMES,
    }], 1)
    write_words('new-game/scenarios.json', {'mercenary-company': {
        'name': 'Mercenary company',
        'title': 'Captain',
        'story-title': 'A fort of your own',
        # The text of point 2954, for one person instead of three (4403).
        'story': 'One way or another, you ended up here, with an old fort, a leaking roof and an almost empty purse. Everyone said you would never amount to anything.\n\n'
                 'Prove them wrong. Make {company} the most famous company in the region.',
    }})


def difficulties():
    rows = [('hard', 100, 0), ('normal', 75, 1), ('easy', 50, 2)]
    write_rows('new-game/difficulties.json', [{
        'key': name, 'order': order, 'isDefault': order == 1,
        'bonuses': [*([{'stat': 'ByDifficulty', 'share': share(uses / 100 - 1)}] if uses != 100 else []), *([{'stat': 'Manpower', 'plus': hundredths(manpower)}] if manpower else [])],
    } for order, (name, uses, manpower) in enumerate(rows, 1)], 3)
    whom = {'easy': 'newcomers to management games', 'normal': 'most players', 'hard': 'veterans of management games'}
    write_words('new-game/difficulties.json', {name: {'name': name.capitalize(), 'for': f'For {whom[name]}', 'recommended': f'Recommended for {whom[name]}.'} for name, _, _ in rows})


def prices():
    character = [row['key'] for row in json.loads((REPO / 'v6/content/units/traits.json').read_text()) if row['group'] == 'personality']
    write_rows('new-game/prices.json', [{
        'key': 'new-game', 'budget': 40, 'forAGoal': 3, 'forAnEpithet': 1, 'promised': 4,
        'skills': [[star(stars), price] for stars, price in SKILLS.items()],
        'attributes': [[hundredths(value), price] for value, price in ATTRIBUTES.items()],
        'traits': {**BODY, **MOOD, **dict.fromkeys(character, CHARACTER)},
    }], 1)


def flags():
    families, words = [], {}
    for kinds, name in ((FLAGS['patterns'], 'pattern'), (FLAGS['emblems'], 'emblem')):
        rows = []
        for kind in kinds:
            families.append({'key': key(kind['kind']), 'order': len(families) + 1, 'isOfEmblems': name == 'emblem'})
            words[key(kind['kind'])] = {'name': kind['kind']}
            rows += [(one, key(kind['kind'])) for one in kind['list']]
        write_rows(f'new-game/flag-{name}s.json', [{'key': one['file'], 'order': order, 'family': family} for order, (one, family) in enumerate(rows, 1)], 100)
        write_words(f'new-game/flag-{name}s.json', {one['file']: {'name': one['name']} for one, _ in rows})
    write_rows('new-game/flag-families.json', families, sum(len(FLAGS[kinds]) for kinds in ('patterns', 'emblems')))
    write_words('new-game/flag-families.json', words)
    write_rows('new-game/flag-colours.json', [{'key': key(one['name']), 'order': order, 'code': one['hex']} for order, one in enumerate(FLAGS['colours'], 1)], 16)
    write_words('new-game/flag-colours.json', {key(one['name']): {'name': one['name']} for one in FLAGS['colours']})
    usual, size, die = FLAGS['start'], FLAGS['emblem_size'], FLAGS['die']
    write_rows('new-game/flags.json', [{
        'key': 'new-game',
        'usual': {'pattern': usual['pattern'], 'emblem': usual['emblem'], 'cloth': key(usual['cloth']), 'second': key(usual['second']), 'emblemColour': key(usual['emblem_colour']), 'size': usual['emblem_size']},
        'smallest': size['min'], 'largest': size['max'], 'sizeStep': size['step'],
        'dealt': {'cloths': die['cloth_difference'], 'onCloth': die['emblem_against_cloth'], 'onSecond': die['emblem_against_second'], 'smallest': die['emblem_size'][0], 'largest': die['emblem_size'][1]},
    }], 1)


if __name__ == '__main__':
    scenarios()
    difficulties()
    prices()
    flags()
