#!/usr/bin/env python3
"""The life stories and the names of two archetypes together (converter 9):

    content/big/en/units/stories/<background>.json     "bard/merc/woman": [[job, story, last sentence], [the second one]]      (E-0761)
    content/big/en/units/pair-names/<first>.json       "gentle-giant": {"man": "Sweet gentle giant", "woman": ...}     (E-0743)

The first of a pair is the archetype that came first. A story's job is what the background is shown as.
"""
import collections
import json
from pathlib import Path

from big_words import write_big
from rows import DESIGN, experiment, key, stop

WHO = {"mw": "merc/woman", "mm": "merc/man", "cw": "captive/woman", "cm": "captive/man"}
GENDERS = {"any": {"man", "woman"}, "man": {"man"}, "woman": {"woman"}}

read = lambda path: json.loads(Path(path).read_text())
ARCHETYPES = {one["name"]: GENDERS[one["gender"]] for one in read(DESIGN / "archetypes-data.json")["archetypes"]}


def stories():
    count = 0
    for path in sorted((experiment("E-0761") / "final").glob("*.json")):
        told = read(path)
        if set(told) != set(ARCHETYPES):
            stop(f"{path.name}: other archetypes than the list, {sorted(set(told) ^ set(ARCHETYPES))[:5]}")
        words = {}
        for archetype, people in told.items():
            if {WHO[who].split("/")[1] for who in people} != ARCHETYPES[archetype] or len(people) != 2 * len(ARCHETYPES[archetype]):
                stop(f"{path.name}: {archetype} is told of {list(people)}")
            for who, two in people.items():
                if len(two) != 2 or any(len(story) != 3 or not all(story) for story in two):
                    stop(f"{path.name}: {archetype}, {who} has not two whole stories")
                words[f"{key(archetype)}/{WHO[who]}"] = two
                count += len(two)
        write_big(f"en/units/stories/{key(path.stem)}.json", words)
    print(f"stories: {count}")


def pair_names():
    words = collections.defaultdict(dict)
    for pair, name in read(experiment("E-0743") / "names.json").items():
        first, second = pair.split("+")
        both = ARCHETYPES[first] & ARCHETYPES[second]
        if not both or first == second:
            stop(f"nobody can be {pair}")
        if isinstance(name, dict) and set(name) != both:
            stop(f"{pair} is named for {list(name)}")
        words[key(first)][key(second)] = name if isinstance(name, dict) else {gender: name for gender in sorted(both)}
    wanted = {(key(a), key(b)) for a in ARCHETYPES for b in ARCHETYPES if a != b and ARCHETYPES[a] & ARCHETYPES[b]}
    if missing := wanted - {(a, b) for a, others in words.items() for b in others}:
        stop(f"{len(missing)} pairs without a name, {sorted(missing)[:5]}")
    for first, others in words.items():
        write_big(f"en/units/pair-names/{first}.json", others)
    print(f"names of two archetypes: {sum(map(len, words.values()))}")


if __name__ == "__main__":
    stories()
    pair_names()
