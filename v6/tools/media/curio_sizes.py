"""How high every quest curio stands, where its ground is, and how a slanted one is laid on the road, from E-0787 into the game's tables: assets/v6/quests/curio-sizes.json, "places/quests/curio-sizes" in the game.
   python3 tools/media/curio_sizes.py [sizes.json]      run it again whenever the experiment has measured more; what isn't in it keeps the guess of its kind"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[3]
FROM = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else next(ROOT.glob("experiments/E-0787*")) / "sizes.json"
TO = ROOT.parent / "assets/v6/quests/curio-sizes.json"
rows = {}
for key, one in sorted(json.loads(FROM.read_text()).items()):
    ground, high = one.get("ground") or {}, one["height"]
    if not 5 <= high <= 400: sys.exit(f"{key} is {high} cm high.")
    if ground and not all(0 <= ground[at] <= 1.2 for at in "xywh"): sys.exit(f"{key} has its ground outside its picture: {ground}")
    stand = one.get("stand")
    if stand and not (ground and 0 <= stand["y"] <= 1.2 and abs(stand["skew"]) < 60): sys.exit(f"{key} can't stand so: {stand}")
    rows[key] = {"height": high} | ({"ground": {at: ground[at] for at in ("x", "y", "w", "h", "tilt") if at in ground}} if ground else {}) | ({"stand": {"y": stand["y"], "skew": stand["skew"]}} if stand else {})
# One curio a line, so that a change of one is a change of one line.
TO.write_text("{\n" + ",\n".join(f"{json.dumps(key)}: {json.dumps(row)}" for key, row in rows.items()) + "\n}\n")
print(len(rows), "curios have their size")
