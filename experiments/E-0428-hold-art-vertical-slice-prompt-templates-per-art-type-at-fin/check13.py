"""E-0428 on Haiku: round 3 scene (railless steep stairs pinned to the walkways, 72 px corridors, pillars behind, flat roof)."""
import json, os
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A 2D side-view base-building game scene ({s}). Painted rooms in rows; a painted walkway along the front of each floor; painted pillars at the seams; stairs link the floors; '
     'decorations stand on walkways or grass; a flat painted roof tops the top-left room. JSON: {{"looks_like_one_game": 0-10, "walkway_deep_enough_for_people_and_props": 0-10, '
     '"decorations_sit_comfortably": 0-10, "pillars_behind_walkways": true/false, "stairs_fit": 0-10, "roof_fits": 0-10, "jarring_piece": "...", "layout_faults": ["..."], "notes": "short"}}')
for n, s in (('r4-t2', 'spring, tier 2'), ('r4-t5', 'winter, tier 5')):
    a, c = haiku(jpg(Image.open(f'{T}/e28-{n}.png')), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check13.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
