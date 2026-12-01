"""E-0428 round 6 on Haiku: the end pieces (edges, 4 rows x 6 tiers) and the dirt walk (4 seasons), alone and against their strips."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
def chk(im, bg=(150, 190, 220)):
    b = Image.new('RGBA', im.size, bg + (255,)); b.alpha_composite(im.convert('RGBA')); return b
rows = ['roof corner pier', 'upper-floor walkway end with a bracket under it', 'ground-floor walkway end with a flush threshold', 'below-ground walkway end set into rock']
for r in range(4):
    ims = [chk(Image.open(f'{C}/edges-{r*6+t}.png')) for t in range(1, 7)]
    a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=300, cols=6)), f'Six cut-out game pieces T1-T6 (on a plain blue backdrop): each should be the LEFT end piece of a long strip in a 2D side-view base game: a {rows[r]}, at six upgrade tiers, plainest to richest. JSON: {{"each_reads_as_that_piece": [6 scores 0-10], "right_side_straight_edge": [6 true/false], "richer_by_tier": 0-10, "same_shape_family": 0-10, "a_long_strip_instead_of_an_end_piece": [6 true/false], "notes": "short"}}'); cost += c; out[f'row{r+1}'] = a; print('row', r + 1, json.dumps(a))
# in context: each end piece over its strip's left end (tiers 2 and 5)
for t in (2, 5):
    tiles = []
    for strip, r, hgt in ((f'roof6-{t}', 0, 46), (f'corridor6-above-{t}', 1, 60), (f'corridor6-above-{t}', 2, 60), (f'corridor6-below-{t}', 3, 60)):
        s = Image.open(f'{C}/{strip}.png').convert('RGBA'); s = s.resize((int(s.width * hgt / s.height), hgt)).crop((0, 0, 420, hgt))
        e = Image.open(f'{C}/edges-{r*6+t}.png').convert('RGBA'); eh = {0: 58, 1: 110, 2: 66, 3: 72}[r]; e = e.resize((max(1, int(e.width * eh / e.height)), eh))
        cv = Image.new('RGBA', (480, 130), (150, 190, 220, 255)); cv.alpha_composite(s, (40, 10)); cv.alpha_composite(e, (40 - e.width // 2, 10 + hgt - (hgt if r != 1 else hgt) if False else 6)); tiles.append(cv)
    a, c = haiku(jpg(grid(tiles, ['roof', 'upper walkway', 'ground walkway', 'below walkway'], W=480, cols=2)), f'Tier {t}. Each panel: a long game strip (roof or walkway) with an end piece placed over its left end. JSON: {{"end_piece_matches_strip_material": [4 scores 0-10], "looks_finished_not_cut": [4 scores 0-10], "notes": "short"}}'); cost += c; out[f'ctx-t{t}'] = a; print('ctx', t, json.dumps(a))
ims = [chk(Image.open(f'{C}/dirtwalk-{k}.png')) for k in range(1, 5)] + [chk(Image.open(f'{C}/corridor6-above-2.png'))]
a, c = haiku(jpg(grid(ims, ['Spring', 'Summer', 'Autumn', 'Winter', 'walkway (reference)'], W=900, cols=1)), 'Four strips should be a dirt path outside a building in a 2D side-view game, in four seasons, seen like the bottom reference walkway strip (walking surface on top, front edge below). JSON: {"reads_as_dirt_path": [4 scores 0-10], "season_reads": [4 scores 0-10], "same_view_as_reference": 0-10, "any_wood_or_stone_planks": true/false, "same_style_as_reference": 0-10, "notes": "short"}'); cost += c; out['dirtwalk'] = a; print('dirtwalk', json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check18.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
