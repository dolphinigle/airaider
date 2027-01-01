#!/usr/bin/env python3
"""Recipes: every way v5 makes a good, with what the paper says it takes. Run it after fort.py, whose upgrades unlock them."""
import json

from rows import CONTENT, hundredths, key, share, stop, v5, write_balance, write_rows

RESTS_IN_WINTER = {'vegetables', 'grain', 'fruit'}  # Work.md part 10, "The Farm makes no food in winter" (3736).


def main():
    unlocks = {row['key'] for row in json.loads((CONTENT / 'fort/upgrades.json').read_text()) if row['group'] == 'makes'}
    rows, numbers = [], {}
    for good, balance in v5()['balance'].items():
        by_building = {}
        for source in balance['sources']:
            by_building.setdefault(source['building'], []).append(source)
        for building, ways in by_building.items():
            made = f'{key(building)}/{key(good)}'
            in_all = set.intersection(*(set(way['recipe']) for way in ways))
            for order, way in enumerate(ways, 1):
                if sorted(way['recipe']) != sorted(way['inputs']):
                    stop(f'{made}: made of {way["recipe"]}, takes {list(way["inputs"])}')
                own = '-'.join(key(one) for one in way['recipe'] if one not in in_all)
                one = f'{made}/{own}' if len(ways) > 1 else made
                rows.append({'key': one, 'building': key(building), 'makes': key(good), 'from': [key(part) for part in way['recipe']], 'order': order,
                             'unlockedBy': made if made in unlocks else None, 'notIn': ['winter'] if building == 'Farm' and good in RESTS_IN_WINTER else []})
                numbers[one] = {'takes': [share(way['inputs'][part]) for part in way['recipe']], 'work': share(way['work'])}
    params = v5()['params']
    # Embassy tiles make favour, whoever's (Factions.md rule 5).
    factions = [key(one['name']) for one in v5()['factions']]
    for order, faction in enumerate(sorted(factions), 1):
        rows.append({'key': f'embassy/{faction}', 'building': 'embassy', 'makes': f'favour/{faction}', 'from': [], 'order': order, 'unlockedBy': None, 'notIn': []})
        numbers[f'embassy/{faction}'] = {'takes': [], 'work': share(params['factions']['favourWp'])}
    write_rows('work/recipes.json', rows, expect=151, may_be_empty=['from'])
    write_balance('work/recipes', numbers)
    write_rows('work/numbers.json', [{'key': 'work', 'manpower': hundredths(params['prestige']['manpower']['base']), 'mercTakes': hundredths(1), 'thrallTakes': hundredths(params['base']['thrallHousing']),
        'least': hundredths(params['base']['wpBase']), 'eachLevel': hundredths(params['base']['wpPerLevel']), 'levelForTier': params['base']['tile']['gateByTier'],
        'toggles': [{'step': step, 'takes': share(net), 'gives': share(net * params['base']['toggleShown'])} for step, net in enumerate(params['base']['toggleNet'], 2)],
        'highestPriority': params['base']['tile']['autoPrioMax']}], expect=1)
    # A building without people is better by its tiers alone.
    write_balance('work/numbers', {'work': {'expected': [share(1 + more) for _, more in params['contracts']['stepTarget']]}})


if __name__ == '__main__':
    main()
