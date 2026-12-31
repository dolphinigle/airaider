#!/usr/bin/env python3
"""What becomes of a merc who retires (after units.py, factions.py, lines.py):

    content/retirement/homes.json, jobs.json       the 43 homes and 262 jobs; five titles for the paper on retiring and five on coming back
    content/retirement/voices.jsonl                 for each archetype and gender: which three lives they may lead, by best skill, low or high
    content/retirement/memories.json                what a letter can tell of
    content/big/en/retirement/lives/<archetype>.json        "man/cooking/low": [[greeting, what I do now, farewell], ...three]
    content/big/en/retirement/letters/<archetype>.json      what goes with any life: "man/greetings": [...], "man/memory/love": [...]
"""
import collections
import json
import re

from big_words import write_big
from rows import CONTENT, experiment, key, stop, write_rows, write_words

SOURCE = experiment('E-0778')
GENDER = {'m': 'man', 'w': 'woman'}
LIVES = 3
TITLES = 5
# D-1103 points 4261 to 4263, and epilogue.md "The letter".
TOLD_LIKE_EPIC = {'best-friends', 'sold-close', 'retired-close', 'love', 'enemies', 'level-high', 'years', 'award'}
LAST_RESORT = {'raid', 'won-nightmare', 'lost-nightmare'}

read = lambda path: json.loads(path.read_text())
keys_of = lambda path: {row['key'] for row in read(CONTENT / path)}


def table(name, fields):
    """The rows of jobs.txt and homes.txt: "# a remark", "= a heading", "one | two | three"."""
    lines = [line.strip() for line in (SOURCE / name).read_text().splitlines()]
    rows = [[cell.strip() for cell in line.split('|')] for line in lines if line and line[0] not in '#=']
    return rows if all(len(row) == fields for row in rows) else stop(f'{name} has a row of other than {fields} fields')


def homes():
    zones = dict(re.findall(r"(\w)='([^']+)'", re.search(r'^ZONE = dict\((.*)\)$', (SOURCE / 'lists.py').read_text(), re.MULTILINE).group(1)))
    if {key(zone) for zone in zones.values()} != keys_of('factions/factions.json'):
        stop('the zones of the homes are not the nine factions')
    all_homes = table('homes.txt', 3)
    write_rows('retirement/homes.json', [
        {'key': key(name), 'zones': [key(zone) for letter, zone in zones.items() if where == '*' or letter in where], 'about': looks} for name, looks, where in all_homes], expect=43)
    write_words('retirement/homes.json', {key(name): {'name': name} for name, _, _ in all_homes})
    return {key(name) for name, _, _ in all_homes}


def jobs(homes):
    def titles(file):
        rows = [line.split(' | ') for line in (SOURCE / file).read_text().splitlines()]
        if any(len(row) != 1 + TITLES or not all('{name}' in title for title in row[1:]) for row in rows):
            stop(f'{file}: {TITLES} titles a job, each with the name')
        return {key(job): of_job for job, *of_job in rows}
    skills = keys_of('units/skills.json')
    on_retiring, on_return, rows, words = titles('titles.txt'), titles('titles-back.txt'), [], {}
    for name, where, suits, _ in table('jobs.txt', 4):
        job = {'key': key(name), 'homes': [key(home) for home in where.split(', ')], 'skills': [key(skill) for skill in suits.split(', ') if skill != 'any']}
        if not set(job['homes']) <= homes or not set(job['skills']) <= skills:
            stop(f'{name} leads to {where}, for {suits}')
        rows.append(job)
        words[job['key']] = {'name': name} | {f'{turn}-{number}': title for turn, all_titles in (('retires', on_retiring), ('returns', on_return)) for number, title in enumerate(all_titles.pop(job['key']), 1)}
    if on_retiring or on_return:
        stop(f'titles of no job: {[*on_retiring, *on_return]}')
    write_rows('retirement/jobs.json', rows, expect=262)
    write_words('retirement/jobs.json', words)
    return {row['key'] for row in rows}


def letters(jobs, homes):
    archetypes = {row['key']: row['genders'] for row in read(CONTENT / 'units/archetypes.json')}
    skills, voices, kinds, count = keys_of('units/skills.json'), [], {}, 0
    for path in sorted((SOURCE / 'texts').glob('*.json')):
        archetype, of_lives, words = key(path.stem), {}, {}
        texts, ends = read(path), {(gender, number): (hello, goodbye) for gender, number, hello, goodbye in read(SOURCE / 'ends' / path.name)}
        for letter in dict.fromkeys(gender for gender, *_ in texts):
            gender, lives, memories = GENDER[letter], collections.defaultdict(dict), collections.defaultdict(list)
            greetings = [text for of, _, kind, text in texts if of == letter and kind == 'greeting'] + [hello for (of, number), (hello, goodbye) in ends.items() if of == letter and not goodbye]
            for of, number, kind, text in texts:
                if of != letter or kind == 'greeting':
                    continue
                if '|' not in kind:
                    memories[kind].append(text)
                    continue
                skill, level, which, where, pose = kind.split('|')
                job, home = map(key, where.split(' @ '))
                hello, goodbye = ends[letter, number]
                if job not in jobs or home not in homes or not hello or not goodbye:
                    stop(f'{archetype}, {gender}: {kind}')
                lives[key(skill), level][int(which)] = ({'job': job, 'home': home, 'pose': pose}, [hello, text, goodbye])
            if {skill for skill, _ in lives} != skills or len(lives) != 2 * len(skills) or any(sorted(three) != list(range(1, LIVES + 1)) for three in lives.values()):
                stop(f'{archetype}, {gender}: not {LIVES} lives for each skill, low and high')
            for (skill, level), three in lives.items():
                of_lives[f'{gender}/{skill}/{level}'] = [three[which][1] for which in sorted(three)]
            for kind, versions in memories.items():
                words[f'{gender}/memory/{kind}'] = versions
                says = {'versions': len(versions), 'with': sorted({hole for text in versions for hole in re.findall(r'\{(\w+)\}', text)})}
                if kinds.setdefault(kind, says)['versions'] != says['versions']:
                    stop(f'{archetype}, {gender}: {len(versions)} texts for {kind}')
                kinds[kind]['with'] = sorted({*kinds[kind]['with'], *says['with']})
            words[f'{gender}/greetings'] = greetings
            of_skill = lambda level: {skill: [three[which][0] for which in sorted(three)] for (skill, of_level), three in sorted(lives.items()) if of_level == level}
            voices.append({'key': f'{archetype}/{gender}', 'archetype': archetype, 'gender': gender, 'greetings': len(greetings), 'low': of_skill('low'), 'high': of_skill('high')})
            count += len(greetings) + 3 * len(lives) * LIVES + sum(map(len, memories.values()))
        if {voice['gender'] for voice in voices if voice['archetype'] == archetype} != set(archetypes[archetype]):
            stop(f'{archetype} is not written for {archetypes[archetype]}')
        write_big(f'en/retirement/lives/{archetype}.json', of_lives)
        write_big(f'en/retirement/letters/{archetype}.json', words)
    if strange := (TOLD_LIKE_EPIC | LAST_RESORT) - set(kinds):
        stop(f'no letter tells of {strange}')
    write_rows('retirement/voices.jsonl', voices, expect=150 * 2 + 15)
    write_rows('retirement/memories.json', [
        {'key': kind, **says, 'isToldLikeEpic': kind in TOLD_LIKE_EPIC, 'isLastResort': kind in LAST_RESORT} for kind, says in kinds.items()], expect=44)
    print(f'letters: {count} texts')


if __name__ == '__main__':
    of_homes = homes()
    letters(jobs(of_homes), of_homes)
