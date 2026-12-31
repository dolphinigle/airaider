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
# Units.md part 3 has the lengths, Asks.md part 9 what the AI may write (none: it is never asked for).
TEXTS = [('title', 'Title', 'life', 24, None), ('about', 'Who they are', 'life', 200, 60), ('biography', 'Life story', 'life', 1200, 480), ('shown-as', 'Shown as', 'life', 40, 30),
         ('weapon', 'Weapon', 'fight', 32, 32), ('attack', 'Attack', 'fight', 32, 28), ('speech', 'Way of speaking', 'speech', 200, 140)]
# The Character screen (E-0720 mock/look): the portrait's lines and faces, then the figures; "both walks" are one line.
WISHES = ('wishes', 'Special image instructions', 'wishes', 1200, None)
LOOK = [('concept', 'Concept', 600), ('personality', 'Personality', 600), ('body', 'Body', 600), ('animal', 'Animal', 600), ('tail', 'Tail', 600), ('face', 'Face', 600), ('marks', 'Marks', 600),
        ('clothes', 'Clothes', 600), ('carries', 'Carries', 600), ('mood', 'Mood', 600), ('pose', 'Pose', 1200), ('place', 'Place', 600)]
FACES = [('calm', 'Calm'), ('happy', 'Happy'), ('angry', 'Angry'), ('shocked', 'Shocked')]
POSES = [('standing', 'Standing', None), ('walking', 'Walking', None), ('work-first', 'Work, first', 'work'), ('work-then', 'Work, then', 'work'), ('with-whom', 'With whom', None), ('resting', 'Resting', None),
         ('free-time', 'Free time', 'leisure'), ('talking', 'Talking', None), ('celebrating', 'Celebrating', None), ('sad', 'Sad', None), ('angry', 'Angry', None), ('hit', 'Hit', None), ('torn', 'Torn clothes', None),
         ('winding-up', 'Winding up', 'attack'), ('attacking', 'Attacking', 'attack')]
MAY_BE_EMPTY = {'look/animal', 'look/tail', 'look/marks', 'pose/with-whom'}
PICTURES = [(f'look/{one}', name, 'look', longest, longest, None) for one, name, longest in LOOK] + [(f'face/{one}', name, 'face', 600, 600, None) for one, name in FACES] \
    + [(f'pose/{one}', name, 'pose', 600, 600, heard) for one, name, heard in POSES]


def texts():
    every = [(*one, None) for one in TEXTS + [WISHES]] + PICTURES
    write_rows('units/own-texts.json', [
        {'key': one, 'order': order, 'part': part, 'longest': longest, 'fromAi': from_ai, 'heard': heard, 'mayBeEmpty': one in MAY_BE_EMPTY, 'onlyForYou': one == 'title', 'onlyForFighters': one == 'weapon'}
        for order, (one, _, part, longest, from_ai, heard) in enumerate(every, 1)], expect=39)
    write_words('units/own-texts.json', {one: {'name': name} for one, name, *_ in every})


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
