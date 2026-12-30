# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Horned maze gate": "A tall stone gate with two huge carved bull's horns on top, in a long old wall overgrown with ivy. Fallen blocks, thistles and worn steps.",
"Narrow maze passage": "A narrow passage between smooth old stone walls as high as houses, with dark openings on the left and right. Cracked blocks, tufts of grass and rusty torch rings.",
"Oak tree square": "A square court in a roofless stone maze with a gigantic old oak, its roots bursting through the walls around it. Toppled blocks, ivy and a dry stone basin.",
"Dead end of arrows": "A high dead end of old stone walls, covered from top to bottom with chalk arrows pointing in every direction. Broken chalk, a torn pack and burnt-out torches.",
"Round spike pit hall": ("A round stone hall whose whole middle is a pit of iron spikes, with broken stone pillars standing in it like stepping stones. Carved bulls on the curved wall.", "torches on the curved wall"),
"Crossing of stone bulls": "A round crossing in a stone maze where eight passages meet, each one between two stone bull's heads. High walls, broken stone horns and a cracked stone disc.",
"Flooded maze corner": "A sunken corner of a stone maze where the walls stand in still green water, with lilies and broken stairs. Reeds, moss and a half-sunk stone bull.",
"Wall of bull dancers": "A long straight wall of old stone with a faded red and blue painting of people jumping over bulls. Dry grass, olive bushes and crumbled plaster.",
"Lost travellers' camp": "A square in a stone maze with little huts of old stones, washing lines and bean poles. Patched blankets, a clay oven and a small well.",
"Tunnel of roots": ("A roofed old stone passage where tree roots have pushed through the ceiling and hold up the stones. Hanging earth, pale mushrooms and fallen slabs.", "a torch stuck between the roots"),
"Minotaur's den": "A stone hall with half of its roof gone, a bed of straw as large as a barn floor, and walls full of broken shields. Gnawed bones and a giant water trough.",
"Heart of the labyrinth": "A huge round marble court, where a stone giant with a bull's head sits among old trees with an axe as big as a house. Broken columns and high maze walls.",
}
C = {
"Lost rich merchant": ("A stout, anxious man in a fur collar, sitting beside an open sack bulging with gold coins. He offers it with both hands.", "He stands there smiling with a chalk map in his hands. The sack of gold is gone.", None),
"Marble maze table": ("A marble table with a little maze carved into its top and a steel ball in it. A small box is locked behind bars in its foot.", "The steel ball lies at the heart of the little maze. The bars in the table's foot are open, with nothing behind them.", .95),
"Desperate map maker": ("A catfolk man with a pencil behind each ear, sitting in a heap of crumpled maps and tearing at his hair.", "He stands in the heap of paper and proudly holds up one big finished map.", None),
"False arrow painter": ("A woman in a red headscarf, chalking an arrow on a stone block with a sly grin. Beside her lies a sack of stolen purses.", "She sits on the ground with a rope snare tight around her ankles, its rope wound around her wrists, chalk all over her face.", None),
"Glowing chalk rock": ("A white rock of pure chalk that glows softly like the moon.", "Only a low grey stump of the rock is left, without any glow.", .85),
"Pedlar's pack": ("A pedlar's wooden carrying frame, hung all over with pans, brushes, ribbons and wooden spoons.", "The wooden carrying frame stands there bare.", 1.1),
"Skeleton with golden thread": ("A skeleton in ancient clothes sitting against a broken column, a thick ball of shining golden thread in its bony hands.", "The skeleton sits against its broken column, its bony hands open and empty.", 1.1),
"Stack of pancakes": ("A small stone stove with a hot pan on it, and beside the pan a plate with a very high stack of warm pancakes.", "The stove is cold, with only an empty plate and a clean pan on it.", 1.2),
"Red cloth and golem": ("A red bullfighter's cloth on a stone pillar. A bull-headed stone golem rams its cracked head against it, stone splinters flying.", "The red cloth hangs quietly on the pillar, at its foot a heap of rubble with two horns.", 1.7),
"Rolling spike drum": ("A heavy stone drum full of long iron spikes, rolling fast between two low stone rails, scratches all along them.", "The spiked stone drum stands still between its rails, a wedge stuck fast under it.", 1.2),
"Man shouting for help": ("An elf man in torn travelling clothes on a stone block, his hands around his wide open mouth, shouting with all his might.", "He sits on the block with tears of joy in his eyes and both hands pressed over his mouth.", None),
"Harpy on a column": ("A harpy, a wild-haired woman with big brown wings and an eagle's legs, on a broken column. She slashes with her long claws.", "The harpy sits on the column with her claws folded and smooths her shining feathers with a flattered smile.", 2.0),
"Minotaur in an archway": ("A huge muscular minotaur, a man with a bull's head, standing with folded arms in a narrow stone archway and filling it completely.", "The archway is free. The minotaur sits beside it, rubbing his head, little stars whirling around it.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Desperate map maker": ('A catfolk woman in a green waistcoat and rolled-up sleeves, a pencil behind each ear, sitting in a heap of crumpled maps and tearing at her hair.', 'A catfolk woman in a green waistcoat and rolled-up sleeves stands in a heap of crumpled paper and proudly holds up one big finished map.', None),
 "False arrow painter": ('A lean, handsome man with a short black beard and a red headscarf, chalking an arrow on a stone block with a sly grin. Beside him lies a sack of stolen purses.', 'A lean man with a short black beard and a red headscarf sits on the ground, a rope snare tight around his ankles, its rope wound around his wrists, chalk all over his face.', None),
}
