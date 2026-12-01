"""E-0428 on Haiku: the scene with per-tier stairs, pillars and corridors."""
import json, os
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A screenshot of a 2D side-view base-building game scene ({s}). Rows of painted rooms; painted pillars stand over the seams between rooms and at row ends; '
     'a painted walkway strip runs along the front of each floor; stairs link the floors; decorations stand on the walkways or the grass. JSON: {{"looks_like_one_game": 0-10, '
     '"walkway_fits_rooms": 0-10, "pillars_read_as_walls_between_rooms": 0-10, "stairs_fit": 0-10, "jarring_piece": "which piece looks out of place, if any", '
     '"layout_faults": ["floating, overlapping, cut off, misaligned"], "notes": "short"}}')
for n, s in (('t2', 'spring, tier 2'), ('t1', 'spring, tier 1'), ('t4-winter', 'winter, tier 4'), ('t5-fadedstairs', 'summer, tier 5, stairs faded on purpose')):
    a, c = haiku(jpg(Image.open(f'{T}/e28-{n}.png')), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check8.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
