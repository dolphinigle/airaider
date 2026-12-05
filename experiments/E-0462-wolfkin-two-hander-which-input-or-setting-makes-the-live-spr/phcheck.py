"""E-0462 follow-up (magenta): Haiku reads the placeholder sheet (keyed, on grey) and template P (on grey): is it usable as a neutral
shared stand-in? -> raw/magenta/phcheck.json
  python3 phcheck.py <PH run id>"""
import io, json, os, sys
from PIL import Image
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
run = sys.argv[1]
SYSTEM = 'You inspect game sprite sheets and answer with JSON only.'
ASK = """The image is a sprite sheet on grey: three rows of cells separated by thin cyan lines (five, five, then three narrow and one wide cell), read left to right, top to bottom, cells 1 to 14. It is meant to be a NEUTRAL PLACEHOLDER character that other characters' sprites will be drawn over: one plain adult human figure in plain light grey clothes, empty hands, no race features (no fur, animal ears, tail, horns, scales), no weapon, no strong colour scheme, crisp bold black outlines and flat fills.
For each cell, say what is in it. Then judge the sheet.
Answer with only JSON: {"cells": [{"n": 1, "figures": <number of figures>, "pose": "<few words>", "holds": "<what it holds, or nothing>", "problems": "<anything that breaks the brief, or none>"}, ...14 entries], "same_character_all_cells": true or false, "neutral": true or false, "outlines_crisp_black": true or false, "heads_tall": <about how many heads tall the standing figure is>, "usable_as_placeholder": true or false, "note": "<one or two short sentences>"}"""


def grey(path):
    im = Image.open(path).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    if bg.width < 1280: bg = bg.resize((1280, round(bg.height * 1280 / bg.width)), Image.NEAREST)
    b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG'); return b.getvalue()


res = {}
for name, path in (('sheet', f'raw/magenta/{run}/sheet-keyed.png'), ('templateP', 'art/magenta/t-P.png')):
    txt, _ = cut.haiku([(grey(path), 'image/png')], ASK, SYSTEM)
    res[name] = cut.first_json(txt) or {'raw': txt}
    j = res[name]
    print(name, {k: j.get(k) for k in ('same_character_all_cells', 'neutral', 'outlines_crisp_black', 'heads_tall', 'usable_as_placeholder', 'note')})
    for c in j.get('cells', []): print('  ', c)
json.dump(res, open(f'raw/magenta/phcheck-{run}.json', 'w'), indent=1)
