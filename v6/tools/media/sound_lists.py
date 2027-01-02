#!/usr/bin/env python3
"""Joins today's lists of sounds and music into the game's two tables, and stops when a file is missing or belongs to nothing:

    content/sound/sounds.json       every sound: the older set (interface, fights, steps, weather) and the 509 of the content
    content/sound/checks.json       what is heard as somebody tries a skill at something, by skill (E-0794)
    content/sound/recordings.json   every piece of music that plays, where it plays, and its credit
    content/sound/fort-rooms.json   what sounds in each room of the fort, by its picture (E-0758)
    content/sound/lands.json        what one hears around the fort: the air, what lives there, what is far off, by land and season (E-0758)

Every ambience is brought to one loudness here (D-1103 point 4375), so that the game alone decides how far it lies under the music.

Run again when the assets repo has new sounds, or library.json new music. Never edit the two tables by hand.
"""
import glob
import json
import re
import statistics
import subprocess
from pathlib import Path

V6 = Path(__file__).resolve().parents[2]
ASSETS = Path("/mnt/work/airaider/assets/v6")
OLDER, CONTENT, MUSIC = ASSETS / "apps/game/sound/audio", ASSETS / "sound", ASSETS / "apps/game/music/audio"
PLACES = glob.glob(str(V6.parent / "experiments/E-0676-*"))[0]
OLD_LANDS = {"mountains-frozen-north": "mountains", "caves-undercity": "caves"}

# What each sound of a great title was cut from.
TITLES = {"hooves": "effect/hooves-on-the-ground", "lance": "effect/wood-breaks", "steel": "effect/swords-clash", "paper": "effect/paper-or-cards-rustling", "thump": "effect/heavy-thump-on-earth",
          "s-cart": "effect/heap-of-wood-falls", "s-failed": "effect/great-bell-or-gong", "s-cheer": "ambience/cheering-crowd", "s-fog": "ambience/ghostly-moan", "s-moon": "ambience/wolves",
          "s-complete": "victory-settlement-randommind-medieval-victory-theme",
          "f-fire": "effect/fire-crackling", "f-bell": "ambience/church-bell", "f-merry": "hold-peritune-folk-dance", "f-cheer": "ambience/cheering-crowd", "f-drum": "effect/drum-beat",
          "f-drums-far": "ambience/war-drums-far-off", "f-nail": "effect/hammer-on-wood", "f-purse": "effect/bag-of-coins-drops", "f-coins": "effect/coins-dropped-one-by-one",
          "f-horn": "effect/horn-blown", "f-horn-2": "effect/horn-blown", "p-leaves": "ambience/leaves-rustling", "p-wings": "ambience/wings",
          # The place banners' (E-0793).
          "p-wind": "ambience/strong-wind", "p-snow": "ambience/snow-sliding", "p-parrot": "ambience/parrot", "p-frogs": "ambience/frogs-and-toads",
          "p-plop": "ambience/fish-splashing", "p-corn": "ambience/reeds-and-grass", "p-eagle": "ambience/bird-of-prey", "p-rumble": "ambience/deep-rumble",
          "p-sand": "ambience/sand-blowing", "p-gaps": "ambience/wind-moaning-through-gaps", "p-stream": "ambience/stream-or-river", "p-fish": "ambience/fish-splashing",
          "p-waves": "ambience/waves-on-a-shore", "p-gulls": "ambience/gulls", "p-ice": "ambience/ice-cracking", "p-bats": "ambience/bats",
          "p-pebbles": "ambience/pebbles-or-dust-trickling", "p-torch": "ambience/torch", "p-bell": "ambience/small-bell", "p-church": "ambience/church-bell",
          "p-flags": "ambience/cloth-or-banners-flapping", "p-shimmer": "ambience/bright-shimmer",
          # The toasts' (E-0791 achievement_row.py, toast_rows.py); each was compared with what it was cut from.
          "achievement-bell": "effect/small-bell", "achievement-horn": "effect/horn-blown", "achievement-firework": "effect/explosion-or-firework",
          "recruit-tune": "hold-peritune-folk-dance", "recruit-stamp": "stamp", "recruit-mugs": "effect/glass-clinks",
          "captive-slam": "effect/lid-or-door-slams", "captive-thump": "effect/heavy-thump-on-earth", "captive-chain": "cover-shake-chain",
          "captive-keys": "effect/keys-or-chain-jingle", "captive-lock": "effect/lock-clicks", "goal-step-bell": "effect/small-bell", "goal-step-pen": "effect/pen-on-paper"}

# Those of a check, made for it (E-0794), and where they are from.
SARDIN, KENNEY = "BigSoundBank (Joseph Sardin), free and royalty free", "CC0 1.0 (Kenney)"
CHECKS = {"sharp-1": SARDIN, "sharp-2": SARDIN, "sharp-run": SARDIN, "whoosh": SARDIN, "chop-003": KENNEY, "chop-004": KENNEY, "clang": KENNEY}
# Whoever strikes with a blade sounds as in the accepted mock.
BLADES = {"melee", "survival"}

# How loud every ambience is, and the weather, which is heard over the rest (docs/design/sound.md), in LUFS.
AMBIENCE, WEATHER = -23, -17
# A very quiet recording is made no louder than this, or its noise would be heard.
LOUDEST = 300

read = lambda path: json.loads(Path(path).read_text())
key = lambda name: re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
percent = lambda pair: [round(x * 100) for x in pair]
unused = lambda folder, used, but=lambda name: False: [
    f for f in sorted(str(p.relative_to(folder)) for p in folder.rglob("*.ogg")) if f not in used and not but(f)]


def write(name, rows):
    rows.sort(key=lambda row: row["key"])
    assert len({row["key"] for row in rows}) == len(rows), f"{name}: a key stands there twice"
    text = "[\n" + ",\n".join("  " + json.dumps(row, ensure_ascii=False) for row in rows) + "\n]\n"
    (V6 / "content/sound" / name).write_text(text)
    print(f"{name}: {len(rows)} rows")


def loudness(file):
    """In LUFS. A short one is measured as if it were heard again and again: the measure needs some seconds."""
    said = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-threads", "1", "-stream_loop", "-1", "-t", "30", "-i", file, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
                          capture_output=True, text=True, check=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", said)[-1])


def level(row):
    """Brings an ambience to its loudness: as loud as it stands in the list by the middle of its recordings."""
    path = lambda key: OLDER / f"{key.removeprefix('sound/game/')}.ogg" if key.startswith("sound/game/") else CONTENT / f"{key.removeprefix('sound/')}.ogg"
    loud = statistics.median(loudness(path(file)) for file in row["files"])
    most = min(LOUDEST, round(100 * 10 ** (((WEATHER if row["key"].startswith("wx-") else AMBIENCE) - loud) / 20)))
    row["volume"] = [round(most * .9), most]


def sounds():
    rows, used = [], set()
    licences = read(V6 / "apps/game/sound/SOURCES.json")
    for name, old in read(V6 / "apps/game/sound/sounds.json").items():
        if name.startswith("amb:"):  # v5's backgrounds of its places; each place of v6 has its own three lists of ambience
            continue
        used.update(old["files"])
        rows.append({"key": key(name), "files": [f"sound/game/{Path(f).stem}" for f in old["files"]], "bus": old["bus"],
                     "volume": percent(old["volume"]), "pitch": percent(old["pitch"]), "loop": old.get("loop", False),
                     "tune": old.get("tune", False), "licences": licences[name]["licence"]})
    beds = lambda name: name.startswith("bed-")
    assert not (left := unused(OLDER, used, beds)), f"no sound uses {left}"
    assert all((OLDER / f).exists() for f in used)
    used = set()
    for name, new in read(CONTENT / "sounds.json").items():
        pool, plain = name.split("/", 1)
        used.update(new["files"])
        rows.append({"key": f"{pool}/{key(plain)}", "files": [f"sound/{f.removesuffix('.ogg')}" for f in new["files"]],
                     "bus": "ambience" if pool == "ambience" else "effects", "volume": [90, 100],
                     "pitch": [100, 100] if pool == "ambience" else [95, 105], "loop": new["loop"], "tune": False,
                     **({"plays": new["plays"]} if "plays" in new else {}), "licences": sorted(set(new["made of"].values()))})
    assert not (left := unused(CONTENT, used)), f"no sound uses {left}"
    assert all((CONTENT / f).exists() for f in used)
    # Those of a watched quest's great titles lie beside their pictures, each played as its title's row says. Each is cut from a sound or a piece of music of ours (E-0791 HANDOVER.md, E-0793).
    licences_of = {row["key"]: row["licences"] for row in rows} | {piece["id"]: [f"{piece['license']}, {piece['artist']}"] for pieces in ("victory", "hold") for piece in read(V6 / "apps/game/music/library.json")[pieces]}
    for file in sorted((ASSETS / "quest-ui/titles/sound").glob("*.ogg")):
        rows.append({"key": f"title/{file.stem}", "files": [f"sound/title/{file.stem}"], "bus": "effects", "volume": [100, 100], "pitch": [100, 100], "loop": False, "tune": False, "licences": licences_of[TITLES[file.stem]]})
    for file in sorted((ASSETS / "quest-ui/check").glob("*.ogg")):
        rows.append({"key": f"check/{file.stem}", "files": [f"sound/check/{file.stem}"], "bus": "effects", "volume": [100, 100], "pitch": [97, 103], "loop": False, "tune": False, "licences": [CHECKS[file.stem]]})
    for row in rows:
        if row["bus"] == "ambience":
            level(row)
    write("sounds.json", rows)


def checks():
    known = {row["key"] for row in read(V6 / "content/sound/sounds.json")}
    rows = [{"key": row["skill"], "ready": ["check/sharp-1", "check/sharp-2"] if row["skill"] in BLADES else [row["ready"]],
             "strokes": ["check/chop-003", "check/chop-004", "check/chop-003"] if row["skill"] in BLADES else [row["stroke"]], "shakes": row["shakes"]}
            for row in read(glob.glob(str(V6.parent / "experiments/E-0794-*/skills.json"))[0])]
    assert not (missing := {name for row in rows for name in row["ready"] + row["strokes"]} - known), f"no such sounds: {missing}"
    write("checks.json", rows)


def heard():
    of = lambda names: [f"ambience/{key(name)}" for name in names]
    known = {row["key"] for row in read(V6 / "content/sound/sounds.json")}
    source = Path(glob.glob(str(V6.parent / "experiments/E-0758-*"))[0]) / "sounds"
    rooms = [{"key": name, "heard": of(room["heard"])} for name, room in read(source / "fort-rooms.json").items()]
    lands = [{"key": f"{key(name.split('/')[0])}/{key(name.split('/')[1])}", **{part: of(land.get(part, [])) for part in ("air", "life", "far")}} for name, land in read(source / "lands.json").items()]
    missing = {name for row in rooms for name in row["heard"]} | {name for row in lands for part in ("air", "life", "far") for name in row[part]}
    assert not (missing := missing - known), f"no such sounds: {missing}"
    write("fort-rooms.json", rows=rooms)
    write("lands.json", rows=lands)


def recordings():
    library = read(V6 / "apps/game/music/library.json")
    rows = {}

    def plays(piece, where, what):
        row = rows.get(piece["id"])
        if row is None:
            row = rows[piece["id"]] = {
                "key": piece["id"], "title": piece["title"], "artist": piece["artist"], "start": round(piece.get("entry_seconds", 0) * 1000),
                "licence": piece["license"], "licenceAt": piece.get("license_url", ""), "source": piece["source"], "credit": piece.get("credit_note", "")}
        row.setdefault(where, []).append(what)

    for piece in library["hold"]:
        for season in piece["seasons"]:
            plays(piece, "home", season)
    for piece in library["victory"]:
        plays(piece, "victory", OLD_LANDS.get(piece.get("terrain"), piece.get("terrain", "anywhere")))
    for raiders, piece in library["raid"].items():
        plays(piece, "raid", raiders)
    scores = {score["id"]: score["battle"] for score in library["quest"]}
    plays(scores[library["routes"]["stronghold"]], "raid", "anybody")
    number = {place: next(iter(curios.values()))["sheet"][:4] for place, curios in read(f"{PLACES}/points.json").items()}
    for place, picture in number.items():
        row = read(f"{PLACES}/final/{place}.json")
        land = {v: k for k, v in OLD_LANDS.items()}.get(key(row["land"]), key(row["land"]))
        enemy = "unknown" if row["enemy"] == "Fae" else key(row["enemy"])  # v5 hid who they were
        plays(scores[library["routes"][f"{land}/{enemy}"]], "quests", picture)
    for row in rows.values():
        for where in ("home", "victory", "raid", "quests"):
            if where in row:
                row[where].sort()
        assert (MUSIC / f"{row['key']}.ogg").exists(), row["key"]
    assert sum(len(row.get("quests", [])) for row in rows.values()) == 360
    write("recordings.json", list(rows.values()))
    names = {key: key for key in sorted(rows)}  # which of the files are packed
    (V6 / "tools/media/names/music.json").write_text(json.dumps(names, indent=1) + "\n")
    left = unused(MUSIC, {f"{k}.ogg" for k in rows})
    print(f"{len(left)} recordings play nowhere and stay out")


sounds()
checks()
heard()
recordings()
