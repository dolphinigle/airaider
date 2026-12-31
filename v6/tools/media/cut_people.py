#!/usr/bin/env python3
"""Cuts each finished sheet of a merc or thrall (the painting, a cyan line, four faces below each other) into the five pictures
the game opens on their own: splash and face-1 to face-4 (neutral, happy, angry, shocked).

    cut_people.py [people whose name contains one of these words ...]      only what is new or changed is cut

The line stands somewhere else on every sheet (881 to 960 of 1254), so it is looked for: between two faces everything right of it is clear.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

SHEETS = Path("/mnt/work/airaider/airaider-splash-v6/keyed")
PEOPLE = Path("/mnt/work/airaider/media/people")
LINE = range(820, 1010)  # where the line can stand


def gaps(clear):
    """The middle rows of the three strips between the faces: the clearest near where they should be, for hair may reach into them."""
    solid = (~clear[:, LINE.stop:]).sum(axis=1)
    middles = []
    for expected in (313, 626, 940):
        near = solid[expected - 30 : expected + 31]
        if near.min() > 40:
            raise ValueError(f"no strip near row {expected}")
        middles.append(expected - 30 + int(np.median(np.flatnonzero(near == near.min()))))
    return middles


def line(pixels):
    """The first and the last column of the cyan line: the rightmost cyan ones, for the painting may have a sky."""
    red, green, blue = (pixels[:, LINE.start : LINE.stop, c].astype(int) for c in range(3))
    cyan = np.flatnonzero(((green - red > 50) & (blue - red > 50) & (pixels[:, LINE.start : LINE.stop, 3] > 200)).mean(axis=0) > 0.3)
    if not len(cyan):
        raise ValueError("no cyan line")
    first = cyan[-1]
    while first - 1 in cyan and cyan[-1] - first < 8:  # never wider, whatever is painted beside it
        first -= 1
    return LINE.start + int(first), LINE.start + int(cyan[-1])


def cut(sheet):
    into = PEOPLE / sheet.parent.name / sheet.stem
    if (into / "face-4.webp").exists() and (into / "face-4.webp").stat().st_mtime > sheet.stat().st_mtime:
        return None
    picture = Image.open(sheet).convert("RGBA")
    pixels = np.array(picture)
    clear = pixels[:, :, 3] < 30
    try:
        rows = gaps(clear)
        first, last = line(pixels)
    except ValueError as why:
        return f"NOT CUT {sheet.parent.name}/{sheet.stem}: {why}"
    into.mkdir(parents=True, exist_ok=True)
    save = lambda box, name: picture.crop(box).save(into / f"{name}.webp", quality=95, method=4, exact=False)
    save((0, 0, first - 2, picture.height), "splash")
    edges = [0, *rows, picture.height]
    for face in range(4):
        save((last + 4, edges[face], picture.width, edges[face + 1]), f"face-{face + 1}")
    return f"{sheet.parent.name}/{sheet.stem}: line {first} to {last}"


if __name__ == "__main__":
    words = sys.argv[1:]
    sheets = [s for s in sorted(SHEETS.glob("*/*.webp")) if not words or any(w in f"{s.parent.name}/{s.stem}" for w in words)]
    with Pool(3) as pool:
        said = [s for s in pool.imap(cut, sheets) if s]
    print("\n".join(said[:20] if len(said) > 40 else said))
    failed = [s for s in said if s.startswith("NOT")]
    print(f"{len(said) - len(failed)} cut, {len(failed)} not, {len(sheets) - len(said)} were there already")
    print("\n".join(failed))
    sys.exit(1 if failed else 0)
