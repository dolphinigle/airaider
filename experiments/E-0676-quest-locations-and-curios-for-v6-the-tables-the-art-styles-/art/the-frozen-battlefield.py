# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Field of frozen spears": "A wide white field with hundreds of spears, torn banners and dented helmets sticking out of the snow. Split shields, snapped flagpoles and bare grey mountains.",
"Arrow wood": "A small pine wood with so many arrows stuck in its trunks that every tree looks like a hedgehog. Snow on the branches, empty quivers and broken bows.",
"Snow trench": "A bank of deep white snow, cut straight down and twice as high as a person, seen from the bottom of a trench. A few rough planks and props hold the snow back, and it hangs over their top edge. Short ladders up to the snowfield, long icicles and frozen sandbags.",
"Snowed-in army camp": "Long rows of pointed army tents, their canvas stiff with ice, half buried in the snow. Cold cooking tripods, weapon racks and frozen flags.",
"Field of siege machines": "A line of broken wooden catapults, battering rams and long ladders, white with frost, below grey cliffs. Heaps of round stones, snapped ropes and big loose wheels.",
"River of wagons": "A wide frozen river with wooden supply wagons and a broken wooden bridge locked fast in its ice. Barrels, sacks and wheels sticking out, and snowy banks.",
"Shield ridge": "A steep snowy ridge with hundreds of frozen shields lying over each other on it like the scales of a dragon. Drifted snow, a few spears and bare rock.",
"Black mountain fort": "A small mountain fort of black stone, snowed in up to its windows, with a smashed wooden gate and a flag frozen stiff. Squat towers and narrow arrow slits.",
"General's tent": ("The inside of a great round canvas tent, with stiff frozen war flags under its roof. A long map table, fur rugs, a camp bed and an armour stand, all white with frost.", "coals in an iron fire basket"),
"Ice cave of swords": ("A blue ice cave with swords, helmets and armour shining deep inside its clear walls. Thick icicles and pillars of ice.", "a pale blue glow in the ice"),
"Hill of swords": "A snow hill stuck full of the swords of a whole army from its foot to its top, one torn banner above them. Rusty blades, ice on the hilts and drifted snow.",
"Fallen war giant": "The skeleton of a war giant kneeling in the ice, as high as a castle, siege ladders still leaning on its ribs. Rusty scraps of its armour, broken spears and snowdrifts.",
}
C = {
"Skeleton paymaster": ("A skeleton officer in an old uniform coat, sitting stiffly behind a folding table with neat stacks of gold coins.", "The table is bare, and the skeleton leans back in his chair with his hands behind his skull.", None),
"Dome of frozen shields": ("Big iron-rimmed shields frozen together into a dome like the shell of a tortoise. A small iron box shows through a gap between them.", "One shield lies beside the icy dome, and the hole where it was is dark and empty.", 1.0),
"Wounded messenger": ("A catfolk woman in a messenger's red cloak, sitting on a leather saddlebag and holding her hurt leg, a sealed letter in her hand.", "She sits up straight on the saddlebag with a bright smile, the letter tucked into her belt.", None),
"Boot thief": ("A big orc man sitting on an army saddle on a wooden stand, greedily pulling on a dead soldier's fur boots.", "He hangs over the saddle like wet washing, grumpy, with only one boot on, his wrists and ankles roped to the stand.", 1.6),
"Frozen lightning": ("A bolt of lightning turned to clear blue crystal, twice as high as a person, sparkling like a giant jewel in a heap of snow.", "Only a short, dull stump of the blue crystal sticks out of the heap of snow.", 2.1),
"Frozen army soup": ("A huge black army kettle lying on its side, its green pea soup slid out in one frozen block with the ladle still in it.", "The black kettle lies there empty, a few green splinters of ice beside it.", .8),
"Frozen trumpeter": ("A skeleton soldier frozen in clear ice up to its chest, holding out a shining golden trumpet set with jewels.", "The skeleton stands in its ice, holding out empty hands.", None),
"Bonfire with a sword": ("A warm golden bonfire around an old upright sword. Thick furs are laid out beside it, and a kettle steams in the ashes.", "The sword stands in cold grey ashes, the kettle beside it, and the furs lie rumpled.", 1.0),
"Great war horn": ("A giant curved war horn on a wooden stand, the friendly, shining ghosts of knights looking out of its mouth and saluting.", "Three shining ghosts of knights stand beside the horn on its stand, their swords drawn.", 1.5),
"Catapult of rusty swords": ("An old wooden catapult with nobody at it, its arm flung up, slinging out bundles of rusty swords in a rain of blades.", "The arm of the wooden catapult lies flat, tied down with three thick ropes. No sword is left.", 1.7),
"Skeleton general": ("A skeleton general in a plumed helmet, beating a big war drum on a patch of snow. Bony hands with swords rise out of the snow around it.", "The skeleton general sits on the drum, his helmet in his lap and a little white flag in his hand. The snow is smooth.", 1.8),
"Ram without soldiers": ("An old battering ram on wheels with nobody near it. Its heavy beam with an iron ram's head swings far out on its ropes.", "The heavy beam of the battering ram lies on the ground between the wheels, its iron head in the snow, the ropes hanging loose.", 1.4),
"Fallen siege tower": ("A huge wooden siege tower, fallen on its side like a wall of thick boards, its big wheels in the air.", "A hole as big as a door leads right through the boards of the fallen tower.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Wounded messenger": ("A catfolk man, lean and athletic, in a messenger's red cloak, tunic and trousers, sitting on a leather saddlebag and holding his hurt leg, a sealed letter in his hand.", "A catfolk man in a messenger's red cloak, tunic and trousers sits up straight on the saddlebag with a bright smile, the letter tucked into his belt.", None),
 "Boot thief": ("A strong, fit orc woman with a long black ponytail, in a padded army jacket and trousers, sitting on an army saddle on a wooden stand, greedily pulling on a dead soldier's fur boots.", 'A strong, fit orc woman in a padded army jacket and trousers hangs over the saddle like wet washing, grumpy, with only one boot on, her wrists and ankles roped to the stand.', 1.6),
}
