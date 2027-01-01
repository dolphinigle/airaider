#!/usr/bin/env python3
"""Needs and what meets them, comforts and moods: v5's tables, with the moods of docs/design that v5 has not."""
import json

from rows import CONTENT, hundredths, key, share, stop, v5, write_balance, write_rows, write_words

V5 = v5()
NAMES = {'ThrallFood': 'Thrall food'}  # Mercs and thralls both need food; each side has its own.
LEAVES_AS = {'Food': 'hungry', 'Drink': 'thirsty'}
RATIONS = {'Food', 'Drink', 'Hygiene', 'ThrallFood', 'Discipline'}  # Needs.md part 10, "Before a need's building stands".


def needs():
    of_v5 = V5['needs']
    missed = V5['params']['morale']['unmetPenalty']
    write_rows('needs/needs.json', [
        {'key': key(NAMES.get(need['need'], need['need'])), 'order': order, 'whose': 'thrall' if need['thralls'] else 'merc', 'isBasic': need['basic'],
         'leavesAs': LEAVES_AS[need['need']] if need['leaves'] else None, 'isExtra': need['need'] == 'Quarters', 'hasRations': need['need'] in RATIONS} for order, need in enumerate(of_v5, 1)], expect=10)
    write_words('needs/needs.json', {key(NAMES.get(need['need'], need['need'])): {'name': 'Food' if need['need'] == 'ThrallFood' else need['need']} for need in of_v5})
    write_balance('needs/needs', {key(NAMES.get(need['need'], need['need'])): {'missed': hundredths(missed.get(need['need'], 0))} for need in of_v5})


def items():
    toggles = {}
    for upgrade in json.loads((CONTENT / 'fort/upgrades.json').read_text()):
        if upgrade['group'] == 'need-toggle':
            toggles[upgrade['building'], upgrade['good'], upgrade['tier']] = upgrade['key']
    rows, words = [], {}
    for need in V5['needs']:
        of = key(NAMES.get(need['need'], need['need']))
        for item in need['items']:
            good, = item['goods']
            row = {'key': f'{of}/{key(good)}', 'need': of, 'tier': item['tier'], 'good': key(good)}
            if item['node']:
                row['upgrade'] = toggles.pop((key(need['building']), key(good), item['tier']))
            else:
                words[row['key']] = {'name': item['label']}
            rows.append(row)
    if toggles:
        stop(f'toggles of needs that meet none: {sorted(toggles.values())}')
    write_rows('needs/items.json', rows, expect=6 * 10 + 7 + 3 * 14)
    write_words('needs/items.json', words)


def comforts():
    write_rows('needs/comforts.json', [
        {'key': key(good), 'tier': int(tier)} for tier, goods in V5['comforts'].items() for good in goods], expect=62)


# Those of v6 that v5 has not: Relations.md part 10, Captives.md part 10, Retirement.md part 10, Events.md rule 12.
A_YEAR = 16  # D-1103 point 4030; v5's was 12
NEW_MOODS = {
    'Taken prisoner': {'points': -50}, 'Recently converted': {'points': -50}, 'Came back from retirement': {'points': -50, 'weeks': 16},
    'Pregnant': {'points': 10}, 'My wife is pregnant': {'points': 3},
    'Trying for a baby': {'points': 3}, 'Our child is born': {'points': 10, 'weeks': A_YEAR}, 'Our child is one': {'points': 10, 'weeks': A_YEAR},
    'Our child is home': {'points': 10, 'weeks': A_YEAR}, 'A birth in the company': {'points': 3, 'weeks': 4}, 'A child came home': {'points': 3, 'weeks': 4},
    'Good news': {'points': 3, 'weeks': 1}, 'Sad news': {'points': -3, 'weeks': 1}, 'A scare': {'points': 3, 'weeks': 1}, 'Takes heart': {'points': -3, 'weeks': 1},
}


def moods():
    rows, words = [], {}

    def add(name, points=0, weeks=0, always=None):
        shown = name[0] + name[1:].lower()
        rows.append({'key': key(name), **({'always': hundredths(always)} if always else {'points': points}), 'weeks': weeks or None})
        words[key(name)] = {'name': shown}

    for mood in V5['params']['moodlets']['kinds'].values():
        add(mood['label'], mood['points'], mood['weeks'], mood.get('morale'))
    for name, mood in NEW_MOODS.items():
        add(name, **mood)
    write_rows('needs/moods.json', rows, expect=46)
    write_words('needs/moods.json', words)


def numbers():
    params = V5['params']
    morale, food, captives, moods_of_v5 = params['morale'], params['food'], params['captives'], params['moodlets']
    if len(set(morale['levelWp'])) > 1 or len(set(morale['dreadLevelWp'])) > 1:
        stop('a portion is no longer the same at every tier')
    # Terror's table and what thralls get are both shown on the scale of Morale (point 1328).
    scale = 1 / morale['thrallWeight']

    def side(work, table, times):
        return {'portion': share(work), 'points': hundredths(morale['pointsPerWp'] * work * times), 'forLevel': [hundredths(points * times) for points in table[1:]]}

    write_rows('needs/numbers.json', [{
        'key': 'needs', 'traitShare': share(morale['traitShare']), 'moodShare': share(moods_of_v5['pointShare']), 'avatarMood': hundredths(morale['traitMorale']['Avatar']),
        'fed': share(food['fedShare']), 'leaveAfter': food['leaveAt'], 'leaveEachWeek': food['leavePerWeek'], 'onReturn': key('Came back from retirement'),
        'richWeeks': 20, 'brokeWeeks': 1}], expect=1)  # v5's events/list/when.ts
    write_balance('needs/numbers', {'needs': {
        'mercs': side(morale['levelWp'][0], morale['forLevel'], 1), 'thralls': side(morale['dreadLevelWp'][0], morale['terrorForLevel'], scale),
        'pointsForWork': hundredths(morale['pointsPerWp']), 'thrallCounts': share(morale['thrallWeight']),
        'controlForWork': hundredths(captives['controlPerWp']), 'defiance': [hundredths(points) for points in captives['defiance'][1:]],
        'wageForWork': hundredths(params['roster']['wagePerW'])}})


if __name__ == '__main__':
    for convert in (needs, items, comforts, moods, numbers):
        convert()
