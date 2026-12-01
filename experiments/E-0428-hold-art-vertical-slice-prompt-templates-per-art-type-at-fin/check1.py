"""E-0428 on Haiku (point 807): the three room sheets (six tiers each)."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
Q = 'Six cut panels T1-T6: one game room ({room}) at six upgrade tiers, for a 2D side-view base-building game. Tiers 1-5 matter most. JSON: {{"same_room": 0-10, "each_tier_looks_good": [6 scores 0-10], "neighbour_steps_distinct": {{"1-2": 0-10, "2-3": 0-10, "3-4": 0-10, "4-5": 0-10, "5-6": 0-10}}, "room_colour_kept": 0-10 ({cloth} cloth in every tier), "windows": "what the windows show, if any", "floor_to_bottom": true/false, "any_text_or_people": true/false, "final_game_quality": 0-10, "notes": "short"}}'
for n, ext, room, cloth in (('room-kitchen', 'png', 'a Kitchen, above ground', 'warm orange'), ('room-dormitory', 'png', 'a Dormitory of four beds, above ground', 'soft blue'), ('room-smithy', 'jpg', 'a Smithy, below ground', 'deep red')):
    ims = [Image.open(f'{C}/{n}-t{t}.{ext}') for t in range(1, 7)]
    a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), Q.format(room=room, cloth=cloth)); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check1.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
