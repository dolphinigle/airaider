"""E-0462 follow-up: Haiku looks at each template on grey (what it shows, whether the figures are crisp or soft, any defects).
  python3 tplcheck.py  -> raw/sharp/tplcheck.json"""
import io, json, os, sys
from PIL import Image
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
ASK = """This is a sprite-sheet layout template shown on a mid-grey background: thin cyan lines divide it into cells, and each cell holds one figure.
Answer in JSON only:
{"figures": "<what the figures are, one short phrase>", "edges": "crisp" | "slightly soft" | "blurry", "texture": "<flat fills / noisy texture / jaggy pixels, one phrase>",
 "defects": "<anything broken: a figure cut off by a line or image edge, overlapping a line, stray marks, holes; or none>", "sharpness_1_to_10": 0}"""
out = {}
for k in 'KLM':
    im = Image.open(f'raw/sharp/inputs/t-{k}.png').convert('RGBA')
    bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG')
    txt, _ = cut.haiku([(b.getvalue(), 'image/png')], ASK, 'You inspect game art inputs and answer with JSON only.')
    out[k] = cut.first_json(txt) or txt; print(k, out[k])
json.dump(out, open('raw/sharp/tplcheck.json', 'w'), indent=1)
