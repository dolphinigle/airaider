"""Splits the six sheets of rooms and cells (docs/img/concept-art/screens/rooms-N.jpg, cells-N.jpg) along the black lines between them: 36 pictures, a room and a
cell for every people and gender, for the Dormitory and the Prison of v6. They are whole pictures, drawn as such (point 2204), not pieces of a screen.
  python3 cut_rooms.py <folder>      writes room/<people>-<gender>.webp and cell/<people>-<gender>.webp"""
import pathlib, sys
import numpy as np
from PIL import Image

SHEETS = pathlib.Path(__file__).resolve().parents[2] / "docs/img/concept-art/screens"
PEOPLE = [["northerner", "westerner", "easterner"], ["southerner", "elf", "orc"], ["wolfkin", "catfolk", "dragonkin"]]

def runs(dark):
    """Where the pictures lie between the dark lines, along one side."""
    found, start = [], None
    for at, is_dark in enumerate([*dark, True]):
        if not is_dark and start is None: start = at
        if is_dark and start is not None:
            if at - start > 200: found.append((start, at))
            start = None
    return found

to = pathlib.Path(sys.argv[1])
for kind in ("room", "cell"):
    (to / kind).mkdir(parents=True, exist_ok=True)
    for number, people in enumerate(PEOPLE, 1):
        sheet = Image.open(SHEETS / f"{kind}s-{number}.jpg").convert("RGB")
        grey = np.asarray(sheet.convert("L")).astype(float)
        across, down = runs(grey.mean(0) < 24), runs(grey.mean(1) < 24)
        assert (len(across), len(down)) == (3, 2), (kind, number, across, down)
        names = [f"{one}-{gender}" for one in people for gender in ("man", "woman")]
        for at, name in enumerate(names):
            (left, right), (top, end) = across[at % 3], down[at // 3]
            # The line is a little soft in a JPEG.
            sheet.crop((left + 3, top + 3, right - 3, end - 3)).save(to / kind / f"{name}.webp", quality=95, method=6)
