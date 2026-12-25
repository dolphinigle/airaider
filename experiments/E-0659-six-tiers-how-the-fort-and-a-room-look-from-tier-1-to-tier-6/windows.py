"""Round 13 (pt 2390): windows that suit their room. One idea a kind of room (W), the same at every tier, in the tier's own materials (M). Each is an edit of the tier's own final.  python3 windows.py -> prompts/final/fort-T#w.txt"""
import pathlib; H = pathlib.Path(__file__).resolve().parent
W = {
 'garden': ('Garden or Greenhouse', 'the whole back wall is one great window from floor to roof and side to side, the green land behind it in full view'),
 'throne': ('Throne Room', 'one great round window high up behind the seat, nothing else'),
 'war': ('War Room', 'one wide, shallow bay window that bulges outward, looking far over the land, with a sill to lean on'),
 'dorm': ('Dormitory and bedrooms', 'one small, low window beside a bed, half closed for sleeping'),
 'alch': ('Alchemy Lab', 'one small round window, propped open to let the fumes out, bottles on its sill'),
 'train': ('Training Ground', 'the back is wide open to fresh air and sky between two posts, with a rail and no glass'),
 'shrine': ('Shrine', 'one single, very narrow, very tall slit of deep blue glass behind the idol'),
 'kitchen': ('Kitchen', 'one small square hatch above the work table, its flap propped up, steam drifting out'),
 'mess': ('Mess Hall or feast hall', 'one long, low band of many small panes running along the wall above the benches'),
 'library': ('Library', 'bookshelves cover the wall; one thin window is squeezed between two bookcases with a cushioned reading seat in it'),
 'tailor': ('Tailor', 'one big, plain, square window right beside the loom, for good light to sew by'),
 'laundry': ('Laundry', 'a wide open doorway to a drying yard, sheets blowing on lines outside'),
 'tavern': ('Tavern', 'two small, squat windows of thick, amber bottle glass one cannot see through'),
 'smithy': ('Smithy', 'no window: a bare, sooty wall with hung tools and a broad chimney hood'),
 'work': ('Workshop', 'a big double door standing open on a yard with stacked timber'),
 'ware': ('Warehouse', 'no window: a bare wall behind the stacks, only one small barred vent high up'),
 'arms': ('Arsenal or armoury', 'no window: a bare wall full of weapons, only two arrow slits'),
 'museum': ('Museum or gallery', 'a row of small windows high up, just under the roof, over a bare wall for the art'),
 'office': ('Office', 'one tall, narrow window beside the desk'),
 'lounge': ('Lounge', 'a pair of glass doors open on a small balcony'),
 'stable': ('Stable', 'a half door, its upper half open on a meadow'),
 'magic': ('Summoning room', 'no window: a bare wall lit only by the magic'),
 'star': ('Observatory', 'stays as it is, open to the night sky')}
M = {1: ('log fort', 'rough openings in the logs with plank flaps and shutters, no glass; the squat tavern windows are of oiled hide', 'war kitchen dorm work train tavern smithy laundry ware', ''),
 2: ('castle', 'plain wooden frames and shutters, small cheap panes', 'dorm war kitchen library mess train tailor tavern smithy laundry work', 'One more change: the short figure in a blue cape in the Library is a stocky dwarf man with a big, full brown beard, a broad chest and a grown man\'s face.\n\n'),
 3: ('castle', 'grey stone surrounds and leaded glass', 'war dorm alch train shrine kitchen mess library tailor laundry tavern smithy work', ''),
 4: ('castle', 'carved, dark polished hardwood frames and clear glass, no gold', 'war dorm alch train shrine kitchen mess library museum tailor laundry tavern arms smithy garden', ''),
 5: ('palace', 'slim gold frames and clear glass, the throne room\'s round window of coloured glass', 'throne war office star garden library mess arms train dorm lounge smithy kitchen laundry', ''),
 6: ('palace', 'silver frames and clear, pale-blue crystal', 'throne magic star office library alch mess garden train dorm smithy kitchen laundry stable', '')}
for n, (b, m, rooms, x) in M.items():
    L = '\n'.join(f'- {W[r][0]}: {W[r][1]}.' for r in rooms.split())
    (H/f'prompts/final/fort-T{n}w.txt').write_text(f"Edit the attached picture of a game's {b}, cut open and seen from the side. Change only the windows in the rooms above the ground. Now they are nearly all alike; make them natural, as if builders had thought about what each room is for. Take the old windows out and close their holes with the room's own wall, then give each room what suits it, by what stands in it:\n\n{L}\n\nAny other room above the ground has one simple window in a size and place of its own. All are made of this tier's materials: {m}. Neighbouring rooms differ plainly in the shape, size, height and place of their windows, and some walls stay bare. On the outer walls and towers there are only a few small windows, unevenly placed. Behind them all lies the same land, sky and daylight as now.\n\n{x}Everything else stays exactly as it is: the shape and materials of the {b}, the roofs, the Gate and its road, the Farm, the rooms and what stands in them, the people, the basements, which have no windows, the light and the drawing style. Clean, sharp, finished detail everywhere. No text or letters.\n")
FIX = "Edit the attached picture of a game's castle, cut open and seen from the side. Change only {x} Everything else stays exactly as it is, in every detail: the castle, every window, the roofs, the Gate and its road, the Farm, the rooms, all other people, the basements, the land, the light and the drawing style.\n"
(H/'prompts/final/fort-T3x.txt').write_text(FIX.format(x='two small things. The metal cross hanging on the stone wall of the War Room at the top, beside the lantern and the blue banner, is a round wooden shield with a stag\'s head instead. The brown-haired woman in the Mess Hall wears a green dress with sleeves and a high neckline, fully covering her chest.'))
(H/'prompts/final/fort-T4x.txt').write_text(FIX.format(x='one small thing. Every prisoner in the Prison cells below the ground is a grown man with a full, thick beard, and wears a plain sleeveless linen tunic that covers his chest.'))
