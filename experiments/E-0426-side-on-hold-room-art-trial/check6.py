"""Round 5 on Haiku: each six-tier sheet's cut panels as one 3x2 board: same room, tiers distinct, T5 and T6 worth it, floors, cuts."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from check4 import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
for n in ('six-kitchen', 'six-smithy'):
    ims = [Image.open(os.path.join(C, f'{n}-t{t}.jpg')) for t in range(1, 7)]
    a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=520, cols=3)), 'Six cut panels T1-T6: one game room at six upgrade tiers, meant to grow richer each tier. JSON: {"same_room": 0-10, "tiers_distinct": 0-10, "weakest_step": "which neighbouring tiers look most alike", "t5_t6_clearly_better_than_t4": 0-10, "t5_t6_look_good": 0-10, "floor_to_bottom": true/false (all six), "clean_cuts": true/false (each panel one whole room, no gutter or neighbour showing), "detail_quality": 0-10, "notes": "short"}')
    cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check6.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
