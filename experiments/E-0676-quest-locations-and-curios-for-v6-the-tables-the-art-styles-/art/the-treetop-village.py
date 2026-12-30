# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person (a number for the game, never in the prompt's sentence)
R = {
"Rope ladder trunks": "Huge tree trunks with long rope ladders hanging down from a wooden village high up in the leaves. Ferns, thick roots and baskets on ropes.",
"Basket lift landing": "A wooden platform halfway up giant trees, with a big turning wheel, thick ropes and baskets as large as boats. Sacks, barrels and leafy branches.",
"Round tree houses": "A ring of round wooden houses with pointed leaf roofs, built around giant trunks and joined by little stairs. Round windows, flower boxes and lamps.",
"Long rope bridge": "A long rope bridge hanging between two giant trees, with lamps along its ropes and only leaves below. Round tree houses far behind, and thick branches.",
"Treetop market": "Small wooden stalls under awnings of giant leaves, built in a ring around one thick trunk. Baskets of nuts, honey jars, woven cloth and rope railings.",
"Bow maker's house": ("A round wooden room with finished bows all over its wall, racks of long wood and bundles of white feathers. A carving bench, pots of glue and coils of string.", "a hanging lamp of amber glass"),
"Hanging gardens": "Huge baskets of beans, pumpkins and flowers hanging on ropes between the branches, each as big as a hay cart. Trailing vines, watering cans and little ladders.",
"Swinging target range": "A wide gap between giant trees where round straw targets of all sizes swing on long ropes. Stray arrows in the bark, quivers and thick branches.",
"Owl post room": ("A high round wooden room whose walls are hundreds of small nest holes, each one stuffed with rolled-up letters. Perches, a ladder and baskets of ribbon.", "a big round lamp on a rope"),
"Lookout above the leaves": "A small round wooden platform at the very top of a forest, above a sea of green leaves that reaches to the mountains. A rope railing and a brass horn.",
"Lantern dance floor": "A great round wooden dance floor hung between seven giant trees, with hundreds of paper lanterns above it. A small stage, garlands and rope railings.",
"Elder's round hall": ("A high round wooden hall built around an ancient trunk, with three rings of balconies and windows of coloured leaves. A carved high chair and leaf banners.", "amber lamps along the balconies"),
}
C = {
"Golden counterweight": ("A small wooden lift frame with a rope over its wheel. An empty basket hangs on one end, a net full of gold on the other.", "The net on the rope is full of plain grey stones, the empty basket on the other end.", 1.8),
"Sloth with a box": ("A shaggy sloth asleep in the fork of a wooden post, hugging a small locked box with both arms.", "The sloth sleeps on in the fork of the post, hugging a thick bunch of leaves.", 1.6),
"Catfolk woman in tree": ("A catfolk woman clinging to the top of a small tree with arms and legs, looking down in terror.", "She stands beside the small tree with folded arms and her chin in the air, smiling proudly.", 2.1),
"Archer with long hair": ("An elf man in leaf-green leather on a stool, combing his floor-long golden hair. Beside him is a target with a painted soldier, stuck full of arrows.", "He sits on the stool, furious, his wrists tied together with his own long golden braid. The comb sticks on top of his head.", None),
"Glowing bow wood": ("A thick branch of white, softly glowing wood, clamped into a bow maker's wooden bench.", "The clamps on the bench are open and empty, with a few white shavings below them.", 1.0),
"Rail of feather quilts": ("Thick feather quilts with embroidered leaves, hung over a long wooden rail.", "The wooden rail is bare, with a few white feathers on the ground.", 1.2),
"Target with a ruby": ("A round straw target on a wooden stand, spinning fast, a sparkling ruby as big as an egg stuck in its centre.", "The straw target stands still, with a hole in its centre.", 1.6),
"Round nest bed": ("A round bed like a big bird's nest on four wooden legs, full of soft pillows and blankets.", "The pillows in the nest bed are pressed flat, and the blankets hang over its edge.", .9),
"Geese at the arrows": ("Two angry, half-plucked geese at a barrel of arrows, pulling their own white feathers back out. Half of the arrows are already bare.", "The geese sit there proudly in all their feathers, beside a heap of bare arrows.", .9),
"Tree of giant chestnuts": ("A leaning chestnut tree, green spiky fruits as big as pumpkins crashing down from its branches.", "The tree is bare of fruit, and the spiky shells lie burst open around it.", 2.3),
"Elf with string telephone": ("An elf man in leaf-green leather on a stool, shouting into a wooden cup. A tight string runs from the cup over a tall post.", "The elf man sits with the silent cup in his lap, the cut string hanging down from the post.", 1.3),
"Elf duellist": ("An elf woman in green silk, lunging forward and slashing with a thin, flashing sword, a challenging smile on her lips.", "She bows low with a small smile, her sword in its sheath.", None),
"Fallen rope bridge": ("A fallen rope bridge caught between two wooden posts, a high wall of knotted ropes and broken planks.", "The ropes and planks lie in two heaps beside the posts, the gap between them wide open.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Catfolk woman in tree": ('A catfolk man clinging to the top of a small tree with arms and legs, looking down in terror.', 'He stands beside the small tree with folded arms and his chin in the air, smiling proudly.', 2.1),
 "Archer with long hair": ('An elf woman in leaf-green leather on a stool, combing her floor-long copper-red hair. Beside her is a target with a painted soldier, stuck full of arrows.', 'She sits on the stool, furious, her wrists tied together with her own long copper-red braid. The comb sticks on top of her head.', None),
}
