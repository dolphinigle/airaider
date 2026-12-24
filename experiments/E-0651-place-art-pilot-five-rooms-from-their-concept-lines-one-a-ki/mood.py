"""Rooms with a mood of their own (the designer: "torture chamber atmosphere should be a lot scarier not fun like that"): the mood and its light replace "the things in the room are colourful" and the tier's praise; the fort picture gives only its stone and timber (f1) or is left out (f2).
  python3 mood.py -> prompts/rooms/<slug>-T#f1|f2.txt"""
import room as R
ROOM = {
 'tavern-T3': ('tavern', "an old alehouse, its back wall stacked with ale casks, row over row, to the very top edge of the picture. Trestle tables and benches crowd in front of them, covered in tankards, bottles and spilled ale, beside a great roaring hearth. At the left, nearest the viewer, stands the bar: a stout, scarred wooden counter as wide as a third of the picture, hip high to a person, with floor behind it",
   "Rowdy, smoky and snug, late at night. The fire and a few candles are the only light: deep amber near them, warm brown shadow everywhere else. Everything is worn by years of drinking and brawling.", 'grey stone and dark oak', 'The one at the left is the barkeep, who stands behind the bar and shows over it from the waist up. '),
 'torture-chamber-T4': ('torture chamber', "a deep dungeon vault. A rack with ropes and rollers, a spiked iron coffin standing open, an iron cage on a chain and a wall of hooks, tongs and blades stand along the back, around a pit of glowing coals",
   "Dread. This room exists to break whoever is dragged into it. Darkness swallows most of it; the only light is the red glow of the coals, which throws long shadows of the chains and spikes up the wall. The stone is black with soot and damp, the iron rusted.", 'black stone and iron', ''),
 'handlers-hall-T3': ('slave broker\'s hall', "a bare stone hall where captives are sold. Along the back, barred cells with only darkness inside, iron posts with rings to chain a captive to, rows of shackles and collars on the wall, and at the right the broker's desk with a ledger and coin scales",
   "Cold and heartless: people are goods here. A little pale grey light falls from one small barred window high up; one lamp burns at the desk; the rest is gloom. Bare stone and iron, with nothing for comfort.", 'grey stone and iron', '')}
STYLE = 'Style: Richly detailed Japanese mobile RPG anime art in deep, rich colour. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows. The light and the colours carry the mood. No text, letters or numbers anywhere.\n'
A = """The {name} in a fantasy mercenary company's fort: {what}.

Mood: {mood}

The empty scenery of a side-view game, seen straight on, as if the front wall were taken away. Walls and tall furniture run on up out of the picture. The room's own floor, level and dry, fills the bottom to its very edge, open across the whole front.

{ref} a measure: a blank screen with five of the company's people standing in a line. Build the room to their scale, so that each of them could stand on its floor exactly there, at exactly that size. {who}Leave the people themselves out: the room is empty. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

"""
for s, (n, w, m, stone, who) in ROOM.items():
    for v, ref in (('f1', f"The first attached picture is the fort: take only its {stone.split(' and ')[0].split()[-1]} and timber work from it, nothing of its light, its colours or its decorations. The second is only"), ('f2', f"The room is built of {stone}. The attached picture is only")):
        (R.H/f'prompts/rooms/{s}{v}.txt').write_text(A.format(name=n, what=w, mood=m, ref=ref, who=who)+STYLE)
