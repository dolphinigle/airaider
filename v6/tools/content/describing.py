#!/usr/bin/env python3
"""What the player may write about somebody, and the parts of attacks' names.

    content/big/en/units/attack-words/<style>.json     "cleave": ["Rank Breaker", ...]            what the attack is
    content/big/en/units/attack-words/before.json      "traits/brave": ["Fearless", ...]          the word before it, by who does it and by its mods
"""
import collections
import json

from big_words import write_big
from rows import REPO, key, stop, write_rows, write_words

POOLS = REPO / 'v5' / 'src' / 'engine' / 'data' / 'pools'
MOVES = {move['name']: key(move['name']) for move in json.loads((REPO / 'v5' / 'src' / 'engine' / 'data' / 'foes.json').read_text())['abilities'].values()}
# Units.md part 3 has the lengths. Only the player's own person has a title.
TEXTS = [('title', 'Title', 24), ('about', 'Who they are', 200), ('biography', 'Life story', 1200), ('shown-as', 'Shown as', 40),
         ('weapon', 'Weapon', 32), ('attack', 'Attack', 32), ('speech', 'Way of speaking', 200)]


def texts():
    write_rows('units/own-texts.json', [{'key': one, 'order': order, 'longest': longest, 'onlyForYou': one == 'title'} for order, (one, _, longest) in enumerate(TEXTS, 1)], expect=7)
    write_words('units/own-texts.json', {one: {'name': name} for one, name, _ in TEXTS})


def kind_of(word):
    """Whose word it is: a personality's, a mod's or a passive's."""
    rows = {kind: {row['key'] for row in json.loads((REPO / 'v6' / 'content' / 'units' / path).read_text()) if kind != 'traits' or row['group'] == 'personality'}
            for kind, path in (('traits', 'traits.json'), ('mods', 'attack/mods.json'), ('passives', 'attack/passives.json'))}
    found = [kind for kind, keys in rows.items() if key(word) in keys]
    return f'{found[0]}/{key(word)}' if len(found) == 1 else stop(f'{word} is one of {found}')


def attack_words():
    # v5 wrote names for every move in every style; a style has only the moves of its skill.
    can_have = {row['key']: row['classes'] for row in json.loads((REPO / 'v6' / 'content' / 'units' / 'attack' / 'moves.json').read_text()) if 'classes' in row}
    actions = collections.defaultdict(dict)
    for done, names in json.loads((POOLS / 'move-actions.json').read_text()).items():
        skill, style, move = done.split('/')
        if key(skill) in can_have.get(MOVES[move], []):
            actions[f'{key(skill)}/{key(style)}'][MOVES[move]] = names
    for style, words in actions.items():
        write_big(f'en/units/attack-words/{style}.json', words)
    before = {kind_of(word): names for word, names in json.loads((POOLS / 'move-modifiers.json').read_text()).items()}
    write_big('en/units/attack-words/before.json', before)
    print(f'{sum(len(names) for words in actions.values() for names in words.values())} names of attacks, {sum(map(len, before.values()))} words before them')


if __name__ == '__main__':
    texts()
    attack_words()
