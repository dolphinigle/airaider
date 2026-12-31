#!/usr/bin/env python3
"""The nine factions and their envoys (after fort.py, quests.py):

    content/factions/factions.json, envoys.json, envoy-voices.json
    content/big/about/factions/factions.json, envoys.json      who they are, for the AI

Run again as the envoys' voices are recorded (docs/design/voices.md, part 11).
"""
import collections
import json
import re
from pathlib import Path

from big_words import write_big
from looks import sounds_of
from rows import DESIGN, experiment, key, share, stop, v5, write_rows, write_words

read = lambda path: json.loads(Path(path).read_text())

ENVOYS = Path('/mnt/work/airaider/assets/v6/envoys')
VOICES = Path('/mnt/work/airaider/assets/v6/voices')
OF_V5 = {one['id']: one for one in v5()['factions']}
KEYS = {one: key(of['name']) for one, of in OF_V5.items()}
GENDER = {'him': 'man', 'her': 'woman'}
GREETINGS = ('cool', 'warm')


def page_table():
    """Factions.md, part 9: "| Northern Jarldom | Northerner | recruits | Melee, Leadership | ... |". It is newer than v5."""
    page = (DESIGN / 'v6-modules' / 'Factions.md').read_text()
    rows = re.search(r'\| Faction \| People \|.*?\n\n', page, re.DOTALL).group().replace('**', '').splitlines()[2:]
    return {key(cells[0]): cells for cells in ([cell.strip() for cell in row.strip('|').split('|')] for row in rows if row.strip())}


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
        _, people, _, skills, traits, backgrounds, goods, crown = table.pop(KEYS[one])
        rows.append({'key': KEYS[one], 'people': key(people), 'skills': keys(skills), 'traits': keys(traits), 'backgrounds': keys(backgrounds), 'goods': keys(goods), 'crown': key(crown), 'cloth': cloth[one], 'edge': edge[one]})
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
        rows.append({'key': f'{KEYS[faction]}/{GENDER[whose]}', 'faction': KEYS[faction], 'gender': GENDER[whose], 'clips': {kind: count for kind, count in sorted(clips.items()) if kind not in GREETINGS}, **{kind: clips[kind] for kind in GREETINGS}})
    write_rows('factions/envoy-voices.json', rows, expect=len(rows))
    print(f'{18 - len(rows)} of 18 voices are not recorded yet')


if __name__ == '__main__':
    for convert in (factions, envoys, voices):
        convert()
