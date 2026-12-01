"""E-0428 on Haiku (point 807): the re-rolled Dormitory, the empty slots, the chibi icons, decorations, stairs, panorama, and one
   side-by-side of every type for one art style."""
import json, os
from haiku import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
def ask(k, im, q):
    global cost
    a, c = haiku(jpg(im), q); cost += c; out[k] = a; print(k, json.dumps(a))
ims = [Image.open(f'{C}/room-dormitory-t{t}.png') for t in range(1, 7)]
ask('room-dormitory', grid(ims, [f'T{t}' for t in range(1, 7)], W=560, cols=3), 'Six cut panels T1-T6: one game room (a Dormitory of four beds, above ground) at six upgrade tiers. JSON: {"same_room": 0-10, "each_tier_looks_good": [6 scores 0-10], "neighbour_steps_distinct": {"1-2": 0-10, "2-3": 0-10, "3-4": 0-10, "4-5": 0-10, "5-6": 0-10}, "beds_counted_per_tier": [6 numbers], "windows": "what they show", "floor_to_bottom": true/false, "any_text_or_people": true/false, "final_game_quality": 0-10, "notes": "short"}')
op = [Image.open(f'{C}/open-t{t}.png') for t in (1, 2)]; ref = [Image.open(f'{C}/room-kitchen-t1.png'), Image.open(f'{C}/room-smithy-t1.jpg')]
ask('open', grid([op[0], ref[0], op[1], ref[1]], ['A empty slot above', 'B Kitchen tier 1', 'C empty slot below', 'D Smithy tier 1'], W=640, cols=2, bg=(200, 60, 200)),
    'A 2D side-view base-building game. A is an above-ground room slot the player paid to open but has not filled (a new timber foundation; magenta shows where it is transparent). C is a dug but empty underground slot. B and D are finished tier 1 rooms for comparison. JSON: {"A_reads_as_empty_built_frame": 0-10, "C_reads_as_empty_dug_room": 0-10, "A_clearly_not_a_finished_room": 0-10, "C_clearly_different_from_D": 0-10, "same_art_style_as_B_D": 0-10, "floor_to_bottom": [A true/false, C true/false], "background_behind_A": "what shows behind the frame", "notes": "short"}')
for b, room in (('kitchen', 'Kitchen'), ('dormitory', 'Dormitory'), ('smithy', 'Smithy')):
    ch = [Image.open(f'{C}/chibi-{b}-t{t}.jpg') for t in range(1, 7)]
    ask(f'chibi-{b}', grid(ch, [str(t) for t in range(1, 7)], W=300, cols=6), f'Six square chibi icons 1-6: a {room} at upgrade tiers 1-6, used small on game buttons and behind job cards. JSON: {{"reads_as_{b}": 0-10, "same_room_across_tiers": 0-10, "tiers_distinct": 0-10, "weakest_step": "...", "cute": 0-10, "clean_square_cuts": true/false, "any_text": true/false, "notes": "short"}}')
dec = [Image.open(f'{C}/decor-{k}.png') for k in range(1, 13)]
ask('decor', grid(dec, [str(k) for k in range(1, 13)], W=300, cols=4, bg=(200, 60, 200)), 'Twelve cut-out trophy decorations for a 2D game shown on magenta. Expected in order: 1 gilded trophy cup on plinth, 2 dragon skull on stand, 3 marble bust on column, 4 potted palm in blue pot, 5 weapon rack (greatsword, halberd, shield), 6 stone fountain with lion spout, 7 brass telescope on tripod, 8 stuffed bear standing, 9 globe on brass stand, 10 tall iron candelabra, 11 parrot in a domed brass cage on a stand, 12 torn black banner with white skull. JSON: {"matches": [12 booleans], "whole": true/false, "clean_edges": true/false (no leftover background, halo or shadow smear), "front_on": true/false, "any_text": true/false, "looks_final_quality": 0-10, "notes": "short"}')
st = [Image.open(f'{C}/stairs-{k}.png') for k in (1, 2)]
ask('stairs', grid(st, ['1 wood', '2 stone'], W=500, bg=(200, 60, 200)), 'Two cut-out staircases for a 2D side-view game, on magenta. JSON: {"side_view": true/false, "rises_left_to_right": [true/false, true/false], "angle_deg": [about, about], "whole": true/false, "clean_edges": true/false, "open_underneath": [true/false, true/false], "walkable_look": 0-10, "notes": "short"}')
pa = [Image.open(f'{C}/pano-s{k}.webp') for k in range(1, 5)]
ask('pano', grid(pa, ['spring', 'summer', 'autumn', 'winter'], W=1400, cols=1, bg=(120, 180, 235)), 'Four strips of one distant landscape (spring, summer, autumn, winter) for the backdrop of a 2D side-view game; the sky is cut out (shown here as plain blue). JSON: {"same_land_all_four": 0-10, "seasons_read": [4 scores 0-10], "sky_cut_clean": 0-10, "bottom_edge_flat_and_unbroken": 0-10, "calm_enough_behind_buildings": 0-10, "lineart_cel_style": 0-10 (crisp outlines and flat cel colour, like a modern anime mobile game), "notes": "short"}')
# one art style: a crop of each type side by side
k2 = Image.open(f'{C}/room-kitchen-t2.png'); s3 = Image.open(f'{C}/room-smithy-t3.jpg'); d2 = Image.open(f'{C}/room-dormitory-t4.png')
ask('one_style', grid([k2, s3, d2, op[0], dec[2], st[0], pa[1].crop((0, 0, 1900, 506))], ['1 room', '2 room', '3 room', '4 empty slot', '5 decoration', '6 stairs', '7 backdrop'], W=520, cols=4, bg=(120, 180, 235)),
    'Seven pieces of art meant for ONE 2D game: three rooms, an empty building slot, a decoration, a staircase and the distant backdrop landscape. JSON: {"one_art_style": 0-10, "odd_one_out": "which number, if any, and why", "lineart_consistent": 0-10, "palette_consistent": 0-10, "notes": "short"}')
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check2.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
