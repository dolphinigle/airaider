"""Collect equal source-resolution art and normalize the names for both runners."""
from pathlib import Path
import json
from shutil import copyfile
from PIL import Image
here = Path(__file__).resolve().parent
root = here.parents[1]
assets = here / "raw/assets"
assets.mkdir(parents=True, exist_ok=True)
anchors = json.loads(next(here.parent.glob("E-0396*/anchors.json")).read_text())
records = {}
for name in ("brann", "orc"):
    records[name] = {}
    for pose in ("idle", "windup", "attack", "hurt"):
        if name == "brann":
            source = root / f"v5/public/img/units/northerner-man/weapon-and-shield-{pose}.webp"
            if pose == "attack":
                source = next(here.parent.glob("E-0396*/frames/brann-attack-clean.png"))
        else:
            source = next(here.parent.glob(f"E-0393*/samples/frames/greenskins-{pose}.webp"))
        with Image.open(source) as image:
            image.save(assets / f"{name}-{pose}.png")
            records[name][pose] = {"size": list(image.size), **anchors[name]["frames"].get(pose, {})}
source = root / "v5/public/loc/ruins/vampires/cut/room-castle-hall.png"
# Use the finished transparent windows against a common dusk sky.
with Image.open(source).convert("RGBA") as room:
    sky = Image.new("RGB", (1, room.height))
    sky.putdata([(25 + 31*y//room.height, 35 + 33*y//room.height, 60 + 26*y//room.height) for y in range(room.height)])
    background = sky.resize(room.size).convert("RGBA")
    background.alpha_composite(room)
    background.convert("RGB").save(assets / "hall.png")
(assets / "anchors.json").write_text(json.dumps(records, indent=2))
copyfile(here / "fixture.json", assets / "fixture.json")
