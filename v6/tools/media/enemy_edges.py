#!/usr/bin/env python3
"""Where each enemy and envoy touches the ground: the lower edge of its body at rest, for the shadow under it (D-1103 point 4356; the way of E-0795).

    assets v6/figures/edges.json     sheet -> [x, y, x, y, ...] in thousandths of its picture at rest, from left to right

For each strip of the picture its lowest solid point, where that is within 16% of the picture's height of the ground. Run again when sheets are new: only those are reckoned.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SHEETS = Path("/mnt/work/airaider/airaider-sprites-v6")
OUT = Path("/mnt/work/airaider/assets/v6/figures/edges.json")
STRIPS, NEAR, SOLID = 28, .16, 128


def edge(marks, picture):
    rest = json.loads(marks.read_text())["poses"]["idle"]
    body = np.asarray(Image.open(picture).convert("RGBA").crop(rest["box"]))[:, :, 3] > SOLID
    high, wide = body.shape
    points = []
    for strip in range(STRIPS):
        left, right = wide * strip // STRIPS, max(wide * (strip + 1) // STRIPS, wide * strip // STRIPS + 1)
        rows = np.flatnonzero(body[:, left:right].any(axis=1))
        if len(rows) and abs(rest["low"] - (rows[-1] + 1) / high) <= NEAR:
            points += [round((strip + .5) / STRIPS * 1000), round((rows[-1] + 1) / high * 1000)]
    return points


have = json.loads(OUT.read_text()) if OUT.exists() else {}
for folder, key in (("enemy", "enemies"), ("envoy", "envoys")):
    for marks in sorted((SHEETS / folder).glob("*.json")):
        if f"{key}/{marks.stem}" not in have and (not sys.argv[1:] or sys.argv[1] in marks.stem):
            have[f"{key}/{marks.stem}"] = edge(marks, marks.with_suffix(".webp"))
OUT.parent.mkdir(exist_ok=True)
OUT.write_text("{\n" + ",\n".join(f"{json.dumps(name)}: {json.dumps(have[name], separators=(',', ':'))}" for name in sorted(have)) + "\n}\n")
print(len(have), "sheets;", sum(not points for points in have.values()), "touch nothing")
