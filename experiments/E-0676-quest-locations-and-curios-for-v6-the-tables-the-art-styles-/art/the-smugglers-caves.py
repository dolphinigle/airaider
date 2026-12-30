# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Secret tavern cellar": ("A brick tavern cellar where the front of a giant false barrel stands open like a door, with a dark tunnel behind it. Wine racks, real barrels and hanging hams.", "a lantern on a wine rack"),
"Crate tunnel": ("A long straight tunnel in brown rock, stacked on both sides up to the roof with wooden crates. Crowbars, loose straw and a small hand cart.", "lanterns hung on the crates"),
"Dripping cave": ("A high cave full of dripping stone pillars, some as thick as towers, with shallow pools between them. Glistening wet rock and pale stone icicles.", "faintly glowing blue mushrooms"),
"Smugglers' bunks": ("A low rock cave fitted with rows of bunks made from crates. Striped blankets, drying socks, sea bags and a small iron stove.", "the fire in the iron stove"),
"Spice store": ("A dry round cave with open sacks of red, yellow and orange spices heaped up along its walls. Brass scales, wooden scoops and bundles of cinnamon.", "hanging brass lamps"),
"Rope shaft": "The bottom of a tall round shaft of grey rock, open to the sky, with ropes, pulleys and baskets hanging down its walls. Ferns, iron hooks and stacked crates.",
"Barrel cave": ("A wide rock cave where hundreds of oak barrels lie stacked in pyramids, a lantern on the top of each. Coiled ropes, hoists and wooden taps.", "the lanterns on the barrels"),
"Low-tide boat cave": ("A low cave where the tide has gone out, with small black boats lying tilted on the sand and seaweed on their ropes. Mussels, oars and little pools.", "ship's lanterns on iron hooks"),
"Seaweed cave mouth": "A wide low cave mouth hung with long green seaweed, with the bright sea and white breakers outside. Wet black rock, barnacles and driftwood.",
"Secret landing place": ("A big sea cave with wooden landing stages, rowing boats on dark green water and a small loading crane. Mooring posts, nets and stacked chests.", "torches along the landing stages"),
"Hidden ship cave": ("A gigantic sea cave with a whole black sailing ship moored inside, its masts nearly touching the roof. Rope ladders, a gangplank and heaps of cargo.", "lanterns along the ship's side"),
"Smuggler chief's parlour": ("A cave made into a rich parlour, with silk sofas and a big round window looking out over the sea. Carved cabinets, porcelain vases and silver trays.", "crystal lamps"),
}
C = {
"Cheese full of coins": ("A yellow cheese as big as a cartwheel, standing on edge on a wooden block, gold coins shining in its holes.", "The big yellow cheese has one large hole right through it, without a single coin.", 1.1),
"Lobster with a box": ("A huge blue lobster in a big wicker trap, holding a small iron box tightly in its claws.", "The blue lobster sits in the open trap with empty claws and looks insulted.", .7),
"Tied customs officer": ("A dragonkin woman in a smart blue officer's coat, tied to a wooden post with thick rope and very angry about it.", "She stands free at the post, rolling up her sleeves with a grim smile, the ropes at her feet.", None),
"Smuggler": ("A catfolk man in a striped shirt and a red neckerchief, a cutlass at his belt, stuffing straw and bottles into a big open barrel.", "He is stuck in the barrel, only his grumpy head and his roped hands sticking out over the edge, straw in his hair.", None),
"Red coral": ("A branching tree of bright red coral growing on a wet black rock.", "Only short red stumps are left on the wet black rock.", 1.0),
"Smugglers' crates": ("A stack of wooden crates half hidden under a fishing net, one of them open and full of shining silk and coffee beans.", "The fishing net lies over a few open crates with nothing but straw in them.", 1.1),
"Golden lion painted grey": ("A small lion statue on a wooden pallet, painted grey like stone, bright gold shining where the paint has flaked off.", "The wooden pallet is empty except for a few flakes of grey paint.", .8),
"Crate of medicine": ("An open wooden crate packed with straw, brown medicine bottles and rolled white bandages, a red cross on its side.", "There is only straw in the crate, with a few empty bottles on top.", .6),
"Kicking smugglers' donkey": ("A grey pack donkey on a chain, kicking a big smuggler so hard that his cutlass and one boot fly through the air.", "The donkey stands free with pricked ears. The smuggler lies flat behind it, a hoof print on his trousers.", 1.2),
"Torn net of bottles": ("A tall wooden hoist with a torn net full of glass bottles, which rain down and smash to sharp splinters.", "The net of bottles lies on the ground beside the wooden hoist, and no bottle falls.", 2.2),
"Lookout with toothache": ("A miserable smuggler with a swollen cheek tied up in a cloth, lifting a big shell horn to his mouth to blow it.", "He smiles from ear to ear without the cloth. The shell horn lies on the ground.", None),
"Barrel with two legs": ("A wooden barrel running wildly on two bare legs, a smuggler hidden inside it.", "The barrel stands still on the ground, two frightened eyes looking out under its lid.", 1.0),
"Rock made of cloth": ("A big grey rock filling the gap between two real ones. It is only painted cloth on a wooden frame, with a patch sewn on it and a wooden strut showing.", "The painted cloth lies on the ground between the two rocks, and the wooden frame stands empty and open.", 1.9),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Tied customs officer": ("A broad-shouldered dragonkin man in a smart blue officer's coat, tied to a wooden post with thick rope and very angry about it.", "He stands free at the wooden post in his smart blue officer's coat, rolling up his sleeves with a grim smile, the ropes at his feet.", None),
 "Smuggler": ("A catfolk woman in a striped blouse, a red neckerchief and wide sailor's trousers, a cutlass at her belt, stuffing straw and bottles into a big open barrel. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.", 'She is stuck in the big barrel, only her grumpy head and her roped hands sticking out over the edge, straw in her hair. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', None),
}
