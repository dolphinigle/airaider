"""E-0428 on Haiku: room sheets at medium WITH the style reference attached (room-kitchen-r, room-smithy-r) vs check16's medium without it."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
ref = Image.open(f'{H}/ref/style.png')
Q16 = 'Top-left REF is the game\'s house style. T1-T6 are new renders. For each, does it share REF\'s rendering style: dark outlines around shapes, flat cel colour with simple shading (not painterly or semi-realistic)? JSON: {"outlines": [6 scores 0-10], "cel_not_painterly": [6 scores 0-10], "style_match_to_ref": [6 scores 0-10], "notes": "short"}'
Q1 = open(f'{H}/check1.py').read().split("Q = '")[1].split("'\nfor")[0]
for n, room, cloth in (('room-kitchen-r', 'a Kitchen, above ground', 'warm orange'), ('room-smithy-r', 'a Smithy, below ground: forge, anvil, quench barrel, weapon racks', 'deep red')):
    s = Image.open(f'{H}/raw/{n}.png'); w, h = s.width // 2, s.height // 3
    p = [s.crop(((k % 2) * w, (k // 2) * h, (k % 2 + 1) * w, (k // 2 + 1) * h)) for k in range(6)]
    for k, im in enumerate(p): im.convert('RGB').save(f'{C}/{n}-t{k+1}.jpg', quality=90)
    a, c = haiku(jpg(grid([ref] + p, ['REF'] + [f'T{t}' for t in range(1, 7)], W=520, cols=4)), Q16); cost += c; out[n + ':style'] = a; print(n, 'style', json.dumps(a))
    a, c = haiku(jpg(grid(p, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), Q1.format(room=room, cloth=cloth)[:-1] + ', "six_distinct_panels": true/false, "content_from_another_room": "anything that does not belong in this room, or none"}'); cost += c; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check17.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
