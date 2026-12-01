"""E-0428 on Haiku: round 4 scene with merc sprites, decorations at the corridor's front, the thinner separator, the roofline."""
import json, os
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A 2D side-view base-building game scene ({s}). Painted rooms in rows, a walkway along each floor\'s front, pillars at seams, stairs, a roof on the top-left room. '
     'Character sprites: some work inside rooms (standing on the room floor behind the walkway), some walk on the walkways, one climbs the stairs. Decorations should stand IN FRONT of the walking characters, near the walkway\'s front edge. '
     'JSON: {{"sprites_scale_fits_rooms": 0-10, "workers_stand_on_room_floor": true/false, "walkers_feet_on_walkway": true/false, "stair_climber_on_stairs": true/false, '
     '"decorations_in_front_of_walkers": true/false, "room_name_labels_clear": true/false (not covered by any strip), "roof_reads_as_roof": 0-10, "looks_like_one_game": 0-10, "layout_faults": ["..."], "notes": "short"}}')
for n, s in (('r5-t2', 'spring, tier 2'), ('r5-t5', 'autumn, tier 5')):
    a, c = haiku(jpg(Image.open(f'{T}/e28-{n}.png')), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check14.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
