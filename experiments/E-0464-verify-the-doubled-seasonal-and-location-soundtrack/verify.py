"""Compare D-1246 with the designer's approved 302-recording catalog."""
import json
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LIBRARY = Path("v6/apps/game/music/library.json")
BASELINE = "7cb9c008e"


def read(path):
    return json.loads((ROOT / path).read_text())


def check():
    old = json.loads(subprocess.check_output(["git", "show", f"{BASELINE}:{LIBRARY}"], cwd=ROOT))
    current = read(LIBRARY)
    roster = read("docs/design/location-coverage.json")["locations"]
    base = {t["id"]: t for t in current["hold"]}
    pairs = {p["id"]: p for p in current["quest"]}
    route = current["routes"]
    assert all(base[t["id"]] == t for t in old["hold"])
    assert all(pairs[p["id"]] == p for p in old["quest"])
    assert current["victory"] == old["victory"]
    assert all(current["credits"][artist] == credit for artist, credit in old["credits"].items())
    subprocess.run(["git", "diff", "--quiet", "--no-renames", "--diff-filter=MDT", BASELINE,
                    "--", str(LIBRARY.parent / "audio")], cwd=ROOT, check=True)
    assert set(old["routes"]) == set(route)
    assert all(route[k] == old["routes"][k] for k in route if "/" not in k)
    seasons = Counter(t["seasons"][0] for t in base.values())
    assert seasons == dict.fromkeys(["spring", "summer", "autumn", "winter"], 100), seasons
    print("Seasonal tracks:", dict(seasons))
    for terrain in sorted(k for k in route if "/" not in k):
        sites = [s for s in roster if s["id"].split("/")[0] == terrain]
        pool = {p["id"] for p in pairs.values() if p["terrain"] == terrain}
        counts = Counter(route[s["id"]] for s in sites)
        existing = {route[s["id"]] for s in sites if s["status"] == "existing"}
        assert pool == set(counts) == existing and len(pool) == 10, terrain
        assert sorted(counts.values()) == [3] * 4 + [4] * 6, counts
        print(terrain, len(sites), "sites,", len(pool), "scores,", sorted(counts.values()))
    changed = sum(route[s["id"]] != old["routes"][s["id"]] for s in roster)
    print(len(roster), "named site assignments,", changed, "changed")


if __name__ == "__main__":
    check()
