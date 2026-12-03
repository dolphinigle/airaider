"""Prepare desktop preview textures from the installed hold and mercenary art."""
import json
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parents[1] / 'v5/public/img'
OUTPUT = HERE / 'raw/assets'


def prepare(key, source, size, trim=False):
    destination = OUTPUT / key
    if destination.exists() and destination.stat().st_mtime >= max(
        source.stat().st_mtime, Path(__file__).stat().st_mtime
    ):
        return
    with Image.open(source) as art:
        if trim and 'A' in art.getbands():
            art = art.crop(art.getchannel('A').getbbox())
        art.thumbnail(size, getattr(Image, 'Resampling', Image).LANCZOS)
        destination.parent.mkdir(parents=True, exist_ok=True)
        art.save(destination, quality=90, method=4)


fixture = json.loads((HERE / 'fixture.json').read_text())
for room in fixture['rooms']:
    key = room['art']
    prepare(key, SOURCE / 'hold' / key, (800, 450))
for person in fixture['crew']:
    for field, size in [('face', (112, 112)), ('sprite', (184, 160))]:
        key = person[field]
        prepare(key, SOURCE / 'units' / key.removeprefix('crew/'), size, trim=field == 'sprite')
