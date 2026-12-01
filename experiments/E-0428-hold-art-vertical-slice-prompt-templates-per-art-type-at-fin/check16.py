"""E-0428 on Haiku: does the medium Kitchen keep the house style (dark outlines, flat cel colour) per tier? Style reference = ref/style.png."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
ref = Image.open(f'{H}/ref/style.png')
med = [Image.open(f'{C}/room-kitchen-medium-t{t}.jpg') for t in range(1, 7)]
Q = 'Top-left REF is the game\'s house style. T1-T6 are new renders. For each, does it share REF\'s rendering style: dark outlines around shapes, flat cel colour with simple shading (not painterly or semi-realistic)? JSON: {"outlines": [6 scores 0-10], "cel_not_painterly": [6 scores 0-10], "style_match_to_ref": [6 scores 0-10], "notes": "short"}'
a, c = haiku(jpg(grid([ref] + med, ['REF'] + [f'T{t}' for t in range(1, 7)], W=520, cols=4)), Q); cost += c; out['medium'] = a; print(json.dumps(a))
hi = [Image.open(f'{C}/room-kitchen-t{t}.png') for t in range(1, 7)]
a, c = haiku(jpg(grid([ref] + hi, ['REF'] + [f'T{t}' for t in range(1, 7)], W=520, cols=4)), Q); cost += c; out['high'] = a; print(json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check16.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
