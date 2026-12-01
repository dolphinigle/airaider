"""E-0428 on Haiku: per-tier stairs and pillars (medium), and the re-cut panorama strips."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
def ask(k, im, q):
    global cost
    a, c = haiku(jpg(im), q); cost += c; out[k] = a; print(k, json.dumps(a))
for p in ('above', 'below'):
    st = [Image.open(f'{C}/stairs6-{p}-{k}.png') for k in range(1, 7)]
    ask(f'stairs-{p}', grid(st, [f'T{k}' for k in range(1, 7)], W=320, cols=3, bg=(200, 60, 200)), f'Six cut-out staircases T1-T6 for a 2D side-view game ({p} ground), meant to be the same staircase at six upgrade tiers (rough to rich), on magenta. JSON: {{"same_shape_and_angle": 0-10, "tiers_rise_in_richness": 0-10, "side_view": true/false, "whole_and_clean_edges": true/false, "open_or_solid_underneath": "open/solid/mixed", "weakest_step": "...", "notes": "short"}}')
    pl = [Image.open(f'{C}/pillars6-{p}-{k}.png') for k in range(1, 7)]
    ask(f'pillars-{p}', grid(pl, [f'T{k}' for k in range(1, 7)], W=120, cols=6, bg=(200, 60, 200)), f'Six cut-out pillars T1-T6 for a 2D side-view game ({p} ground): each stands between two rooms; the same pillar at six upgrade tiers (rough to rich), on magenta. JSON: {{"same_outline": 0-10, "tiers_rise_in_richness": 0-10, "front_on_flat": true/false, "whole_and_clean_edges": true/false, "reads_as_a_wall_post_between_rooms": 0-10, "notes": "short"}}')
pa = [Image.open(f'{C}/pano-s{k}.webp') for k in range(1, 5)]
ask('pano-cut', grid(pa, ['spring', 'summer', 'autumn', 'winter'], W=1400, cols=1, bg=(120, 180, 235)), 'Four cut strips of one landscape (spring, summer, autumn, winter), sky cut out (shown blue). Check the CUT only. JSON: {"each_strip_one_season_only": [4 booleans] (no band of another season at its top or bottom), "bottoms_aligned": true/false, "anything_cut_off": "peaks or land cut at the top or bottom, which strip", "notes": "short"}')
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check6.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
