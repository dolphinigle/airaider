# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Great burial mound": "A burial mound built like a giant sleeping bear, all covered in grass, a dark stone doorway between its front paws. Carved posts, feathers and small standing stones.",
"Field of spirit houses": "A meadow with rows of small wooden houses over old graves, each painted in other bright colours. Little fences, clay bowls and feathers on sticks.",
"White spiral passage": ("A passage between leaning stone slabs, a huge white spiral painted on each of them like a sleepy eye. Hanging roots, small bones and clay cups.", "small clay oil lamps on the ground"),
"Drum room": ("A round earth room with hide drums of every size on its walls, from one like a plate to one like a wagon wheel. Carved drumsticks, feathers and a log drum.", "a fire bowl on three legs"),
"Wall of painted masks": ("A long, narrow earth room with hundreds of painted wooden masks covering a whole wall up to the roof. Grinning animals and fierce faces, straw hair and feathers.", "torches between the masks"),
"Room of painted bones": ("A low room with neat stone shelves of old bones, all painted red, white and blue. Bundles tied with cord, skulls with flower patterns and pots of paint.", "tallow candles on the shelves"),
"Room of face jars": ("A vaulted stone cellar with rows of clay burial jars as high as a person, each with a different face. Clay lids like hats, dried flowers and bead strings.", "clay oil lamps between the jars"),
"Shamans' costume room": ("A small, warm room with feather cloaks, antler crowns and rattles hanging on wooden pegs. Deer skins, bead belts and baskets of feathers.", "a small fire in a clay bowl"),
"Under the mound tree": ("A round earth cave with one giant tree root coiled up like a sleeping snake, tied with ribbons and little bells. Fine hanging roots and small bowls of offerings.", "pale glowing mushrooms on the root"),
"Top of the mound": "The flat grassy top of a great burial mound, with a ring of tall carved and painted wooden posts high above a wide plain. Feathers, drums and a stone altar.",
"Hall of wooden ancestors": ("A long dark stone hall with two rows of giant carved wooden ancestors on high seats. Painted faces, feather crowns, woven cloaks and bowls of offerings.", "a torch in every ancestor's hand"),
"Great ancestor face": ("A high round chamber with a giant face of clay in its wall, its mouth wide open. White painted patterns, heaps of skulls and tall carved posts.", "the blue fire in the face's mouth"),
}
C = {
"Mole in gold heap": ("A fat black mole looking out of a high heap of fresh earth that is full of gold coins.", "The fat mole sits on top of a heap of plain brown earth, without a single coin.", .9),
"Bundle of painted hide": ("A fat bundle of painted buffalo hide, laced up tightly with cords, the corner of a small box sticking out between them.", "The painted hide lies open like a blanket, empty, the loose cords beside it.", .6),
"Drummer who cannot stop": ("A dead tired man in body paint beating a big war drum, looking around for help. Two angry little ghosts of blue light pull at his ears.", "He leans on the silent drum with a blissful smile, the drumsticks on the ground, the little ghosts gone.", None),
"Thief with twenty necklaces": ("A man in black with twenty bead and gold necklaces around his neck, pulling one more out of a big burial jar. A wooden mask lies beside him.", "He kneels at the jar with roped hands, the wooden mask tied over his face back to front.", None),
"Pipe of glowing crystals": ("A carved stone pipe as long as a boat on two forked posts, its bowl heaped with glittering blue crystals that glow like embers.", "The big stone pipe lies on its two posts, only cold grey ashes in its bowl.", 1.2),
"Ancestor in forty coats": ("A carved wooden ancestor wearing forty fine woven coats, one on top of the other, as round as a ball.", "The wooden ancestor stands there bare, as thin as a stick.", 1.1),
"Magic mask": ("A living golden mask with big emeralds for eyes on a carved post, its mouth twisted, grumbling.", "The carved post is bare, with only an empty wooden peg at its top.", 1.4),
"Shaman's medicine bag": ("A big deerskin bag hanging open from three crossed sticks, full of roots, bandages and jars of ointment.", "The deerskin bag hangs flat and empty from the three crossed sticks.", 1.1),
"Warrior and his doll": ("A snarling man in a wooden mask and war paint, his arms hanging limp. Beside him stands a straw doll just like him, long pins in both its arms.", "He lies on the ground, arms and legs pressed tightly together, just like the doll, which is tied up with red thread.", None),
"Giant shaking rattle": ("A giant painted gourd rattle on a post, shaking wildly by itself, a hail of stones shooting out of its cracks.", "The giant rattle stands still on its post, a few stones lying around it.", 1.8),
"Waking mummy chief": ("The dried mummy of an old chief with a feather crown on a high carved seat, stirring and opening one glowing yellow eye.", "The mummy sits on its high seat with both eyes shut and a small smile.", 1.4),
"Snapping raven totem": ("A tall painted totem pole carved as a raven, snapping fiercely with its long wooden beak.", "The raven totem stands still, the lower half of its beak hanging down loosely.", 2.0),
"Ghost in the doorway": ("The pale blue ghost of a broad old man, a chief in a feather crown, filling a stone doorway with his arms crossed.", "The stone doorway is free. He stands beside it with a friendly smile, pointing in.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Drummer who cannot stop": ('A dead tired woman in body paint, a short hide top and a hide skirt, beating a big war drum, looking around for help. Two angry little ghosts of blue light pull at her ears.', 'A woman in body paint, a short hide top and a hide skirt leans on the silent drum with a blissful smile, the drumsticks on the ground, the little ghosts gone.', None),
 "Thief with twenty necklaces": ('A slim woman in black with a long dark braid and twenty bead and gold necklaces around her neck, pulling one more out of a big burial jar. A wooden mask lies beside her.', 'A slim woman in black with a long dark braid kneels at the burial jar with roped hands, the wooden mask tied over her face back to front.', None),
}
