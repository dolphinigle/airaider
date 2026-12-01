"""E-0428 on Haiku: round 3 - stairs end on the walkways, pillars behind corridors, corridor depth, the flat roof."""
import json, os
from haiku import haiku, jpg
from PIL import Image
T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A 2D side-view base-building game scene ({s}). Rows of painted rooms; a painted walkway strip runs along the front of each floor; painted pillars stand at the seams between rooms '
     'and should sit BEHIND the walkways; stairs link the floors and should start ON the lower walkway and end level with the upper walkway; a flat painted roof tops the top-left room. JSON: {{'
     '"stairs_start_on_lower_walkway": true/false, "stairs_end_level_with_upper_walkway": true/false, "stairs_gap_or_overshoot": "describe any gap or overshoot at either end", '
     '"pillars_behind_walkways": true/false, "walkway_deep_enough_for_people_and_props": 0-10, "decorations_stand_on_walkway_surface": 0-10, "roof_fits": 0-10, '
     '"looks_like_one_game": 0-10, "layout_faults": ["..."], "notes": "short"}}')
for n, s in (('r3-t2', 'spring, tier 2'), ('r3-t4', 'autumn, tier 4'), ('r3-t1', 'autumn, tier 1')):
    im = Image.open(f'{T}/e28-{n}.png')
    a, c = haiku(jpg(im), Q.format(s=s)); cost += c; out[n] = a; print(n, json.dumps(a))
im = Image.open(f'{T}/e28-r3-t2.png'); cr = im.crop((220, 120, 720, im.height - 40)); cr = cr.resize((cr.width * 2, cr.height * 2))
a, c = haiku(jpg(cr), 'A zoomed crop of a 2D side-view game: two staircases link three floors; each floor has a walkway strip along its front. JSON: {"upper_stair_bottom": "where its bottom step meets: on the walkway surface / floating above / sunk below", "upper_stair_top": "where its top tread ends relative to the upper walkway: level / above / below, by how much", "lower_stair_bottom": "...", "lower_stair_top": "...", "step_count_about": [n, n], "notes": "short"}'); cost += c; out['stairs-zoom'] = a; print('zoom', json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out-check9.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
