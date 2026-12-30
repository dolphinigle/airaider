# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Lantern boardwalk": "A broad boardwalk of grey boards through high green reeds, a paper lantern on every post. A still, shining lake beyond, with water lilies.",
"Candle boat shore": "A flat pebble shore on a mirror-still lake, hundreds of tiny candle boats floating far out over the water. A few stranded ones, reeds and smooth stones.",
"Boat makers' shed": "An open wooden shed on a lake shore, where tiny paper and wooden boats are made. Full shelves, glue pots, white candles and long strings of folded paper boats.",
"Fishing hut on stilts": ("The inside of a small old wooden hut over the water, with nets, floats and rods on its walls and a wide window to a lake. Baskets and a small iron stove.", "a paper lantern on a beam"),
"Pilgrims' pier": "A long wooden pier running straight out into a still lake, with white flags along it and a small wooded island far away. Moored rowing boats and coils of rope.",
"Gate in the lake": "A tall old wooden gate standing all alone in the shallow water of a still lake, a thick straw rope hanging from its beam. White paper strips and small ripples.",
"Round bridge": "A high, round wooden bridge over a narrow arm of a still lake, making a full circle with its own reflection. Weeping willows, irises and tall reeds.",
"Stairs under the water": "Wide stone stairs leading down into a clear lake, with rows of old stone statues standing on the lake bed. Water plants, sunken clay bowls and mossy stone posts.",
"Pine island": "A small rocky island with bent old pines, mossy stone lanterns between them and a wide still lake beyond. Roots over bare rock and a tiny wooden shrine.",
"Painted boat hall": ("A long boathouse with a huge festival boat on wooden blocks, painted red and gold, a carved white swan at its bow. Long oars, silk flags and paint pots.", "big paper lanterns under the roof"),
"Floating prayer platform": "The open middle of a still lake, seen from a great raft of logs with a ring of tall candle stands. Thousands of candle boats on the water all around.",
"Shrine on the island": "A large old wooden shrine standing on posts over the water, with wide steps and a curved roof of bark. Rows of glowing lanterns, a straw rope and dark pines.",
}
C = {
"Woman on a broken raft": ("A worried wolfkin woman sitting on a small raft with torn ropes and logs drifting apart, a long pole across her knees.", "She stands laughing on the raft with the pole in her hand, its logs straight and tightly roped.", None),
"Candle boat robber": ("A sly woman with wet trousers, kneeling at a heap of little stranded candle boats and picking silver coins out of them.", "She kneels there with a sour face, a fishing net wound around her from shoulders to knees, her wrists roped together.", None),
"Boat with a golden sail": ("A wooden candle boat as long as a person, propped up on two blocks, its white sail sewn all over with gold coins.", "The boat stands on its blocks with a plain white sail, a few loose threads hanging from it.", 1.3),
"Box in a paper lantern": ("A big round paper lantern on a wooden stand, glowing warmly, the dark shadow of a small box inside it.", "The paper of the big lantern is torn open, with nothing but a candle inside.", 1.3),
"Giant carp bones": ("The skeleton of a carp as big as a cart, propped up on stones, its back still covered with shining golden scales.", "Only the white bones of the carp are left on the stones, without a single scale.", 1.2),
"Table of candle boats": ("A long table with rows of new little wooden boats, a white candle in each.", "The long table is empty except for a few drops of wax.", .8),
"Lady of the lake": ("A beautiful pale woman of water and light on a flat rock, holding out on both hands a golden sword covered with pearls and jewels.", "She sits smiling on her rock, her lap empty, one hand raised to wave goodbye.", None),
"Shrine keeper with a ladle": ("A smiling elf woman in a white robe, kneeling beside a wooden tub of glowing water, holding out a long ladle full of it.", "She kneels smiling beside the empty tub, the ladle lying across its edge.", None),
"Spirits' lantern boat": ("A small boat on two trestles with a huge glowing paper lantern. Little water spirits fly to it like moths, two of them already caught inside.", "The lid of the huge lantern on the boat is shut, and a dozen sulky little water spirits stare out of it.", 1.7),
"Fighting cranes": ("Two huge white cranes made of mist, fighting beak to beak with beating wings, in a storm of feathers as sharp as knives.", "The two misty cranes stand close together with folded wings, their long necks bent towards each other.", 1.6),
"Angry fisherman": ("A scowling old man in a shaman's feathered cloak with a fishing rod, his free hand glowing. An angry spirit of water with a spear rises behind him.", "He sits there alone and beaming, a huge fish in both arms, the rod on the ground.", None),
"Water horse": ("A dark green horse with dripping water weed for a mane, rearing up and biting with long, sharp pike's teeth.", "The green horse stands quietly with its head bowed and its mouth closed, water dripping from its mane.", 1.6),
"Wall of water": ("A wall of clear water standing upright between two carved wooden posts, fish swimming in it.", "The two carved posts stand there dripping, with nothing between them but one small puddle.", 1.7),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Woman on a broken raft": ('A worried wolfkin man in his prime, in a sleeveless leather vest and trousers, sitting on a small raft with torn ropes and logs drifting apart, a long pole across his knees.', 'The wolfkin man in a sleeveless leather vest and trousers stands laughing on the raft with the pole in his hand, its logs straight and tightly roped.', None),
 "Candle boat robber": ('A sly, lean, handsome man with tousled brown hair, a loose shirt and wet trousers, kneeling at a heap of little stranded candle boats and picking silver coins out of them.', 'The lean man with tousled brown hair, in a loose shirt and wet trousers, kneels there with a sour face, a fishing net wound around him from shoulders to knees, his wrists roped together.', None),
}
