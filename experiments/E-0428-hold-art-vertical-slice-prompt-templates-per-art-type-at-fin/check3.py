"""E-0428 on Haiku: the panorama re-roll (r2) against round 1 (r1) and E-0426's, blind, at full-resolution crops beside a room crop."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
old = os.path.join(H, '..', 'E-0426-side-on-hold-room-art-trial', 'cut', 'pano4-s2.webp')
room = Image.open(f'{C}/room-kitchen-t2.png').crop((300, 150, 1100, 650))
crops = {k: Image.open(p).crop((1400, 0, 2200, 500)) for k, p in (('r2', f'{C}/pano-s2.webp'), ('r1', f'{C}/pano-r1-s2.webp'), ('e0426', old))}
order = ['r1', 'e0426', 'r2']   # blind letters
im = grid([room] + [crops[k] for k in order], ['R room (the style to match)', 'A', 'B', 'C'], W=640, cols=2, bg=(120, 180, 235))
a, c = haiku(jpg(im), 'R is a full-size crop of a finished room from a 2D game. A, B and C are full-size crops of three candidate backdrop landscapes (summer; sky shown blue). Which backdrop matches R\'s art style best: outlines, flat colour blocks, cel shading, palette? JSON: {"A": 0-10, "B": 0-10, "C": 0-10, "best": "A" or "B" or "C", "calm_behind_buildings": {"A": 0-10, "B": 0-10, "C": 0-10}, "why": "short"}')
cost += c; a['_key'] = dict(zip('ABC', order)); out['blind'] = a; print(json.dumps(a))
pa = [Image.open(f'{C}/pano-s{k}.webp') for k in range(1, 5)]
a, c = haiku(jpg(grid(pa, ['spring', 'summer', 'autumn', 'winter'], W=1400, cols=1, bg=(120, 180, 235))), 'Four strips of one distant landscape (spring, summer, autumn, winter) for the backdrop of a 2D side-view game; the sky is cut out (shown blue). JSON: {"same_land_all_four": 0-10, "seasons_read": [4 scores 0-10], "sky_cut_clean": 0-10, "bottom_edge_flat_and_unbroken": 0-10, "calm_enough_behind_buildings": 0-10, "lineart_cel_style": 0-10, "notes": "short"}')
cost += c; out['pano_r2'] = a; print(json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check3.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
