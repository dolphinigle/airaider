#!/usr/bin/env python3
"""What attacks are made of: moves, mods, passives, styles and kinds of damage, out of v5's foes.json (its table) and abilities.ts (its rules)."""
import json

from rows import HERE, REPO, key, share, stop, v5, write_rows, write_words

V5 = v5()
WORDS, PARAMS = V5['content'], V5['params']
FOES = json.loads((REPO / 'v5' / 'src' / 'engine' / 'data' / 'foes.json').read_text())
# v5's fight/abilities.ts, FOE_RULES and modFits: whom it reaches, what it does with its second number, how fast; and which mod goes on which.
RULES = json.loads((HERE / 'names' / 'move-rules.json').read_text())
MOVE_KEY = {one: key(move['name']) for one, move in FOES['abilities'].items()}
DAMAGE = {'Chaos': 'Dark'}


def moves():
    rows, words = [], {}
    for one, move in FOES['abilities'].items():
        if one not in RULES['moves']:
            stop(f'names/move-rules.json has no {one}')
        rule = RULES['moves'][one]
        first, second = [part['pct'] for part in (*move['parts'], {'pct': None})][:2]
        # Some cost a merc another share than a foe; a foe's own stands with its class, in Fight.
        hit = move.get('byArch', {}).get('Merc') or first or next(iter(move['byArch'].values()))
        size = move.get('scale') or (second or 0) / 100
        rows.append({
            'key': MOVE_KEY[one], 'reach': rule.get('reach', 'front'), 'speed': rule.get('speed'), 'hit': share(hit / 100),
            'classes': [key(skill) for skill, pool in FOES['mercPools'].items() if one in pool],
            'hitOnNext': share(size) if rule.get('reach') == 'front-and-next' else None,
            'does': [{rule['does']: {'size': share(size)}}] if 'does' in rule else None})
        words[MOVE_KEY[one]] = {'name': move['name']}
    write_rows('units/attack/moves.json', rows, expect=29, may_be_empty=['classes'])
    write_words('units/attack/moves.json', words)


def mods():
    # What each number of P.foes.abilityMods says. The first is how much, "time" for how long, in cooldowns.
    parts = {'hit': ('HitsHarder', -1), 'cd': ('TakesLonger', -1), 'crit': ('MoreCriticals', 0), 'block': ('Blocks', 0), 'heal': ('HealsSelf', 0),
             'dot': ('HurtsOn', 0), 'knock': ('KnocksBack', 0), 'weak': ('Weakens', 0), 'str': ('StrengthensFront', 0)}
    whose = {'Berserking': 'HarderWhenHurt', 'Executioner': 'HarderOnHurt'}
    rows, names = [], {}
    for name, numbers in PARAMS['foes']['abilityMods'].items():
        numbers, does = dict(numbers), []
        if 'step' in numbers:
            step = numbers.pop('step')
            does.append({'HarderEachUse': {'from': share(numbers.pop('start', step)), 'step': share(step), 'until': share(numbers.pop('max', None) or numbers.pop('min'))}})
        if 'scale' in numbers:
            does.append({whose[name]: {'size': share(numbers.pop('scale'))}})
        time = numbers.pop('time', None)
        for one, number in numbers.items():
            part, plain = parts[one]
            does.append({part: {'size': share(number + plain), **({'for': share(time)} if time else {})}})
        if name == 'Element':
            does.append({'ChangesDamage': {}})
        fits = RULES['mods'].get(name, {})
        rows.append({'key': key(name), 'does': does, 'notOn': [MOVE_KEY[one] for one in fits.get('notOn', [])],
                     'onlyOnSingleFoe': fits.get('onlyOnSingleFoe'), 'forFoes': name in PARAMS['foes']['dealtMods']})
        names[key(name)] = {'name': name}
    if {names[one]['name'] for one in names} != {*WORDS['ABILITY_MODS'], 'Element'}:
        stop('the mods and their numbers are not the same ones')
    write_rows('units/attack/mods.json', rows, expect=15)
    write_words('units/attack/mods.json', names)


def passives():
    attributes = {short: key(name) for short, name in WORDS['ATTR_NAME'].items()}
    write_rows('units/attack/passives.json', [
        {'key': key(name), 'bonuses': [{'stat': 'Attribute', 'of': attributes[one], 'plus': 100}]} for name, one in WORDS['PASSIVE_MODS'].items()], expect=5)
    write_words('units/attack/passives.json', {key(name): {'name': name} for name in WORDS['PASSIVE_MODS']})


def damage_kinds():
    names = {one: DAMAGE.get(one, one) for one in WORDS['DAMAGE_TYPES']}
    write_rows('units/attack/damage-kinds.json', [{'key': key(name), 'isMagic': one in WORDS['MAGIC_TYPES']} for one, name in names.items()], expect=6)
    write_words('units/attack/damage-kinds.json', {key(name): {'name': name} for name in names.values()})


def styles():
    damage_of = {style: key(DAMAGE.get(one, one)) for one, style in WORDS['ELEMENT_STYLE'].items()}
    rows, words = [], {}
    for skill, styles_of in WORDS['FIGHT_STYLES'].items():
        for style in styles_of:
            one = f'{key(skill)}/{key(style)}'
            rows.append({'key': one, 'class': key(skill), 'peoples': WORDS['STYLE_RACES'].get(style), 'damage': damage_of.get(style) if skill == 'Magic' else None})
            words[one] = {'name': style}
    write_rows('units/attack/styles.json', rows, expect=29)
    write_words('units/attack/styles.json', words)


if __name__ == '__main__':
    for convert in (moves, mods, passives, damage_kinds, styles):
        convert()
