# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Rutted river meadow": "A wide green meadow cut up by deep wheel tracks, all leading down to a broad, shining river. Willows, a broken cart wheel and trampled buttercups.",
"Row of fishing rods": "A grassy riverbank with a long, straight row of fishing rods stuck in the ground, a tin bucket beside each one. Reeds, folding stools and a wide river.",
"Muddy reed bay": "A brown, muddy river bay with reeds twice as high as a person, army supply carts sunk in it up to their axles. Floating crates, barrels and lily pads.",
"Basket wall": "A high earth wall held up by hundreds of big wicker baskets full of soil, with black cannons looking over it. Shovels, wooden stakes and a blue army flag.",
"Flagged river ford": "A broad, shallow river running over pebbles, with two rows of little red flags marking the safe way across. Flat stones, small ripples and green willows.",
"Gravel island": "A long, bare gravel island in a wide river, with heaps of bleached driftwood and the stump of an old stone bridge pillar. Reeds, washed-up planks and a stranded rowing boat.",
"Blown-up bridge": "An old stone bridge with its middle blown away, its two broken halves reaching out over a wide river. Blackened stones, splintered powder barrels and foaming water.",
"Ferry inn": ("A low riverside taproom of old planks, its bar made out of a rowing boat. Oars and stuffed fish on the walls, sandbags stacked in the windows.", "ship's lanterns over the bar"),
"Rope and anchor shed": "A long open shed of tarred planks, full of rusty iron anchors, stacked oars and coils of rope as high as a person. Pulleys, floats and tar buckets.",
"Sandbagged mill": ("The inside of a stone watermill, with big wooden cogwheels standing still and sandbags stacked in all the windows. Millstones, flour sacks and a steep ladder.", "a lantern on a beam"),
"Bridge of boats": "A long plank bridge lying on thirty wooden boats, reaching across a whole wide river. Thick ropes, anchor chains and blue army flags along the planks.",
"Fort at the bridge": "A round fort of logs and earth on a riverbank, with a ring of cannons and a wooden watchtower. High blue flags and sharpened stakes, and a plank bridge on boats.",
}
C = {
"Stone skipper": ("A bored wolfkin man in a soldier's blue coat beside a crate heaped with gold coins, holding out a flat round stone.", "He scratches his head and stares into the empty crate.", None),
"Box on an anchor": ("A big rusty anchor in a wooden rack, a small iron box tied to it with a thick tangle of wet rope.", "The rusty anchor stands in its wooden rack, a few loose ropes hanging from it, the box gone.", 1.4),
"Wounded soldier": ("A man in a torn blue coat, sitting against a broken wheel in pain, both hands pressed on his wounded leg.", "He sits up straight against the broken wheel, grinning and saluting, a clean white bandage around his leg.", None),
"Stuck scout": ("A scowling wolfkin woman in a blue coat covered with reeds, stuck in a mud hole up to her knees and hiding a spyglass behind her back.", "She stands in the mud up to her knees with a sour face, her hands roped together, a frog on her head.", None),
"Magic cannon shell": ("A round cannon shell of thick glass in a crate of sand, sparkling like a huge purple jewel, soft light swirling inside it.", "The glass shell in its crate of sand is open, dark and empty.", .7),
"Jar of pickled eggs": ("A huge glass jar full of white pickled eggs in vinegar, a cloth tied over its top.", "The huge glass jar stands open and holds only cloudy vinegar.", .8),
"Stone river king": ("A weathered stone statue of a bearded river king with weeds in his beard, holding a real silver trident set with pearls.", "The stone river king stands there with an open, empty hand.", 1.5),
"Ferrywoman with fish soup": ("A cheerful dragonkin woman in a ferry captain's cap beside a big steaming pot of fish soup, holding out a full bowl.", "She sits content beside the big empty pot, her hands folded, a stack of empty bowls at her feet.", None),
"Rain over powder kegs": ("A stack of open powder kegs with a soldiers' blue flag, under a canvas roof that sags with rainwater. The first drops already run in.", "The torn canvas hangs down over the kegs, and black water runs out of all of them.", 1.7),
"Stranded fire boat": ("An old rowing boat stuck on the ground, full of blazing straw and tar barrels, a wide stream of burning tar pouring out of it.", "The old boat is black, wet and quiet, full of charred barrels.", 1.4),
"Smelling salts for a sergeant": ("A thin catfolk man in a blue coat holding a little bottle under the nose of a giant orc man on a stretcher, a sergeant, who opens one angry eye.", "The giant orc man snores on his stretcher. The thin man sits beside him, a finger on his lips.", None),
"Soldier fighting mosquitoes": ("A sweating man in a soldier's blue trousers and open shirt in a thick cloud of mosquitoes, striking wildly all around him with a heavy paddle.", "He sits there smiling, the paddle across his knees, without a single mosquito.", None),
"Wall of wet uniforms": ("Hundreds of heavy, dripping blue uniform coats, hanging close together on ropes between two high posts, down to the ground.", "A wide gap has opened between the blue coats on the ropes, a few wooden pegs still hanging there.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wounded soldier": ('A woman with a loose brown ponytail in a torn blue coat and trousers, sitting against a broken wheel in pain, both hands pressed on her wounded leg.', 'She sits up straight against the broken wheel in her torn blue coat, brown ponytail over her shoulder, grinning and saluting, a clean white bandage around her leg.', None),
 "Stuck scout": ('A scowling, lean and strong wolfkin man in a blue coat covered with reeds, stuck in a mud hole up to his knees and hiding a spyglass behind his back.', 'He stands in the mud up to his knees with a sour face, his blue coat covered with reeds, his hands roped together, a frog on his head.', None),
}
