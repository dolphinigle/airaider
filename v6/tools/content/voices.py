#!/usr/bin/env python3
"""The voices of the people and the sounds of their figures (converter 8):

    content/units/voices.json              a row for each archetype or disposition and gender: how many clips of each kind are recorded
    content/units/figure-sounds.json       every sound a figure can have, by part, with the names an AI gives it (docs/design/sound.md);
                                           "silence" is one of them, with the names that mean it
    content/units/stand-in-sounds.json     the attack of whoever has no answer of the AI, by fighting skill
    content/units/attack/seen.json         the words the AI may choose from for how an attack goes and what flies (docs/design/particles.md)
    content/text/en/units/figure-sounds.json, figure-sound-groups.json     what the picker shows

Run again as new voices are recorded (docs/design/voices.md). The voices of people at curios ("curio-gruff-her") are Quests', those of envoys Factions'.
"""
import collections
import json
from pathlib import Path

from rows import CONTENT, HERE, experiment, key, stop, without_empty, write_rows, write_words

VOICES = Path("/mnt/work/airaider/assets/v6/voices")
# Of a cut or a stab one doesn't hear what the weapon is made of (docs/design/sound.md, Part B).
HEARS_MATERIAL = {"smash", "slap", "thump", "lash", "wrap", "burst", "swarm"}
PARTS = json.loads((HERE / "names/figure-sounds.json").read_text())
SILENCE = "silence"
KINDS = 25
CLIPS = 50

read = lambda path: json.loads(Path(path).read_text())


def voices():
    rows = []
    for name, voice in read(VOICES / "index.json").items():
        if name.startswith(("curio-", "envoy-")):
            continue
        clips = collections.Counter(clip.rsplit("-", 1)[0] for clip in voice["clips"])
        if len(clips) != KINDS or clips.total() != CLIPS:
            stop(f"{name} has {clips.total()} clips of {len(clips)} kinds")
        if any(f"{kind}-{number}" not in voice["clips"] for kind, count in clips.items() for number in range(1, count + 1)):
            stop(f"{name}: the numbers of a kind have a gap")
        if missing := [clip for clip in voice["clips"] if not (VOICES / name / f"{clip}.ogg").exists()]:
            stop(f"{name} has no file for {missing}")
        who = voice["archetype"]
        of = {"disposition": key(who.removeprefix("thrall: "))} if who.startswith("thrall: ") else {"archetype": key(who)}
        folder = name.rsplit("-", 1)[0]
        if folder != ("thrall-" + of["disposition"] if "disposition" in of else of["archetype"]):
            stop(f"{name} is the voice of {who}")
        rows.append({"key": f"{folder}/{voice['gender']}", **of, "gender": voice["gender"], "clips": dict(sorted(clips.items()))})
    write_rows("units/voices.json", rows, expect=len(rows))


def figure_sounds():
    lists, groups = read(experiment("E-0758") / "pose-sounds.json"), read(experiment("E-0758") / "list.json")
    known = {row["key"] for row in read(CONTENT / "sound/sounds.json")}
    group_of = {
        "work": {sound["name"]: sound["category"] for sound in groups["effects"]},
        "beside": {sound["name"]: sound["category"] for sound in groups["ambience"]},
        **{part: {name: group for group, names in groups[source].items() for name in names}
           for part, source in (("start", "attack starts"), ("blow", "attack lands"), ("touches", "materials"), ("along", "materials"))}}
    comes_back = {sound["name"]: {"all the while": False, "now and then": True}[sound["plays"]] for sound in groups["ambience"]}
    if strange := HEARS_MATERIAL - set(group_of["blow"]):
        stop(f"no blow is called {strange}")
    rows, words, shown = [], {}, {}
    for part, source in PARTS.items():
        also, names = collections.defaultdict(list), lists[source["list"]]
        for said, meant in lists["other names"][source["list"]].items():
            also[meant].append(said)
        if strange := set(also) - set(names) - {""}:
            stop(f"other names of {part} mean {strange}")
        for name in names:
            row = {"key": f"{part}/{key(name)}", "part": part, "called": name, "alsoCalled": sorted(also[name]), "group": key(group_of[part][name]),
                   "sound": f"{source['sounds']}/{key(name)}", "nowAndThen": part == "beside" and comes_back[name], "hearsMaterial": part == "blow" and name in HEARS_MATERIAL}
            if row["sound"] not in known:
                stop(f"there is no sound {row['sound']}")
            rows.append(row)
            words[row["key"]] = {"name": name[0].upper() + name[1:]}
            shown[row["group"]] = {"name": group_of[part][name]}
        if part not in ("start", "blow"):
            rows.append({"key": f"{part}/{SILENCE}", "part": part, "called": SILENCE, "alsoCalled": sorted(also[""])})
            words[f"{part}/{SILENCE}"] = {"name": "Nothing"}
    write_rows("units/figure-sounds.json", rows, expect=sum(len(lists[source["list"]]) for source in PARTS.values()) + 4)
    write_rows("units/figure-sound-groups.json", [{"key": group} for group in shown], expect=len(shown))
    write_words("units/figure-sounds.json", words)
    write_words("units/figure-sound-groups.json", shown)
    write_rows("units/stand-in-sounds.json", [
        {"key": key(skill or "no fighter"), "class": key(skill) if skill else None,
         "attack": without_empty({"start": f"start/{key(start)}", "blow": f"blow/{key(blow)}", "touches": f"touches/{key(touches)}" if touches else None})}
        for skill, (start, blow, touches) in lists["stand-in"].items()], expect=5)



def attack_seen():
    """Point 4470: the odd things are hidden from it; and "creature" too, since there the game throws dice for wolf or bird, which it may name itself."""
    text = (HERE.parents[2] / "docs/design/particles.md").read_text()

    def table(name):
        between = text.split(f"<!-- {name} -->")[1].split(f"<!-- /{name} -->")[0]
        return [[cell.strip().strip("`") for cell in line.strip("|").split("|")] for line in between.splitlines() if line.startswith("| `")]

    flying = [row[0] for row in table("flies") if row[0] not in ("thing", "creature")] + ["hammer", "wolf", "bird"]
    sheds = [row[0] for row in table("kinds") if row[5] == "yes"]
    if len(flying) != 30 or len(sheds) < 20:
        stop(f"particles.md has {len(flying)} things that fly and {len(sheds)} that come off")
    write_rows("units/attack/seen.json", [{"key": "attack-seen", "ways": [row[0] for row in table("ways")], "flying": flying,
                                           "paths": [row[0] for row in table("paths")], "sheds": sheds, "mostAtOnce": 6}], expect=1)


if __name__ == "__main__":
    voices()
    attack_seen()
    figure_sounds()
