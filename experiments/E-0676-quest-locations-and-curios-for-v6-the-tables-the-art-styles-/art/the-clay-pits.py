# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Edge of grey pits": "A bare grey plain with huge stepped clay pits, and wooden cranes standing at their edges as far as the eye can see. Ladders, carts and puddles.",
"Deep clay pit": "The bottom of a deep round pit, its wet grey clay walls full of spade marks and long ladders. Wooden buckets on ropes, spades and milky puddles.",
"Field of clay men": "Endless straight rows of half-made clay men, standing out to dry, many still without a head. Wooden props, wet cloths and cracked grey ground.",
"Golem workshop": ("A long timber workshop with giant clay arms and legs hanging from its beams, and one unfinished golem as high as the roof. Ladders, tubs of clay and wooden tools.", "oil lamps on the beams"),
"Snake-shaped kiln": "One endless brick kiln winding up a slope like a giant snake, smoke coming out of the holes along its back. Small iron doors, stacked firewood and broken pots.",
"Pond of melted men": "A shallow grey pond full of failed clay men, melted into soft lumps, with sagging heads and arms. Milky water, wooden stakes and slippery banks.",
"Clay washing channels": "Long wooden channels on stilts, crossing each other, with milky grey water running through them. Dripping joints, sieves and settling tubs full of clay.",
"Clay diggers' huts": "Round mud huts covered all over with handprints, with grey washing on the lines between them. Clay pots, spades and small bread ovens.",
"Glaze painting shed": "An open wooden shed with tubs of blue, green and red glaze, its back wall splashed with every colour. Long brushes, dripping ladles and shelves of glazed pots.",
"Great wheel crane": "An enormous wooden crane with a wheel for walking in, a wet block of clay as big as a hut on its rope. Heavy beams, pulleys and grey pits.",
"Unfinished clay giant": "A giant of wet grey clay sitting in a pit up to his waist, with scaffolds around his shoulders and no eyes in his face yet. Ladders, ropes and clay buckets.",
"Inside the great kiln": ("The inside of a brick kiln as big as a cathedral, its walls glowing orange, with red clay golems in all its niches. High arches, iron racks and heaps of embers.", "the orange glow of the hot bricks"),
}
C = {
"Clay full of coins": ("A big lump of wet grey clay on a low table, gold coins sticking out of it all over.", "Only a small flat piece of clay is left on the table, without a coin in it.", .9),
"Box under clay foot": ("A heavy, lifeless clay golem with a blank forehead, standing with one foot on a small locked box.", "The clay golem stands there a little crooked, with nothing under its foot but a square dent.", 1.6),
"Scout in the clay": ("A woman in a scout's green cloak, stuck up to her knees in a heap of wet grey clay, stretching both arms out for help.", "She stands barefoot beside the heap of clay and laughs, her boots still stuck in it.", None),
"Golem soldier sculptor": ("A wickedly grinning elf man with both hands deep in wet clay, shaping a big golem soldier with spiked fists and a cruel face.", "He stands beside the golem soldier and pouts, a rope around his arms, both hands stuck in one hard lump of clay.", 1.4),
"Golem with glowing core": ("A broken clay golem sitting lifeless on the ground, a big blue crystal glittering and glowing in the open hole in its chest.", "The clay golem sits there with a dark, empty hole in its chest.", 1.2),
"Pallet of blue bowls": ("A wooden pallet full of shiny new blue bowls, plates and jugs, neatly stacked and corded up.", "The wooden pallet is empty except for one cracked bowl.", .9),
"Golem with golden tongue": ("A kneeling clay golem with its mouth wide open, a small golden plate with runes lying on its tongue.", "The clay golem kneels there with its mouth wide open and nothing on its tongue.", 1.3),
"Chicken baked in clay": ("A small campfire with four big balls of clay in its embers, one broken open with a steaming roast chicken inside.", "Only broken clay shells and a few bones lie on the cold ashes.", .4),
"Half-built golem guard": ("A golem guard of soft wet clay with a big axe, finished only down to the waist, sitting on a potter's table. Mallets and cutting wires lie around it.", "Only a heap of flat grey lumps of clay lies between the tools on the table.", 1.7),
"Wild potter's wheel": ("A big potter's wheel with a leather belt, spinning far too fast and hurling out lumps of wet clay as big as heads.", "The potter's wheel stands still, its cut leather belt on the ground.", 1.2),
"Wax man on ladder": ("A spiteful yellow wax man, only knee-high, on a small ladder. He presses a glowing rune stamp on the forehead of a clay warrior, whose eyes light up.", "The wax man sits beside the fallen ladder, rubbing his bent head, the stamp in pieces. The clay warrior's eyes are dark.", 1.1),
"Clay man without head": ("A big clay man without a head, running wildly with his arms stretched out.", "The clay man stands still with a clay head on his neck and looks around, very pleased.", 1.3),
"Giant clay head": ("The unfinished grey clay head of a giant, standing on its chin, its huge mouth firmly shut.", "The giant clay head's mouth stands wide open like a gate, with a clear way right through it.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Scout in the clay": ("A handsome, lanky man with curly brown hair and a scout's green cloak, stuck up to his knees in a heap of wet grey clay, stretching both arms out for help.", "A lanky man with curly brown hair and a scout's green cloak stands barefoot beside a heap of wet grey clay and laughs, his boots still stuck in it.", None),
 "Golem soldier sculptor": ('A wickedly grinning elf woman with a long black braid and a clay-smeared smock, both hands deep in wet clay, shaping a big golem soldier with spiked fists and a cruel face.', 'An elf woman with a long black braid and a clay-smeared smock stands beside a clay golem soldier and pouts, a rope around her arms, both hands stuck in one hard lump of clay.', 1.4),
}
