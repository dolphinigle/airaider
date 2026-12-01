"""E-0428 on Haiku (point 807): the Kitchen sheet at medium vs the accepted high one, before the full set on Batch."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
s = Image.open(f'{H}/raw/room-kitchen-medium.png'); w, h = s.width // 2, s.height // 3
med = [s.crop(((k % 2) * w, (k // 2) * h, (k % 2 + 1) * w, (k // 2 + 1) * h)) for k in range(6)]
for k, im in enumerate(med): im.convert('RGB').save(f'{C}/room-kitchen-medium-t{k+1}.jpg', quality=90)
hi = [Image.open(f'{C}/room-kitchen-t{t}.png') for t in range(1, 7)]
Q = open(f'{H}/check1.py').read().split("Q = '")[1].split("'\nfor")[0]
a, c = haiku(jpg(grid(med, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), Q.format(room='a Kitchen, above ground', cloth='warm orange')); cost += c; out['medium'] = a; print('medium', json.dumps(a))
for t in (1, 3, 5):
    a, c = haiku(jpg(grid([hi[t-1], med[t-1]], ['A', 'B'], W=900)), 'Two renders A and B of the same game room (a Kitchen, tier %d) for a 2D side-view base-building game, from the same prompt at two quality settings. JSON: {"A_quality": 0-10, "B_quality": 0-10, "same_art_style": 0-10, "would_sit_together_in_one_game": 0-10, "differences": "short: detail, lines, colour, faults"}' % t); cost += c; out[f't{t}'] = a; print(t, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check15.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
