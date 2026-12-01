"""Round 6 on Haiku: the battle-size six-tier sheet, the chibi tiles against the full rooms, the vampire Crypt's six tiers."""
import json, os
from check4 import haiku, jpg, grid
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut'); out = {}; cost = 0
SIX = 'JSON: {"same_room": 0-10, "tiers_distinct": 0-10, "weakest_step": "which neighbouring tiers look most alike", "t5_t6_clearly_better_than_t4": 0-10, "t5_t6_look_good": 0-10, "floor_to_bottom": true/false (all six), "clean_cuts": true/false, "detail_quality": 0-10, "notes": "short"}'
ims = [Image.open(f'{C}/six16-kitchen-t{t}.png') for t in range(1, 7)]
a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=560, cols=3)), 'Six cut panels T1-T6 (16:9 each): one game room at six upgrade tiers, meant to grow richer each tier. ' + SIX); cost += c; out['six16'] = a; print('six16', a)
# battle display: both versions of tier 2 stretched to the battle stage's 1824 width, a centre crop at that scale, A/B
def at_battle(im):
    im = im.convert('RGB'); s = 1824 / im.width; im = im.resize((1824, int(im.height * s)), Image.LANCZOS); return im.crop((612, 200, 1212, 650))
x = at_battle(Image.open(f'{C}/six16-kitchen-t2.png')); y = at_battle(Image.open(f'{C}/six-kitchen-t2.jpg'))
a, c = haiku(jpg(grid([x, y], ['A', 'B'], W=600)), 'Two crops A and B, each from a game room picture scaled up to a 1824-pixel-wide battle screen. Judge only sharpness and clean detail at this size. JSON: {"A": 0-10, "B": 0-10, "better": "A" or "B" or "same", "why": "short"}'); cost += c; a['A_is'] = 'six16 (1525 wide)'; out['battle_sharpness_t2'] = a; print('battle', a)
names = ['Library', 'Guild Hall', 'Dormitory', 'Kitchen', 'Tavern', 'Smithy', 'Mine', 'Prison']
full = ['library2-above-t2', 'views-guildhall-t3', 'views-dormitory-t2', 'views-kitchen-t2', 'tavern-above-t3', 'views-smithy-t3', 'mine-below-t2', 'prison2-below-t2']
ch = [Image.open(f'{C}/chibi8-t{t}.jpg') for t in range(1, 9)]
a, c = haiku(jpg(grid(ch, [f'{i + 1}' for i in range(8)], W=380, cols=4)), 'Eight chibi room tiles for a game\'s simple map view. Expected in order: ' + ', '.join(f'{i + 1} {n}' for i, n in enumerate(names)) + '. JSON: {"recognisable": [8 booleans, each tile reads as its named room], "cute_0_10": n, "readable_small_0_10": n (would it read at 190 px wide), "consistent_set_0_10": n, "notes": "short"}'); cost += c; out['chibi_set'] = a; print('chibi', a)
pairs = []; 
for i in range(8): pairs += [Image.open(f'{C}/{full[i]}.jpg').resize((380, 285)), ch[i].resize((380, 285))]
a, c = haiku(jpg(grid(pairs, [f'{names[i // 2]} {"full" if i % 2 == 0 else "chibi"}' for i in range(16)], W=380, cols=4)), 'Pairs of the same game room: its full painted picture and its chibi tile, side by side in each row (two pairs a row). JSON: {"same_room_scores": [8 numbers 0-10, one per pair, in order Library, Guild Hall, Dormitory, Kitchen, Tavern, Smithy, Mine, Prison], "notes": "short"}'); cost += c; out['chibi_vs_full'] = a; print('pairs', a)
ims = [Image.open(f'{C}/six-vcrypt-t{t}.jpg') for t in range(1, 7)]
a, c = haiku(jpg(grid(ims, [f'T{t}' for t in range(1, 7)], W=520, cols=3)), 'Six cut panels T1-T6: a vampire company\'s crypt (where vampires sleep in coffins) at six upgrade tiers. Also "vampire_feel": 0-10. ' + SIX); cost += c; out['vcrypt'] = a; print('vcrypt', a)
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check7.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
