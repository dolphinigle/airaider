"""Rooms with a mood of their own (the designer: "torture chamber atmosphere should be a lot scarier not fun like that"): the mood and its light replace "the things in the room are colourful" and the tier's praise; the fort picture gives only its stone and timber (f1) or is left out (f2).
  python3 mood.py -> prompts/rooms/<slug>-T#g1|g2.txt"""
import room as R
ROOM = {
 'tavern-T3': ('tavern', "an old alehouse, its back wall stacked with ale casks, row over row, to the very top edge of the picture. Trestle tables and benches crowd in front of them, covered in tankards, bottles and spilled ale, beside a great roaring hearth. At the left, nearest the viewer, stands the bar: a stout, scarred wooden counter as wide as a third of the picture, hip high to a person, with floor behind it",
   "Rowdy, smoky and snug, late at night. The great fire and many candles light the whole room in warm gold and orange, and everything in it is plain to see, worn by years of drinking and brawling.", 'grey stone and dark oak', 'The one at the left is the barkeep, who stands behind the bar and shows over it from the waist up. '),
 'torture-chamber-T4': ('torture chamber', "a deep dungeon vault. A rack with ropes and rollers, a spiked iron coffin standing open, an iron cage on a chain and a wall of hooks, tongs and blades stand along the back, around a pit of glowing coals",
   "Dread. This room exists to break whoever is dragged into it. The coals blaze and light the whole room in fierce red and orange against cold blue-green stone, so that every cruel thing in it is plain to see. The iron is rusted, the walls stained and scarred.", 'blue-green stone and rusted iron', ''),
 'handlers-hall-T3': ('slave broker\'s hall', "a bare stone hall where captives are sold. Along the back, empty barred cells, iron posts with rings to chain a captive to, rows of shackles and collars on the wall, and at the right the broker's desk with a ledger and coin scales",
   "Cold and heartless: people are goods here. Clear, cold daylight from a high barred window falls over the whole room, on blue-grey stone and rust-red iron, and everything in it is plain to see. Nothing in it is for comfort.", 'grey stone and iron', '')}
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in vibrant colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. The whole room is brightly and clearly lit, its colours strong and clean. No text, letters or numbers anywhere.\n'
A = """The {name} in a fantasy mercenary company's fort: {what}.

Mood: {mood}

The empty scenery of a side-view game, seen straight on, as if the front wall were taken away. Walls and tall furniture run on up out of the picture. The room's own floor, level and dry, fills the bottom to its very edge, open across the whole front.

{ref} a measure: a blank screen with five of the company's people standing in a line. Build the room to their scale, so that each of them could stand on its floor exactly there, at exactly that size. {who}Leave the people themselves out: the room is empty. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

"""
for s, (n, w, m, stone, who) in ROOM.items():
    for v, ref in (('g1', f"The first attached picture is the fort: take only its {stone.split(' and ')[0].split()[-1]} and timber work from it, nothing of its light, its colours or its decorations. The second is only"), ('g2', f"The room is built of {stone}. The attached picture is only")):
        (R.H/f'prompts/rooms/{s}{v}.txt').write_text(A.format(name=n, what=w, mood=m, ref=ref, who=who)+STYLE)
