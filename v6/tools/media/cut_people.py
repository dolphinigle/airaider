#!/usr/bin/env python3
"""Cuts each finished sheet of a merc or thrall (the painting, a cyan line, four faces below each other) into the five pictures
the game opens on their own: splash and face-1 to face-4 (neutral, happy, angry, shocked).

    cut_people.py [people whose name contains one of these words ...]      only what is new or changed is cut

The line stands somewhere else on every sheet (881 to 960 of 1254), so it is looked for: between two faces everything right of it is clear.
Most sheets are 1254 wide, a few 1024: all places below are for 1254 and grow or shrink with the sheet.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

SHEETS = Path("/mnt/work/airaider/airaider-splash-v6/keyed")
PEOPLE = Path("/mnt/work/airaider/media/people")
WIDTH = 1254
LINE = (820, 1010)  # where the line can stand
STRIPS = (313, 626, 940)  # about where one face ends and the next begins


def gaps(clear):
    """The middle rows of the three strips between the faces: the clearest near where they should be, for hair may reach into them.
    Where two faces touch, the upper one's painted ground ends in a straight edge."""
    size = clear.shape[1] / WIDTH
    solid = (~clear[:, round(LINE[1] * size):]).sum(axis=1)
    middles = []
    for expected in (round(row * size) for row in STRIPS):
        near = solid[expected - 30 : expected + 31]
        drops = near[:-1] - near[1:]
        if near.min() <= 40:
            middles.append(expected - 30 + int(np.median(np.flatnonzero(near == near.min()))))
        elif drops.max() > 100:
            middles.append(expected - 29 + int(drops.argmax()))
        else:
            raise ValueError(f"no strip near row {expected}")
    return middles


def without_lines(face):
    """A few sheets have a cyan line between the faces too: off with it, and with what lies beyond it at that edge."""
    rows = np.flatnonzero(is_cyan(face).mean(axis=1) > 0.6)
    top, bottom = rows[rows < 14], rows[rows >= len(face) - 14]
    soft = 2  # its edge is blurred
    return (int(top[-1]) + 1 + soft if len(top) else 0), (int(bottom[0]) - soft if len(bottom) else len(face))


def is_cyan(pixels):
    red, green, blue, solid = (pixels[..., c].astype(int) for c in range(4))
    return (green - red > 50) & (blue - red > 50) & (solid > 200)


def line(pixels):
    """The first and the last column of the cyan line: the rightmost cyan ones, for the painting may have a sky."""
    start, stop = (round(column * pixels.shape[1] / WIDTH) for column in LINE)
    cyan = np.flatnonzero(is_cyan(pixels[:, start:stop]).mean(axis=0) > 0.3)
    if not len(cyan):
        raise ValueError("no cyan line")
    first = cyan[-1]
    while first - 1 in cyan and cyan[-1] - first < 8:  # never wider, whatever is painted beside it
        first -= 1
    return start + int(first), start + int(cyan[-1])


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
        top, bottom = without_lines(pixels[edges[face] : edges[face + 1], last + 4 :])
        save((last + 4, edges[face] + top, picture.width, edges[face] + bottom), f"face-{face + 1}")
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
