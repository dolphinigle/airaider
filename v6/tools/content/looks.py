#!/usr/bin/env python3
"""The looks of the people (converter 7):

    content/units/looks.jsonl                    a row a look
    content/units/look-grades.jsonl              how well each look of a group suits each archetype or disposition, 0 to 4
    content/units/heights.json                   lowest and highest, and from where somebody is Tall or Short
    content/text/en/units/looks.json             each look's own line, the first of a life story
    content/big/about/units/looks/<people-gender>.json    what the AI must know to write or draw the person again; never translated

Run again when the 325 of E-0763 have their sheets. A group's key says the skill or the style (names/looks.json), for the old groups
"thrall-melee" and the like are dealt out to the styles in likes.jsonl.
"""
import collections
import json
from pathlib import Path

from big_words import write_big
from rows import DESIGN, experiment, key, stop, without_empty, write_rows, write_words

HERE = Path(__file__).parent
NAMES = json.loads((HERE / "names/looks.json").read_text())
RAW = Path("/mnt/work/airaider/airaider-data/experiments")
LIKES = DESIGN / "look-likes"
POSES = ["idle", "sad", "leisure", "rest", "surprised", "angry", "talk", "celebrate", "a", "b", "windup", "attack", "carry"]
HUMANS = {"easterner", "northerner", "southerner", "westerner"}
STYLES = {group: f"{skill}/{group}" for skill, groups in NAMES["styles"].items() for group in groups} | NAMES["long groups"]

read = lambda path: json.loads(Path(path).read_text())
lines = lambda path: [json.loads(line) for line in path.read_text().splitlines()]


def people_and_gender(folder):
    people, gender = folder.rsplit("-", 1)
    return NAMES["peoples"][people], gender


def group(folder, name):
    """What the looks of a group are for: merc or thrall, and a skill or a style."""
    thrall = name.startswith("thrall-")
    does = name.removeprefix("thrall-")
    who = {"for": "thrall" if thrall else "merc"}
    if does == "melee-natural-or-beast":
        natural = people_and_gender(folder)[0] in NAMES["natural weapons"]
        return who | {"style": "melee/natural-weapons" if natural else "melee/beast-form"}
    return who | ({"style": STYLES[does]} if does in STYLES else {"skill": does})


def tables():
    """Every look's row of the cast tables, by <people-gender>/<id>."""
    found = {}
    for table in ("E-0564", "E-0707"):
        for path in sorted((experiment(table) / "tables").glob("*/rows/*.json")):
            for row in read(path):
                look = f"{path.parent.parent.name}/{row['id']}"
                if look in found:
                    stop(f"{look} stands in two tables")
                found[look] = row
    return found


def suits():
    """look -> its group and the archetypes or dispositions that get it."""
    found = {}
    for row in lines(LIKES / "likes.jsonl"):
        folder, name = row["group"].split("/")
        everybody = [who for liked in row["likes"].values() for who in liked]
        if len(set(everybody)) != len(everybody):
            stop(f"{row['group']}: somebody gets two looks")
        for look, liked in row["likes"].items():
            if f"{folder}/{look}" in found:
                stop(f"{folder}/{look} is in two groups")
            found[f"{folder}/{look}"] = (name, sorted(map(key, liked)))
    return found


def border(heights):
    """Lowest and highest; the bottom fifth of the looks is Short, the top fifth Tall."""
    heights = sorted(heights)
    fifth = len(heights) // 5
    return {"lowest": heights[0], "shortUpTo": heights[fifth - 1], "tallFrom": heights[-fifth], "highest": heights[-1]}


def main():
    people = tables()
    likes = suits()
    poses = read(next(RAW.glob("E-0737-*")) / "raw/people.json")
    backgrounds = read(experiment("E-0710") / "backgrounds/map.json")
    sounds = read(experiment("E-0758") / "sounds/people.json")
    gone = set(read(experiment("E-0763") / "broken-out.json"))
    if set(people) != set(likes):
        stop(f"in the tables or in likes.jsonl only: {sorted(set(people) ^ set(likes))[:5]}")
    for name, source in (("backgrounds", backgrounds), ("sounds", sounds)):
        if left := set(people) - set(source):
            stop(f"without {name}: {sorted(left)[:5]}")
    if left := set(poses) - set(people) - gone:
        stop(f"poses of nobody: {sorted(left)[:5]}")

    rows, about, own_lines, heights = [], collections.defaultdict(dict), {}, collections.defaultdict(list)
    for look, row in people.items():
        folder, name = look.split("/")
        who, gender = people_and_gender(folder)
        if (who in HUMANS) != bool(row.get("heritage")):
            stop(f"{look}: heritage {row.get('heritage')}")
        place, liked = likes[look]
        heard = sounds[look]
        heights[folder].append(row["heightCm"])
        rows.append({
            "key": look, "people": who, "gender": gender, **group(folder, place), "background": key(backgrounds[look]),
            "body": NAMES["bodies"][row["body"]], "height": row["heightCm"], "heritage": row.get("heritage"),
            "archetypes" if row["kind"] == "merc" else "dispositions": liked,
            "colours": [colour.lower() for _, colour in row["palette"]], "sounds": sounds_of(heard)})
        if rows[-1]["for"] != row["kind"]:
            stop(f"{look} is a {row['kind']} in a group for {rows[-1]['for']}s")
        own_lines[look] = {"line": row["twist"]}
        told = {"name": row["name"], "kit": row["kit"], "face": row["face"], "body": row["bodyText"], "clothes": row["clothes"]}
        if row["mark"]:
            told["mark"] = row["mark"]
        if look in poses:
            told["poses"] = {pose: poses[look]["art"][pose] for pose in POSES}
        about[folder][name] = told

    write_rows("units/looks.jsonl", rows, expect=len(people))
    write_rows("units/look-grades.jsonl", graded := grades(people), expect=len(graded))
    write_rows("units/heights.json", [{"key": folder, "people": people_and_gender(folder)[0], "gender": people_and_gender(folder)[1], **border(them)}
                                      for folder, them in heights.items()], expect=18)
    write_words("units/looks.json", own_lines)
    for folder, them in about.items():
        write_big(f"about/units/looks/{folder}.json", them)
    print(f"without pose lines, for want of a sheet: {len(set(people) - set(poses))}")


def sounds_of(heard):
    """The keys of units/figure-sounds.json; what is silent or as loud as usual is left out."""
    a = lambda part, name: f"{part}/{key(name)}" if name else None
    loud = lambda how: how if how in ("soft", "loud") else None
    attack = heard["attack"]
    return without_empty({
        "attack": without_empty({"start": a("start", attack["start"]), "blow": a("blow", attack["blow"]), "touches": a("touches", attack["touches"]),
                                 "along": [a("along", what) for what in attack["along"]], "loud": loud(attack["loud"])}),
        "work": a("work", heard["work"]), "workLoud": loud(heard["work loud"]), "workBeside": a("beside", heard["work beside"]),
        "leisure": a("beside", heard["leisure"])})


def grades(people):
    rows = []
    for row in lines(LIKES / "grades.jsonl"):
        folder, name = row["group"].split("/")
        given = {who: marks for who, marks in row["grades"].items() if who not in {gone.capitalize() for gone in NAMES["no longer there"]}}
        looks = [f"{folder}/{look}" for look in row["looks"]]
        if set(looks) - set(people) or any(len(marks) != len(looks) or set(marks) - set("01234") for marks in given.values()):
            stop(f"grades of {row['group']} don't fit its looks")
        rows.append({"key": row["group"], "looks": looks,
                     "dispositions" if name.startswith("thrall-") else "archetypes": {key(who): given[who] for who in sorted(given)}})
    return rows


if __name__ == "__main__":
    main()
