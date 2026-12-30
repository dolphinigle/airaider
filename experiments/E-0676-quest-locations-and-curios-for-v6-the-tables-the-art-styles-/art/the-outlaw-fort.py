# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Road below the crag": "A dusty road at the foot of a steep grey crag, with a square old stone keep patched with logs high on top. Thorn bushes, fallen rocks and a broken cart.",
"Patched gatehouse": "An old stone gatehouse with one round tower left, the other rebuilt from crooked logs, wagon doors and shields. A raised iron grate and thick ropes.",
"Wagon yard": "A wide fort yard with rows of stolen wagons, painted caravans and a golden coach, all with their shafts up. Bales of straw, a stone well and patched stone walls.",
"Wheel shed": "A long open shed with hundreds of wooden wagon wheels of every size hanging on its log walls. Workbenches, iron rims and heaps of spokes.",
"Fort smithy": ("A black stone smithy with a big forge and giant leather bellows. An anvil, heaps of horseshoes and broken swords, and tongs on hooks.", "the glowing coals of the forge"),
"Training yard": "A square yard with a wall of logs, straw dummies in stolen helmets, climbing ropes and balance beams. Racks of wooden swords and dented shields.",
"Fort kitchen": ("A sooty vaulted stone kitchen with a hearth as wide as a wagon. Stolen silver pots, sides of beef on hooks and a scarred chopping table.", "the fire in the great hearth"),
"Hall of stolen beds": ("A long stone hall with a row of stolen beds, no two alike, from a golden four-poster to a bathtub full of pillows. Patchwork blankets, boots and clothes chests.", "candles in bottles"),
"Old dungeon": ("A round dungeon of dark stone with barred cells all around it, and a grate high above. Rusty chains, straw and an old wooden bucket.", "torches and one beam of light from above"),
"Log wall top": "The broad walk on top of the fort wall, its broken stones patched with pointed logs, high above a wide valley. Heaps of throwing stones, spears and an iron fire basket.",
"Outlaws' great hall": "A high old stone hall with half its roof replaced by painted wagon covers. Long feast tables, dozens of stolen banners, wine barrels and a smoking hearth.",
"Keep roof": "The wide flat roof of a stone keep, with broken battlements, a giant wooden catapult and mountains all around. Piles of round stones and a ragged black flag.",
}
C = {
"Boss's share of gold": ("A round wooden table with ten single gold coins along its edge, and a huge heap of gold under a heavy iron cage.", "The round table is bare, and the iron cage lies bent beside it.", 1.2),
"Box in a vice": ("A small iron box clamped tight in a big iron vice on a workbench, with broken chisels and saws all around it.", "The iron vice on the workbench is wide open and empty, the broken chisels and saws still around it.", 1.1),
"Chained blacksmith": ("A big handsome man in a leather apron, standing gloomily at an anvil, a hammer in his hand. A heavy iron chain runs from his ankle to the foot of the anvil.", "He stands at the anvil with a broad smile, his hammer on his shoulder. The broken chain lies on the ground.", None),
"Gang boss": ("A huge orc man in a stolen fur coat and gold chains, a dagger in his belt, lounging against a big wagon wheel on a stand and picking his teeth.", "He stands tied to the wagon wheel with rope, arms and legs spread, his fur coat crooked and his face grumpy.", None),
"Dragon skull": ("A huge white dragon skull on a wooden post, all its long teeth made of glittering blue crystal.", "The white skull grins from its post without a single tooth.", 1.6),
"Overturned wagon": ("A merchant's wooden wagon lying on its side with one wheel in the air, sacks of flour, apples and cheeses spilling out.", "The wagon lies on its side, empty, a few squashed apples on the ground.", 1.2),
"Outlaw with a golden lute": ("An old outlaw with a grey beard and wool stuffed into his ears, sitting on a keg and plucking badly at a lute of pure gold with ruby pegs.", "He sits on the keg and beats time with two wooden spoons, grinning. The golden lute is gone.", None),
"Bread oven": ("A round clay oven on a stone base, with a fire below and six golden loaves in its open mouth.", "The mouth of the clay oven is dark and empty, with a few crumbs on its edge.", 1.2),
"Weapons over a tar barrel": ("A rack of swords and axes hanging by one frayed rope from a wooden frame, right above an open barrel of black tar.", "The rope hangs empty from the wooden frame. A few sticky black handles stick out of the tar barrel.", 1.7),
"Burning hay wagon": ("A wooden wagon loaded high with hay, blazing from end to end, with sparks flying in every direction.", "The hay on the wagon is black, wet and flat, without one flame.", 1.8),
"Half invisible bandit": ("A grinning bandit with a big axe, pulling a shimmering magic cloak around himself. One whole half of him has already vanished into thin air.", "He stands there coughing, whole again and white with flour from head to foot. The cloak lies on the ground.", None),
"Horseshoe thrower": ("A grinning outlaw woman hurling horseshoes wildly at an iron post, one flying from her hand. Not one hangs on the post, and many lie far around it.", "All the horseshoes hang on the iron post, and she claps her hands beside it.", None),
"Stolen town gate": ("A fine white town gate with a golden lion on it, set up between two rough logs, its two wings held shut by a big lock.", "Both wings of the white gate stand wide open between the two rough logs.", 2.2),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Chained blacksmith": ('A tall, strong, beautiful woman in a leather apron, shirt and trousers, her red hair tied up, standing gloomily at an anvil, a hammer in her hand. A heavy iron chain runs from her ankle to the foot of the anvil.', 'She stands at the anvil with a broad smile, her hammer on her shoulder. The broken chain lies on the ground.', None),
 "Gang boss": ('A tall, strong orc woman with a thick black braid, in a stolen fur coat, shirt, trousers and gold chains, a dagger in her belt, lounging against a big wagon wheel on a stand and picking her teeth.', 'She stands tied to the wagon wheel with rope, arms and legs spread, in shirt and trousers, her fur coat crooked and her face grumpy.', None),
}
