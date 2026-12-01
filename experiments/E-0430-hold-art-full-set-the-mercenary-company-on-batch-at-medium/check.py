"""E-0430 on Haiku (D-1103 point 807; mercs' rooms are always seen, so every sheet is checked): E-0428 check1's question per room
   sheet, plus one read per chibi sheet, panorama, decoration sheet and the empty slots. Results accumulate in out-check.json
   (a sheet already read is skipped; pass ids to re-read). A sheet FAILS (a re-roll candidate) when same_room < 7,
   final_game_quality < 7, any_text_or_people, or not floor_to_bottom (rooms); the others by their own scores.
   python3 check.py [id ...]     READS=n parallel (default 4)"""
import json, os, sys, glob
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin'))
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); OUT = os.path.join(H, 'out-check.json')
HOLD = '/home/irvan/airaider-assets/hold'
res = json.load(open(OUT)) if os.path.exists(OUT) else {}
ROWS = json.load(open(os.path.join(H, 'rows.json')))   # id -> {room, cloth} (written by full.mjs rows)
QROOM = 'Six cut panels T1-T6: one game room ({room}) at six upgrade tiers, for a 2D side-view base-building game; the yellow T1-T6 labels are ours, not part of the art. Tiers 1-5 matter most. JSON: {{"same_room": 0-10, "each_tier_looks_good": [6 scores 0-10], "neighbour_steps_distinct": {{"1-2": 0-10, "2-3": 0-10, "3-4": 0-10, "4-5": 0-10, "5-6": 0-10}}, "room_colour_kept": 0-10 ({cloth} cloth in every tier), "windows": "what the windows show, if any", "floor_to_bottom": true/false, "any_text_or_people": true/false, "anything_cruel_or_grim": true/false, "final_game_quality": 0-10, "notes": "short"}}'
QCHIBI = 'Six square icons T1-T6 of one game room ({room}) at six upgrade tiers, for buttons in a cute base-building game; the yellow T1-T6 labels are ours, not part of the art. JSON: {{"reads_as_the_room": 0-10, "same_piece_every_tier": 0-10, "tiers_distinct": 0-10, "any_text_badges_or_faces": true/false, "quality": 0-10, "notes": "short"}}'
QPANO = 'Four strips S1-S4: one distant landscape ({room}) in spring, summer, autumn and winter, drawn behind a side-view game base; the sky is transparent, shown here as flat pale blue; the yellow S1-S4 labels are ours, not part of the art. JSON: {{"each_strip_its_season": [4 scores 0-10], "same_land_every_strip": 0-10, "cel_style_dark_outlines": 0-10, "flat_bottom_edge": 0-10, "anything_in_the_sky": "short", "any_text_people_or_animals": true/false, "quality": 0-10, "notes": "short"}}'
QDECOR = 'Twelve cut-out decorations (trophies a player places in a fantasy base), numbered. JSON: {"each_whole_and_clean": [12 scores 0-10], "any_text": true/false, "any_people": true/false, "readable_small": 0-10, "notes": "short: name any broken or merged object by number"}'
QOPEN = 'Two empty room slots for a side-view base-building game: top, an empty timber frame above ground (sky cut out, shown dark); bottom, an empty dug room below ground. JSON: {"top_reads_empty_frame": 0-10, "bottom_reads_empty_dug_room": 0-10, "not_a_finished_room": 0-10, "floor_to_bottom": true/false, "quality": 0-10, "notes": "short"}'

def read(n):
    try: return read1(n)
    except Exception as e: print('ERR', n, e); return n, None, 0

def read1(n):
    kind = n.split('-')[0]; meta = ROWS.get(n, {})
    if kind == 'room':
        ims = [Image.open(f'{C}/{n}-t{t}.jpg') for t in range(1, 7)]
        a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), QROOM.format(**meta))
        a['fail'] = a.get('same_room', 0) < 7 or a.get('final_game_quality', 0) < 7 or bool(a.get('any_text_or_people')) or not a.get('floor_to_bottom', True) or bool(a.get('anything_cruel_or_grim'))
    elif kind == 'chibi':
        ims = [Image.open(f'{C}/{n}-t{t}.jpg') for t in range(1, 7)]
        a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=300, cols=3)), QCHIBI.format(**meta))
        a['fail'] = a.get('reads_as_the_room', 0) < 7 or a.get('quality', 0) < 6 or bool(a.get('any_text_badges_or_faces'))
    elif kind == 'pano':
        ims = []
        for k in range(1, 5):
            s = Image.open(f'{HOLD}/pano/{n[5:]}-s{k}.webp').convert('RGBA'); bg = Image.new('RGBA', s.size, (170, 210, 240, 255)); bg.alpha_composite(s); ims.append(bg)
        a, c = haiku(jpg(grid(ims, [f'S{k}' for k in range(1, 5)], W=1400, cols=1)), QPANO.format(**meta))
        a['fail'] = a.get('same_land_every_strip', 0) < 6 or a.get('quality', 0) < 6 or bool(a.get('any_text_people_or_animals'))
    elif kind == 'decor':
        b = (int(n.split('-')[1]) - 1) * 12
        ims = [Image.open(f'{HOLD}/decor/decor-{b + j}.webp') for j in range(1, 13) if os.path.exists(f'{HOLD}/decor/decor-{b + j}.webp')]
        a, c = haiku(jpg(grid(ims, [str(j) for j in range(1, len(ims) + 1)], W=300, cols=4, bg=(90, 90, 90))), QDECOR)
        a['fail'] = len(ims) < 12 or bool(a.get('any_text')) or bool(a.get('any_people')) or min(a.get('each_whole_and_clean', [0])) < 5
    elif kind == 'open':
        ims = [Image.open(f'{C}/open-{k}.jpg') for k in ('above', 'below')]
        a, c = haiku(jpg(grid(ims, ['top', 'bottom'], W=900, cols=1)), QOPEN)
        a['fail'] = a.get('quality', 0) < 6 or a.get('not_a_finished_room', 0) < 7
    else: return n, None, 0
    return n, a, c

ids = sys.argv[1:] or sorted(f[:-4] for f in os.listdir(os.path.join(H, 'raw')) if f.endswith('.png') and f[:-4] not in res)
cost = 0
with ThreadPoolExecutor(int(os.environ.get('READS', 4))) as ex:
    for n, a, c in ex.map(read, ids):
        if a is None: continue
        res[n] = a; cost += c; json.dump(res, open(OUT, 'w'), indent=1)
        print(('FAIL ' if a['fail'] else 'ok   ') + n, json.dumps({k: v for k, v in a.items() if k != 'notes'})[:220])
fails = sorted(k for k, v in res.items() if v.get('fail'))
print('read', len(ids), 'haiku $', round(cost, 4), '| fails', len(fails), fails)
