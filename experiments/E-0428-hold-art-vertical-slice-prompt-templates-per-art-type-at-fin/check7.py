"""E-0428 on Haiku: per-tier corridor strips, and whether each strip's ends join (its right end placed before its left end)."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
for p in ('above', 'below'):
    st = [Image.open(f'{C}/corridor6-{p}-{k}.png') for k in range(1, 7)]
    joins = []
    for s in st:
        w, h = s.size; j = Image.new('RGBA', (800, h)); j.paste(s.crop((w - 400, 0, w, h)), (0, 0)); j.paste(s.crop((0, 0, 400, h)), (400, 0)); joins.append(j)
    a, c = haiku(jpg(grid(st + joins, [f'T{k}' for k in range(1, 7)] + [f'J{k} join' for k in range(1, 7)], W=900, cols=1, bg=(200, 60, 200))),
        f'T1-T6: the walkway strip in front of a floor of rooms in a 2D side-view game ({p} ground), at six upgrade tiers (rough to rich). J1-J6: each strip\'s right end placed before its left end, the seam in the middle, to test if the strip repeats without a visible join. JSON: {{"tiers_rise_in_richness": 0-10, "reads_as_walkway_floor_edge": 0-10, "side_view_consistent": 0-10, "seam_invisible": [6 scores 0-10], "any_text": true/false, "notes": "short"}}')
    cost += c; out[p] = a; print(p, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check7.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
