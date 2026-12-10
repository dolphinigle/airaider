"""Account for every publisher work and verify E-0489's delivered catalog.

Run after build.py catalog. Writes the durable inventory and summary here;
raw receipts retain original publisher text, measurements and source downloads.
"""
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
import subprocess
import zipfile

import build
from inventory import CACHE, HERE, RAW, ROOT, slug


def audit():
    library = build.prepare.load_catalog()
    old = build.old_library()
    previous = build.tracks(old)
    current = list(build.prepare.all_tracks(library))
    by_id = {t["id"]: t for t in current}
    old_peritune = {}
    for t in previous:
        if t["artist"] == "PeriTune":
            old_peritune.setdefault(t["source"], []).append(t["id"])
    selection = build.selections()
    exclusions = json.loads((HERE / "exclusions.json").read_text())
    outcomes = []
    for work in build.PUBLISHER["tracks"]:
        item = {"title": work["title"]["en"], "fileName": work["fileName"],
                "published": work["publishedAt"], "source": work["sourceUrl"]}
        if work["sourceUrl"] in old_peritune:
            item.update(outcome="existing", recordings=old_peritune[work["sourceUrl"]])
        else:
            receipt = json.loads((RAW / "fetch" / (slug(work["title"]["en"]) + ".json")).read_text())
            assert not receipt.get("error"), receipt
            for v in receipt["versions"]:
                assert not v.get("error"), v
                path = CACHE / (v["id"] + "." + v["ext"])
                assert hashlib.sha256(path.read_bytes()).hexdigest() == v["source_sha256"], path
                if v["ext"] == "zip":
                    with zipfile.ZipFile(path) as archive:
                        assert archive.testzip() is None, path
            item["cached_sources"] = [{k: v[k] for k in ("id", "download", "source_sha256", "bytes")}
                                      for v in receipt["versions"]]
            if work["fileName"] in selection:
                t = build.final_recording(work["fileName"])
                assert all(by_id[t["id"]].get(k) == v for k, v in t.items()), t["id"]
                item.update(outcome="added", recordings=[t["id"]], use=selection[work["fileName"]])
                page = (RAW / "pages" / (slug(work["title"]["en"]) + ".html")).read_text()
                date = re.search(r'article:published_time" content="([0-9-]+)', page)
                assert date and date[1] < "2026-03-01", (work["fileName"], date)
                item["publication_verified"] = date[1]
                item["reason"] = ("Seasonal settlement melody with accompaniment." if "season" in item["use"]
                                  else "Melodic exploration or sustained combat score matched to the terrain.")
            elif work["publishedAt"] >= "2026-03-01":
                item.update(outcome="license-held", reason="The publisher requires encryption for commercial game bundling; the shared browser/offline library ships open audio. Original cached, not redistributed.")
            else:
                item.update(outcome="musical-exclusion", reason=exclusions[work["fileName"]])
        outcomes.append(item)
    assert len(outcomes) == 476
    new = [build.final_recording(name) for name in selection]
    new_ids = {t["id"] for t in new}
    removed = {"hold-buckley-mr-lonogan"}
    assert {t["id"] for t in previous} - removed == set(by_id) - new_ids
    for t in previous:
        if t["id"] not in removed:
            assert by_id[t["id"]] == t, t["id"]
    assert library["victory"] == old["victory"]
    for pair in old["quest"]:
        assert pair in library["quest"], pair["id"]
    roster = json.loads((ROOT / "docs/design/location-coverage.json").read_text())["locations"]
    existing = {s["id"] for s in roster if s["status"] == "existing"}
    assert {library["routes"][s] for s in existing} == {p["id"] for p in library["quest"]}
    assert all(library["routes"][k] == v for k, v in old["routes"].items() if "/" not in k)
    paths = [build.prepare.AUDIO / (t["id"] + ".ogg") for t in current]
    hashes = [build.prepare.digest(p) for p in paths]
    assert len(set(hashes)) == len(paths)
    assert {p.stem for p in build.prepare.AUDIO.glob("*.ogg")} == set(by_id)
    for t in new:
        receipt = json.loads((RAW / "masters" / (t["id"] + ".json")).read_text())
        assert receipt["master_sha256"] == hashes[paths.index(build.prepare.AUDIO / (t["id"] + ".ogg"))]
    (HERE / "inventory.json").write_text(json.dumps(outcomes, ensure_ascii=False, indent=2) + "\n")
    with (HERE / "inventory.csv").open("w") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(("title", "published", "outcome", "assignment", "reason", "source"))
        for item in outcomes:
            use = item.get("use", {})
            writer.writerow((item["title"], item["published"], item["outcome"],
                             use.get("season", use.get("terrain", "")) + (" / " + use["role"] if "role" in use else ""),
                             item.get("reason", "Already shipped; retained."), item["source"]))
    result = {"baseline": build.BASELINE, "publisher_works": len(outcomes),
              "outcomes": dict(Counter(t["outcome"] for t in outcomes)),
              "added_recordings": len(new), "removed_recordings": sorted(removed),
              "recordings": len(current), "seasons": dict(Counter(t["seasons"][0] for t in library["hold"])),
              "quest_scores": len(library["quest"]),
              "scores_by_terrain": dict(Counter(p["terrain"] for p in library["quest"])),
              "changed_sites": sum(library["routes"][k] != v for k, v in old["routes"].items()),
              "audio_bytes": sum(p.stat().st_size for p in paths),
              "added_seconds": round(sum(json.loads((RAW / "masters" / (t["id"] + ".json")).read_text())["duration"] for t in new), 2)}
    (HERE / "summary.json").write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    audit()
