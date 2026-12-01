"""Round 7 on Haiku: the tuned ladders (tiers 1-5 above all) against round 6's Kitchen; the square chibi icons per tier, and square
against 4:3 at icon size."""
import json, os
from check4 import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
Q = 'Six cut panels T1-T6: one game room at six upgrade tiers. Tiers 1-5 matter most (tier 6 is rarely seen). JSON: {"same_room": 0-10, "each_tier_looks_good": [6 scores 0-10], "neighbour_steps_distinct": {"1-2": 0-10, "2-3": 0-10, "3-4": 0-10, "4-5": 0-10, "5-6": 0-10}, "themed_coherently": 0-10 (each tier one clear material theme), "floor_to_bottom": true/false, "notes": "short"}'
for n, ext in (('six16b-kitchen', 'png'), ('six16b-smithy', 'jpg'), ('six16-kitchen', 'png')):
    ims = [Image.open(f'{C}/{n}-t{t}.{ext}') for t in range(1, 7)]
    a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), Q); cost += c; out[n] = a; print(n, json.dumps(a))
sq = [Image.open(f'{C}/chibi-sq-t{t}.jpg') for t in range(1, 13)]
a, c = haiku(jpg(grid(sq, [f'{"K" if t < 7 else "S"}{(t - 1) % 6 + 1}' for t in range(1, 13)], W=300, cols=6)), 'Twelve square chibi room icons: K1-K6 a Kitchen at tiers 1-6, S1-S6 a Smithy at tiers 1-6. JSON: {"kitchen_reads": 0-10, "smithy_reads": 0-10, "same_room_across_tiers": 0-10, "tiers_distinct": 0-10, "weakest_step": "...", "cute": 0-10, "clean_cuts": true/false, "notes": "short"}'); cost += c; out['chibi_sq'] = a; print('chibi-sq', a)
# icon size: square vs the 4:3 tile, both at 56 px tall, as on a button
small = lambda im, h: im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
row = [small(sq[1], 56), small(Image.open(f'{C}/chibi8-t4.jpg'), 56), small(sq[8], 56), small(Image.open(f'{C}/chibi8-t6.jpg'), 56)]
canvas = Image.new('RGB', (sum(i.width for i in row) + 60, 80), (40, 34, 28)); x = 10
for i in row: canvas.paste(i, (x, 12)); x += i.width + 14
a, c = haiku(jpg(canvas.resize((canvas.width * 2, 160), Image.NEAREST)), 'Four tiny room icons as they would sit on game buttons (shown at 2x): 1 square Kitchen, 2 wide Kitchen, 3 square Smithy, 4 wide Smithy. Which shape reads better as an icon at this size? JSON: {"square_kitchen": 0-10, "wide_kitchen": 0-10, "square_smithy": 0-10, "wide_smithy": 0-10, "better_shape": "square" or "wide", "why": "short"}'); cost += c; out['icon_size'] = a; print('icons', a)
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check8.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
