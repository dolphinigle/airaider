"""Round 2: the three darkest rooms in two brighter wordings; only the closing style lines change (A is round 1)."""
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; S = json.load(open(H.parents[1]/'v5/src/unitart/illustration-style.json'))
LIGHT = 'Lighting: Bright, open light fills the whole room, with soft light shadows, clear rim lighting and clean natural colours. Even the corners are easy to see.'
AIRY = 'Style: Richly detailed Japanese mobile RPG background art, light and airy. Fine clean linework, smooth luminous colouring, light cel shadows tinted with colour, sparkling highlights.'
for r in ('mine-T1', 'warroom-T3', 'pillory-T3'):
    t = (H/f'prompts/{r}.txt').read_text(); assert t.count(S['lighting']) == 1 and t.count(S['rendering']) == 1
    b = t.replace(S['lighting'], LIGHT); (H/f'prompts/{r}-B.txt').write_text(b); (H/f'prompts/{r}-C.txt').write_text(b.replace(S['rendering'], AIRY))
