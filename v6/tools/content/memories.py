#!/usr/bin/env python3
"""What people remember (after units.py, retirement.py):

    content/records/memories.json        each kind, who has it, how rare it is for each, its picture, what a letter calls it
    content/records/close-ones.json      what somebody close can be
    content/text/en/records/...          the lines, and "her husband" for each of the 13 by 4

The list is docs/design/memories.json (E-0775 words.py makes it). Here stands what each of its kinds is for the rules.
"""
import json
import re

from rows import DESIGN, content_rows, key, stop, write_rows, write_words

LIST = json.loads((DESIGN / 'memories.json').read_text())
QUESTS = ('easy', 'medium', 'hard', 'nightmare')

# The kind in the list: what happened, and when it is this one.
WHAT = {
    'founded': 'founded', 'joined': 'joined', 'captured': 'captured', 'thrall': 'madeThrall', 'pens': 'sentToPens', 'won-over': 'wonOver', 'left': 'left', 'sold': 'sold', 'escaped': 'escaped',
    'retired': 'retired', 'returned': 'cameBack', 'caught': 'caughtAgain', 'raid': 'raidBeaten', 'lent': 'lentOut', 'hurt': 'wounded', 'healed': 'healed',
    'good-friends': 'goodFriends', 'best-friends': 'bestFriends', 'enemies': 'swornEnemies', 'love': 'fellInLove', 'broke-up': 'brokeUp', 'made-up': 'madeUp', 'engaged': 'engaged', 'divorced': 'divorced',
    'kin-captive': 'kinInChains', 'kin-found': 'kinFound', 'married': 'married', 'birth': 'childBorn', 'child-home': 'childHome', 'lesson': 'lessonFinished', 'star': 'starGained', 'new-skill': 'skillLearned',
    'award': 'awardWon', 'epithet': 'epithetEarned', 'first-good': 'firstOfAGood', 'event': 'inTheNews', 'text': 'inWords',
    'level': ('levelReached', {'at': [5, 10, 15]}), 'level-high': ('levelReached', {'from': 20}), 'level-first': ('firstAtLevel', {'at': [10]}), 'level-first-20': ('firstAtLevel', {'at': [20]}),
    'years': ('yearsWithUs', {'every': 10}), 'years-20': ('yearsWithUs', {'at': [20]}),
    **{f'{start}-{one}': (what, one) for start, what in (('quest-won', 'questWon'), ('quest-lost', 'questLost'), ('first', 'firstWin')) for one in QUESTS},
}
ROLES = {'squad': 'squad', 'close': 'close', 'recruiter': 'helper', 'teacher': 'helper', 'doctor': 'helper'}  # all others: it happened to them
PICTURES = {'the opening picture': 'opening', 'own portrait': 'themselves', 'their portrait': 'theOther', 'the event': 'story', 'the place': 'place', 'icon': 'icon',
            'the wound’s icon': 'wound', 'the skill’s icon': 'skill', 'the good’s icon': 'good'}
NEW_HOME = ('retired', 'returned')  # their event is the paper of that day: the home they go to, or come from
RARITIES = ('Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Mythic')
GROUPS = {'Coming and going': 'comingAndGoing', 'Quests': 'quests', 'Wounds': 'wounds', 'Between people': 'betweenPeople', 'Growth and fame': 'growthAndFame', 'Work': 'work', 'Events': 'events', 'Free text': 'inWords'}
# A letter's own word for a row, where it isn't the kind with the role behind it.
LETTERS = {'quest-won-nightmare': 'won-nightmare', 'quest-lost-nightmare': 'lost-nightmare', 'level-first-20': 'level-first', 'years-20': 'years'}
SLOTS = {'wound-got': 'got', 'wound-healed': 'healed'}
TIES = {'spouse': {'bond': 'married'}, 'engaged': {'bond': 'engaged'}, 'lovers': {'bond': 'lovers'}, 'best-friend': {'bond': 'bestFriends'}, 'uncle': {'tie': 'parent-s-sibling'}, 'nephew': {'tie': 'sibling-s-child'}, 'kin': {'tie': 'further'}}


def slots_of(text):
    return re.findall(r'{([a-z-]+)}', text)


def own_slots(text):
    return re.sub(r'{([a-z-]+)}', lambda slot: f'{{{SLOTS.get(slot[1], slot[1])}}}', text)


def second_lines(text):
    """"{place}, with {names}" needs both. Alone on a quest, only the place is said."""
    if not text:
        return []
    lines = [('more', text)]
    if ', with {names}' in text:
        lines.append(('alone', text.replace(', with {names}', '')))
    return lines


def letter_of(row, role, known):
    if role == 'helper':
        return None
    if row['id'] in LETTERS:
        return LETTERS[row['id']] if role in ('subject', 'squad') else None
    own = f"{row['id']}-{row['role'] if row['role'] in ('squad', 'close', 'parent') else ''}".rstrip('-')
    one = row['id'] if role == 'subject' or row['id'] in ('raid',) or row['id'].startswith('first-') else own
    return one if one in known else None


def memories():
    letters = {row['key'] for row in content_rows('retirement/memories.json')}
    rows, words, told = {}, {}, set()
    for row in LIST['kinds']:
        kind = row['id']
        if kind not in WHAT:
            stop(f'{kind} is a new kind: what is it for the rules?')
        what, when = WHAT[kind] if isinstance(WHAT[kind], tuple) else (WHAT[kind], None)
        role = 'close' if (kind, row['role']) == ('child-home', 'parent') else ROLES.get(row['role'], 'subject')
        side = {'role': role, 'rarity': row['rarity'].lower() if row['rarity'] in RARITIES else None, 'picture': 'newHome' if kind in NEW_HOME else PICTURES[row['picture']]}
        seconds = second_lines(row['second'])
        if seconds:
            side['seconds'] = [{'name': name, 'needs': [SLOTS.get(slot, slot) for slot in slots_of(text)]} for name, text in seconds]
        if letter := letter_of(row, role, letters):
            side['letter'] = letter
            told.add(letter)
        made = rows.setdefault(kind, {'key': kind, 'order': len(rows) + 1, 'group': GROUPS[row['group']], 'what': what, 'sides': []})
        if isinstance(when, str):
            made['difficulty'] = when
        elif when:
            made['reached'] = when
        made['sides'].append({field: value for field, value in side.items() if value is not None})
        words.setdefault(kind, {}).update({role: own_slots(row['line']), **{f'{role}-{name}': own_slots(text) for name, text in seconds}})
    if left := letters - told:
        stop(f'letters tell of {sorted(left)}, and no memory is it')
    write_rows('records/memories.json', list(rows.values()), expect=len(WHAT), may_be_empty=('needs',))
    write_words('records/memories.json', words)


def close_ones():
    rows = [{'key': name, **TIES.get(name, {'tie': name})} for name in LIST['tie_order']]
    write_rows('records/close-ones.json', rows, expect=13)
    write_words('records/close-ones.json', {name: {key(pair).replace('-a-', '-'): says for pair, says in phrases.items()} for name, phrases in LIST['ties'].items()})


if __name__ == '__main__':
    memories()
    close_ones()
