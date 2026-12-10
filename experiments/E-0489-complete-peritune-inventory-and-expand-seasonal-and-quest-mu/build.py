"""Build E-0489 from the frozen publisher inventory and explicit selection.

master waits for inventory.py's receipts and processes one recording at a time.
catalog installs the finished catalog and removes only the rejected master.
"""
import argparse
from collections import Counter
import fcntl
import importlib.util
import json
from pathlib import Path
import re
import shutil
import time
import zipfile

from inventory import BASELINE, CACHE, HERE, RAW, ROOT, old_library, preferred, slug, tracks

spec = importlib.util.spec_from_file_location("prepare", ROOT / "v6/tools/music/prepare.py")
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)
SELECTION = json.loads((HERE / "selection.json").read_text())
PUBLISHER = json.loads((RAW / "catalog.json").read_text())
WORKS = {t["fileName"]: t for t in PUBLISHER["tracks"]}
STAGING = RAW / "audio"
RELEASE = RAW / "release/music"


def selections():
    result = {}
    for season, names in SELECTION["hold"].items():
        for name in names:
            result[name] = {"season": season}
    for terrain, pairs in SELECTION["quest"].items():
        for exploration, battle in pairs:
            for name, role in ((exploration, "exploration"), (battle, "battle")):
                assert name not in result, name
                result[name] = {"terrain": terrain, "role": role}
    for role in ("exploration", "battle"):
        for terrain, names in SELECTION["additional_" + role].items():
            for name in names:
                assert name not in result, name
                result[name] = {"terrain": terrain, "role": role}
    return result


def recording(name):
    work = WORKS[name]
    assert work["publishedAt"] < "2026-03-01", name
    receipt_path = RAW / "fetch" / (slug(work["title"]["en"]) + ".json")
    if not receipt_path.is_file():
        return None
    receipt = json.loads(receipt_path.read_text())
    if receipt.get("error"):
        return None
    override = SELECTION["versions"].get(name)
    version = next(v for v in work["versions"] if v["id"] == override) if override else preferred(work)
    source = next((v for v in receipt["versions"] if v["fileName"] == version["fileName"]), None)
    if source is None:
        return None
    title = work["title"]["en"].replace("_", " ")
    if version != next((v for v in work["versions"] if v["id"] == "original"), work["versions"][0]):
        label = version["labels"]["en"]
        title += " (" + ("Instrumental" if "instrumental" in label.casefold() else label) + ")"
    result = {"id": source["id"], "title": title, "artist": "PeriTune", "license": "CC BY 4.0",
              "source": work["sourceUrl"], "download": source["download"],
              "source_sha256": source["source_sha256"]}
    result.update(SELECTION.get("recording_edits", {}).get(name, {}))
    if source["ext"] == "zip":
        with zipfile.ZipFile(CACHE / (source["id"] + ".zip")) as archive:
            members = [m for m in archive.namelist() if m.lower().endswith(".mp3")]
            exact = [m for m in members if slug(Path(m).stem).endswith(slug(version["fileName"]))]
            assert len(exact) == 1, (name, members, version["fileName"])
            result["archive_member"] = exact[0]
    return result


def master():
    # Live Vite imports enumerate this directory. Stage elsewhere and publish once.
    prepare.AUDIO = STAGING
    STAGING.mkdir(exist_ok=True)
    todo = selections()
    receipts = RAW / "masters"
    receipts.mkdir(exist_ok=True)
    while todo:
        completed = []
        for name, use in todo.items():
            track = recording(name)
            if track is None:
                continue
            receipt = receipts / (track["id"] + ".json")
            if receipt.exists():
                saved = json.loads(receipt.read_text())
                assert {k: v for k, v in saved["track"].items() if k != "entry_seconds"} == track
                assert saved["master_sha256"] == prepare.digest(prepare.AUDIO / (track["id"] + ".ogg"))
                completed.append(name)
                continue
            with Path("/tmp/airaider-heavy.lock").open("w") as lock:
                fcntl.flock(lock, fcntl.LOCK_EX)
                battle = use.get("role") == "battle"
                measured = prepare.master(track, CACHE, battle=battle)
                output = prepare.AUDIO / (track["id"] + ".ogg")
                if battle:
                    # Try the first attack, then early sustained passages; keep the full file.
                    for entry in (0, 2, 4, 8, 12, 16, 20, 24, 32, 40):
                        try:
                            prepare.check_battle_entry(output, entry)
                            if entry:
                                track["entry_seconds"] = entry
                            break
                        except ValueError:
                            continue
                    else:
                        raise ValueError("No sustained battle entrance: " + name)
                receipt.write_text(json.dumps({"track": track, "use": use, "duration": measured[2],
                    "lufs": measured[0], "peak_dbtp": measured[1],
                    "master_sha256": prepare.digest(output)}, indent=2) + "\n")
            completed.append(name)
        for name in completed:
            del todo[name]
        print("Remaining masters:", len(todo), flush=True)
        if todo and not completed:
            time.sleep(5)


def final_recording(name):
    track = recording(name)
    assert track is not None, name
    saved = json.loads((RAW / "masters" / (track["id"] + ".json")).read_text())
    return saved["track"]


def affinity(pair, site):
    text = (pair["exploration"]["title"] + " " + pair["battle"]["title"]).casefold()
    resident = site["enemy"].casefold()
    hints = {
        r"woods|forest|prairie|valley|world|wish|water": r"beast|tribes|green|elf|fae",
        r"glass|puppet|doll|cute|carnival|clown|conjur|broken|byte|8bit": r"fae|witch|construct|devil",
        r"dark|night|dim|moon|solemn|crimson|undertak|creep|forgotten": r"undead|vampire|devil|cult|witch",
        r"pray|holy|sacred|rite|time": r"cult|angel|construct|inquis|kingdom",
        r"desert|arab|ethnic|blast|folk|sea|tides|ocean": r"mermen|pirate|tribes|jarldom|bandit",
        r"wacky|witness|investigation|shadow|nook|mystery": r"bandit|kingdom|empire|vampire|cult",
    }
    return sum(bool(re.search(title, text) and re.search(enemy, resident)) for title, enemy in hints.items())


def install():
    library = old_library()
    old = json.loads(json.dumps(library))
    removed = next(t for t in library["hold"] if t["id"] == "hold-buckley-mr-lonogan")
    library["hold"].remove(removed)
    for name, use in selections().items():
        if "season" in use:
            library["hold"].append({**final_recording(name), "seasons": [use["season"]]})
    added = []
    for terrain, pairs in SELECTION["quest"].items():
        for exploration, battle in pairs:
            added.append({"id": "peritune-score-" + slug(exploration), "terrain": terrain,
                          "exploration": final_recording(exploration), "battle": final_recording(battle)})
    for role, companion in (("exploration", "battle"), ("battle", "exploration")):
        for terrain, names in SELECTION["additional_" + role].items():
            donors = [p for p in added if p["terrain"] == terrain]
            assert donors
            for i, name in enumerate(names):
                donor = donors[i % len(donors)]
                added.append({"id": "peritune-score-" + slug(name), "terrain": terrain,
                              role: final_recording(name), companion: donor[companion]})
    library["quest"].extend(added)
    roster = json.loads((ROOT / "docs/design/location-coverage.json").read_text())["locations"]
    # Change the minimum number of existing sites, keeping every old score playable.
    changes = []
    for terrain in SELECTION["quest"]:
        sites = [s for s in roster if s["id"].split("/")[0] == terrain and s["status"] == "existing"]
        counts = Counter(library["routes"][s["id"]] for s in sites)
        for pair in (p for p in added if p["terrain"] == terrain):
            donors = [s for s in sites if counts[library["routes"][s["id"]]] > 1]
            assert donors, (terrain, pair["id"])
            site = max(donors, key=lambda s: (affinity(pair, s), counts[library["routes"][s["id"]]], s["id"]))
            previous = library["routes"][site["id"]]
            counts[previous] -= 1
            library["routes"][site["id"]] = pair["id"]
            counts[pair["id"]] = 1
            changes.append({"site": site["id"], "before": previous, "after": pair["id"]})
    prepare.validate_catalog(library)
    current_sites = {s["id"] for s in roster if s["status"] == "existing"}
    assert {library["routes"][s] for s in current_sites} == {p["id"] for p in library["quest"]}
    assert all(library["routes"][k] == v for k, v in old["routes"].items() if "/" not in k)
    assert all(p in library["quest"] for p in old["quest"])
    # Verify the complete candidate before touching the designer's live library.
    (RELEASE / "audio").mkdir(parents=True, exist_ok=True)
    for path in prepare.MUSIC.iterdir():
        if path.is_file() and path.suffix in (".gd", ".tscn", ".uid"):
            shutil.copyfile(path, RELEASE / path.name)
    for track in prepare.all_tracks(library):
        name = track["id"] + ".ogg"
        source = STAGING / name if track["id"].startswith("peritune-complete-") else prepare.AUDIO / name
        assert source.is_file(), source
        target = RELEASE / "audio" / name
        if not target.exists():
            # Keep inode attributes on already watched live files untouched.
            shutil.copyfile(source, target)
    (RELEASE / "library.json").write_text(json.dumps(library, ensure_ascii=False, indent=2) + "\n")
    (RELEASE / "CREDITS.txt").write_text(prepare.release_credits(library))
    (RAW / "route-changes.json").write_text(json.dumps(changes, indent=2) + "\n")
    print("Seasonal pools:", dict(Counter(t["seasons"][0] for t in library["hold"])))
    print("Scores:", len(library["quest"]), "distinct recordings:", len(list(prepare.all_tracks(library))))
    print("Changed existing site assignments:", len(changes))


def publish():
    library = prepare.validate_catalog(json.loads((RELEASE / "library.json").read_text()))
    live = prepare.AUDIO
    # Same filesystem: stage complete files, then rename them in a tight batch.
    sources = []
    for name in selections():
        track = final_recording(name)
        source = RELEASE / "audio" / (track["id"] + ".ogg")
        assert source.is_file(), source
        sources.append(source)
    pending_catalog = RAW / "library-publish.json"
    pending_credits = RAW / "credits-publish.txt"
    shutil.copyfile(RELEASE / "library.json", pending_catalog)
    shutil.copyfile(RELEASE / "CREDITS.txt", pending_credits)
    started = time.perf_counter()
    for source in sources:
        target = live / source.name
        if not target.exists():
            target.hardlink_to(source.resolve())
    (live / "hold-buckley-mr-lonogan.ogg").unlink(missing_ok=True)
    pending_credits.replace(prepare.MUSIC / "CREDITS.txt")
    pending_catalog.replace(prepare.CATALOG)
    (RAW / "published.json").write_text(json.dumps({
        "recordings": len(list(prepare.all_tracks(library))),
        "batch_seconds": time.perf_counter() - started}, indent=2) + "\n")
    print("Published", len(list(prepare.all_tracks(library))), "recordings in one batch.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("master", "catalog", "publish"))
    args = parser.parse_args()
    {"master": master, "catalog": install, "publish": publish}[args.action]()
