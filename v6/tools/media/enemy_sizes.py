#!/usr/bin/env python3
"""How large each enemy is, from E-0795 (accepted: D-1103 point 4427), into the game's tables: assets v6/figures/sizes.json, "marks/sizes" in the game.

    python3 tools/media/enemy_sizes.py       sheet -> the points of its picture for one centimetre of it
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[3]
FROM = next(ROOT.glob("experiments/E-0795*")) / "sizes.json"
TO = ROOT.parent / "assets/v6/figures/sizes.json"
rows = {f"enemies/{sheet}": one["pxPerCm"] for sheet, one in sorted(json.loads(FROM.read_text()).items())}
if wrong := [sheet for sheet, points in rows.items() if not .5 <= points <= 8]:
    sys.exit(f"Nobody is that large or small: {wrong}")
TO.write_text("{\n" + ",\n".join(f"{json.dumps(sheet)}: {points}" for sheet, points in rows.items()) + "\n}\n")
print(len(rows), "enemies have their size")
