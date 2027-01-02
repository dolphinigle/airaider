#!/usr/bin/env python3
"""What the people say (converter 9): E-0684's lines with E-0754's expressions, and the captives' words at the reveal (E-0756).

    content/units/moments.json                       every moment somebody can speak at; names/moments.json holds the keys, decided by hand
    content/units/noises.json                        the kinds of clip a voice has (docs/design/voices.md 4), and which of them a line can express
    content/big/en/units/lines/<voice>.json         "week/healed": {"man": [["Good as new!", "pleased"], ...], "woman": [...]}
                                                     and by skill or style "skill/greeting/cooking"; a moment with its own clip has bare lines
    content/big/en/units/captive-words/<disposition>.json    "cooking": {"man": ["...", "worried"], "woman": [...]}

A voice is an archetype, or a disposition as "thrall-<key>". {B} is the other person of the moment. Run voices.py first.
"""
import json
from pathlib import Path

from big_words import write_big
from rows import CONTENT, HERE, experiment, key, stop, write_rows

# The moments the Character screen shows, and how many lines of each the AI writes for somebody (Asks.md part 9).
FROM_AI = {"skill/greeting": 1, "orders/hired": 1, "orders/put-to-bed": 1, "skill/own-page": 2, "skill/everyday-remark": 2, "skill/put-to-work": 2, "skill/sent-on-a-quest": 2, "skill/given-a-relic": 2}
ALL = json.loads((HERE / "names/moments.json").read_text())
MOMENTS = {row["moment"]: row for row in ALL if "gone" not in row}
BY_SKILL = {row["key"] for row in MOMENTS.values() if "by" in row}
COMMON = set()  # those of them that have lines which fit whatever somebody can do, too
GONE = {row["moment"] for row in ALL if "gone" in row}  # written, and no longer said

# Their titles are their keys: a check by skill and how it stands, "check/cooking/likely"; what the quest has, "leave/mod/fast"; the building of a new job. And the clip they have.
OWN_KEYS = {"check/": None, "leave/": None, "building/": "given-a-job"}

read = lambda path: json.loads(Path(path).read_text())
said = lambda line: line.replace("{n}", "{B}")


def ability(name):
    """'Cooking' -> cooking, 'Melee: Dual wield' -> melee/dual-wield"""
    return "/".join(key(part) for part in name.split(": "))


def row_of(voice, moment):
    """A written title and its row of the moments."""
    bare = moment.split(" | ")[0]
    if bare in BY_SKILL:
        COMMON.add(bare)
        return next(row for row in MOMENTS.values() if row["key"] == bare)
    for kind, clip in OWN_KEYS.items():
        if moment.startswith(kind):
            return MOMENTS.setdefault(moment, {"moment": moment, "key": moment} | ({"clip": clip} if clip else {}))
    return MOMENTS.get(moment) or stop(f"{voice}: names/moments.json has no {moment}")


def main():
    lines, faces = experiment("E-0684") / "final", experiment("E-0754") / "final"
    speakers, expressions, abilities, count, faced = {}, set(), set(), 0, 0

    def together(voice, moment, place, ones, expressed):
        """One moment's lines, each with its expression."""
        nonlocal count, faced
        row = row_of(voice, moment)
        speakers.setdefault(row["key"], set()).add("thrall" if voice.startswith("thrall-") else "merc")
        count += len(ones)
        if row.get("clip"):
            if expressed:
                stop(f"{voice}, {place}: an expression, and a clip of its own")
            return [[said(line)] for line in ones]
        if expressed is None or len(expressed) != len(ones):
            stop(f"{voice}, {place}: {len(ones)} lines, and expressions {expressed}")
        faced += len(ones)
        expressions.update(map(key, expressed))
        return [[said(line), key(face)] for line, face in zip(ones, expressed)]

    voices = sorted(path.stem for path in lines.glob("*.json"))
    if voices != sorted(path.stem for path in faces.glob("*.json")):
        stop("E-0684 and E-0754 have not the same voices")
    for voice in voices:
        spoken, shown, words = read(lines / f"{voice}.json"), read(faces / f"{voice}.json"), {}
        if key(spoken["voice"].replace("thrall: ", "thrall-")) != voice:
            stop(f"{voice}.json is of {spoken['voice']}")
        for moment, genders in spoken["lines"].items():
            if moment in GONE:
                continue
            source = f"lines/{moment}"
            words[row_of(voice, moment)["key"]] = {gender: together(voice, moment, source, ones, shown.get(source, {}).get(gender)) for gender, ones in genders.items()}
        for name, genders in spoken["own"].items():
            abilities.add(ability(name))
            for gender, moments in genders.items():
                for moment, ones in moments.items():
                    source, place = f"own/{name}/{moment}", f"{MOMENTS[moment]['key']}/{ability(name)}"
                    words.setdefault(place, {})[gender] = together(voice, moment, source, ones, shown.get(source, {}).get(gender))
        write_big(f"en/units/lines/{voice}.json", words)
    print(f"lines: {len(voices)} voices, {count} lines, {faced} with an expression")

    if unsaid := [row["key"] for row in MOMENTS.values() if row["key"] not in speakers]:
        stop(f"nobody has a line for {unsaid}")
    write_rows("units/moments.json", [
        {"key": row["key"], "who": sorted(speakers[row["key"]]), "by": row.get("by"), "hasCommonLines": row["key"] in COMMON or None, "clip": row.get("clip"), "fromAi": FROM_AI.get(row["key"]),
         "about": row["moment"].removeprefix(row["key"].split("/")[0] + "/")}
        for row in MOMENTS.values()], expect=len(MOMENTS))
    captives(expressions, abilities)
    kinds = {kind for voice in read(CONTENT / "units/voices.json") for kind in voice["clips"]}
    if strange := (expressions | {row["clip"] for row in MOMENTS.values() if "clip" in row}) - kinds:
        stop(f"no voice has the clips {strange}")
    write_rows("units/noises.json", [{"key": kind, "expresses": kind in expressions} for kind in kinds], expect=25)


def captives(expressions, abilities):
    words, faces, count = read(experiment("E-0756") / "lines.json"), read(experiment("E-0756") / "voices.json"), 0
    for disposition, skills in words.items():
        told = {}
        for name, genders in skills.items():
            if ability(name) not in abilities:
                stop(f"captives: no skill or style {name}")
            told[ability(name)] = {gender: [line, key(faces[disposition][name][gender])] for gender, line in genders.items()}
            count += len(genders)
        expressions.update(face for genders in told.values() for _, face in genders.values())
        write_big(f"en/units/captive-words/{key(disposition)}.json", told)
    print(f"captives' words: {len(words)} dispositions, {count} lines")


if __name__ == "__main__":
    main()
