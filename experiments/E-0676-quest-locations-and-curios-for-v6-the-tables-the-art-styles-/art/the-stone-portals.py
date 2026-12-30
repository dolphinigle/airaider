# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Path of little gates": "A steep green mountain slope with a row of old stone gates going up it, the first one knee-high and each one bigger than the last. Grey boulders and small mountain flowers.",
"Jungle gate": "A tall old stone gate on a bare mountain, with a steaming green jungle inside it. Giant leaves, vines and bright flowers grow far out over its stones.",
"Beach gate": "A wide old stone gate on a grassy mountain, with a blue sea and palm trees inside it. A heap of sand, shells and a stranded rowing boat lie around its feet.",
"Snow gate": "A round old stone gate with deep winter and white fir trees inside it. Icicles hang on its stones, and a snowdrift spills out over the mountain flowers.",
"Waterfall gate": "An old stone gate high up in a grey cliff, a whole river falling out of it into a round pool. Wet ferns and mossy rocks.",
"Field of broken gates": "A bare mountain ridge with dozens of old stone gates, cracked, leaning or fallen, and all of them dark and empty. Broken carved stones in the thin grass.",
"Gatekeepers' hut": ("A low, cosy stone hut with a long row of small windows, each showing a different weather outside: snow, rain, blue sky, a storm. A wooden table, coats on hooks and a small stove.", "a lamp and the fire in the stove"),
"Cave of lost things": ("A high cave of grey rock filled with things from other lands: a ship's mast, a piano, a golden coach and a stone pharaoh, among crates, statues and furniture.", "lanterns hung on the heaps"),
"Gate carvers' cave": ("A cave workshop in white rock, everything covered with stone dust. Half-carved gate stones, wooden cranes, chisels and mallets, and small model gates on shelves along its walls.", "oil lamps on the workbenches"),
"Chamber of seven portals": ("A small round chamber of dark stone inside a mountain, with seven doorways of coloured light in its wall. Carved stone vines around each doorway.", "the coloured glow of the seven doorways"),
"Ring of stone gates": "A grassy ledge high up on a mountain with a ring of tall old stone gates. A different land shines in each one: a desert, a forest, a sea, a city.",
"Gate to the fairy land": "One single stone gate as high as a cathedral on a mountain top, with a golden land of flowers and slender towers inside it. Flowering vines climb its carved pillars.",
}
C = {
"Half a golden lion": ("The front half of a lion statue of solid, shining gold on a stone base, its back half cut off as smooth as cheese.", "Only the stone base is left, with the prints of two paws on it.", 1.1),
"Kangaroo with a box": ("A big brown kangaroo, standing upright, a small locked box sticking out of its pouch.", "The kangaroo stands there and looks down into its empty pouch in surprise.", 1.0),
"Warrior from the stone age": ("A strong woman in furs and mammoth bones, a stone axe in her belt. She holds a lit lantern upside down and beckons with a curious smile.", "She stands there with a broad grin, holding the lantern up high like a treasure.", None),
"Fairy playing hide-and-seek": ("A fairy man in a lord's bright silk coat, a dozen stolen purses on his belt, counting with his face in his arms against a standing stone.", "He sits at the foot of the stone, tied to it with a rope around his chest and wrists, and rolls his eyes.", 1.3),
"Portal stone": ("A tall, broken black stone from an old gate, set with big signs of glittering blue crystal.", "Only a dull grey stone with a rough front is left, without any signs.", 1.0),
"Basket of pineapples": ("A tall palm-leaf basket full of ripe pineapples and coconuts.", "The palm-leaf basket is empty except for one green pineapple top.", .75),
"Cloak of invisibility": ("A glittering silver cloak hanging on a wooden coat stand. The part of the stand under it has become invisible, so that its top floats in the air.", "The whole wooden coat stand can be seen again, and it is bare.", 1.1),
"Healer from far away": ("A dragonkin man in a long silk robe, a gentle healer, kneeling at a low tray of little jars and white bandages and beckoning kindly.", "He kneels there with a friendly smile and his palms together, the little jars on his tray empty.", None),
"Giant's hand in a gate": ("A giant's hand reaching out of a small stone gate and holding a kicking fairy guard, a winged man in armour, upside down by one boot.", "The giant's hand holds four sulking fairy guards in one bunch, like flowers.", 1.6),
"Gate full of arrows": ("A small stone gate with a battle raging inside it, a thick hail of arrows flying out of it.", "The stone gate is filled with stones from bottom to top, and only one arrowhead looks out between them.", 1.5),
"Fairy calling her friends": ("A fairy woman in a yellow dress beside a small glowing stone gate, waving eagerly. More and more armed fairies are crowding out of it.", "The gate beside her is dark and empty, and she stands there pouting with folded arms.", 1.4),
"Stabbing flying key": ("A big iron key as long as an arm, flying point first through the air and jabbing wildly, with a trail of sparks.", "The iron key sticks in a big old padlock on the ground and does not move.", 1.0),
"Honest guard and lying guard": ("Two grown fairy men, knights, one in white armour and one in black, filling a narrow stone gate with their shields side by side. They point in opposite directions.", "The two knights stand apart with a free way between them through the gate, both pointing in the same direction.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Warrior from the stone age": ('A strong, handsome man in furs and mammoth bones, with a braided black beard, a stone axe in his belt. He holds a lit lantern upside down and beckons with a curious smile.', 'A strong, handsome man in furs and mammoth bones, with a braided black beard, stands there with a broad grin, holding a lit lantern up high like a treasure.', None),
 "Fairy playing hide-and-seek": ("A fairy woman in a lady's bright silk gown, with long copper curls, a dozen stolen purses on her belt, counting with her face in her arms against a standing stone.", 'A fairy woman in a bright silk gown, with long copper curls, sits at the foot of a standing stone, tied to it with a rope around her chest and wrists, and rolls her eyes.', 1.3),
}
