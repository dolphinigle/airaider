# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Webbed entrance": "A wide cave mouth in dark rock, half closed by a curtain of old grey spider webs, with daylight coming in behind it. Boulders, hanging roots and a broken lantern.",
"Lost camp": ("A dry cave with torn canvas tents and cold campfires, all covered in thick white webs. Backpacks, a cooking pot and overturned crates.", "one old lantern still burning in the webs"),
"Silk tunnel": ("A long round tunnel lined all over with smooth white spider silk. Folds like curtains, thick silk ropes and small round side holes.", "a pale glow through the silk"),
"Mushroom cave": ("A wide damp cave with glowing blue mushrooms as tall as trees. Mossy rocks, small pools and thin webs between the stems.", "the glowing blue mushrooms"),
"Web gorge": ("A deep dark gorge in a cave, with huge round spider webs stretched across it from wall to wall. Hanging stone teeth, ledges of dark rock and a few small cocoons.", "clusters of pale glowing crystals"),
"Bone cave": ("A low cave of brown rock heaped with bones, skulls and horns, the leftovers of the spiders' meals. Rusty helmets, broken shields and grey webs.", "greenish glowing mushrooms on the bones"),
"Sinkhole": "A deep round hole in the rock, open to the sky, with ferns on its walls and a thin waterfall coming down. Hanging vines, mossy boulders and a small clear pool.",
"Cocoon hall": ("A high cave with white silk cocoons of every size hanging from its roof, some as big as horses. Thick webs, stone pillars and a lost boot.", "pale glowing mushrooms on the pillars"),
"Egg chamber": ("A round cave with pale, glowing egg sacs packed into every hollow of its walls. Sheets of thin web and smooth dark rock.", "the glowing egg sacs"),
"Spider woman's room": ("A cave made into a fine room, with white silk curtains, soft velvet cushions and many candles. A carved low table, a harp strung with silk and silver goblets.", "many candles"),
"Great burrow": ("A huge round burrow dug out of brown earth, with thick roots in its roof and dark tunnel mouths all around. Half-buried boulders, webs and gnawed bones.", "glowing orange mushrooms on the roots"),
"Queen's web": ("A huge dark cavern with one enormous round spider web filling its whole back, as wide as a castle. Hanging cocoons, stone pillars and thick silk ropes.", "a silver glow from the web's threads"),
}
C = {
"Man in a cocoon": ("A worried man sitting on the ground, wrapped tightly in white spider silk from his feet up to his chest.", "He sits there free and smiling, with torn silk all around him.", None),
"Lost explorer": ("A tired woman in dusty explorer's clothes, sitting on a flat rock with her head in her hands.", "She sits up straight on the rock with a big smile and one fist raised.", None),
"Webbed treasure chest": ("An old iron-bound treasure chest wrapped in thick white spider webs, gold shining through the crack under its lid.", "The lid is open, the webs hang from it in rags, and the chest is empty.", .7),
"Skeleton with a box": ("A skeleton in rusty armour, sitting against a rock and hugging a small iron box with both arms.", "The skeleton sits against the rock with its arms hanging down. The box is gone.", .85),
"Cocoon robber": ("A sly man in dark clothes, crouching over a torn, empty cocoon of white silk and stuffing silver cups into his sack.", "He kneels at the torn cocoon, blindfolded and gagged with cloth, his arms and wrists bound with rope. The full sack stands beside him.", None),
"Giant beetle shell": ("The empty shell of a giant beetle, as big as a cart, its plates shining green and gold like metal.", "Only the dull brown frame of the beetle's shell is left, without its shining plates.", 1.0),
"Silk loom": ("A tall wooden loom with a thick roll of shining white silk cloth on it.", "The wooden frame of the loom stands empty, with a few cut threads hanging from it.", 1.4),
"Healer's backpack": ("A big canvas backpack standing open, full of white bandages, wooden splints and little medicine jars.", "The canvas backpack lies flat and empty, with a few empty jars beside it.", .6),
"Barrel of lamp oil": ("An open barrel of golden lamp oil, with a wooden crate of empty glass bottles and rags beside it.", "The barrel lies on its side, empty, beside the empty wooden crate.", .85),
"Wasp nest": ("A fat grey paper wasp nest as big as a barrel, built around a tree stump. Wasps as big as birds crawl on it and dart out of it.", "The grey nest on its tree stump is quiet and empty, with not one wasp on it.", 1.2),
"Spider woman with a horn": ("A beautiful woman with the body of a giant black spider below her waist, resting on silk cushions and raising a big curved horn to her lips.", "She rests there smiling, her chin on her hand, the horn lying in front of her.", 1.3),
"Trapdoor spider": ("A mound of brown earth with a round lid half open, hairy black legs and shining eyes darting out from under it.", "The round lid in the mound of earth is shut tight.", .8),
"Wall of web": ("A thick white spider web stretched like a wall between two tall rocks.", "The two tall rocks stand alone, with a few rags of web hanging from them.", 2.0),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Man in a cocoon": ('A worried, pretty woman with a long red braid and a linen blouse, sitting on the ground, wrapped tightly in white spider silk from her feet up to her chest.', 'A pretty woman with a long red braid, in a linen blouse and brown skirt, sits on the ground free and smiling, with torn white spider silk all around her.', None),
 "Lost explorer": ("A tired, lean man with wavy brown hair, in dusty explorer's clothes, sitting on a flat rock with his head in his hands.", "A lean, handsome man with wavy brown hair, in dusty explorer's clothes, sits up straight on a flat rock with a big smile and one fist raised.", None),
 "Cocoon robber": ('A sly, slender woman with short black hair, in a dark jacket and trousers, crouching over a torn, empty cocoon of white silk and stuffing silver cups into her sack.', 'A slender woman with short black hair, in a dark jacket and trousers, kneels at a torn white cocoon, blindfolded and gagged with cloth, her arms and wrists bound with rope. A full sack stands beside her.', None),
}
