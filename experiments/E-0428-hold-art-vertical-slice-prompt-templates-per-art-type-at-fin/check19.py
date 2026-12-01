"""E-0428 round 6 on Haiku: the end pieces and the dirt walk in the scene (spring T2, winter T5, autumn T1)."""
import json, os
from haiku import haiku, jpg
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); T = '/home/irvan/.claude/jobs/83f622ce/tmp'; out = {}; cost = 0
Q = ('A 2D side-view base-building game scene: a hold of rooms on three floors (top floor, ground floor, below ground), with a walkway strip along the front of each floor and a flat roof on top. '
     'New this round: (a) end pieces where the roof and each walkway stop at the hold\'s left and right sides (a roof corner pier; upper walkway end with a bracket below; ground walkway end meeting a dirt path; below-ground end set into rock); '
     '(b) a dirt path on the grass outside the hold on the ground floor, continuing the ground floor walkway. '
     'JSON: {"roof_ends_finished": 0-10, "upper_walkway_ends_finished": 0-10, "ground_walkway_meets_dirt_path": 0-10, "below_ends_finished": 0-10, "dirt_path_reads_walkable": 0-10, "dirt_path_level_with_walkway": true/false, "any_piece_floating_or_misplaced": "where, or none", "one_game": 0-10, "notes": "short"}')
for n in ('scene-s1-t2', 'scene-s4-t5', 'scene-s3-t1'):
    im = Image.open(f'{T}/{n}.png').convert('RGB'); W, Hh = im.size
    a, c = haiku(jpg(im, 88), Q); cost += c; out[n] = a; print(n, json.dumps(a))
    z = im.crop((0, 0, int(W * .3), Hh)); z = z.resize((z.width * 2, z.height * 2))
    a, c = haiku(jpg(z, 88), 'Zoom on the LEFT side of the same scene. ' + Q); cost += c; out[n + '-zoom'] = a; print(n, 'zoom', json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check19.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
