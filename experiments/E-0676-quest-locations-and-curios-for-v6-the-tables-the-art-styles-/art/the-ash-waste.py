# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Ash dunes": ("High grey dunes under a grey sky of falling ash, with the tips of dead black trees sticking out of them. Half-buried cart wheels and bleached bones.", "dim grey daylight", "grey, with falling ash"),
"Glowing cracks": ("A flat grey plain split by long cracks that glow orange, under a grey sky of falling ash. Thin smoke, burnt boulders and dead thorn bushes.", "the orange glow from the cracks", "grey, with falling ash"),
"Giant ribs": ("The ribs of a dead giant, sticking out of the ash like two rows of bent white towers, under a grey sky of falling ash. Huge backbones, half buried.", "dim grey daylight", "grey, with falling ash"),
"Dead giant's helmet": ("The rusty iron helmet of a dead giant, as big as a house, lying in the ash with a stovepipe sticking out of it. Firewood and scrap iron, under a grey sky of falling ash.", "a warm glow from inside the helmet", "grey, with falling ash"),
"Rock breaking yard": ("A wide yard with high heaps of broken grey rock and a long row of iron posts with empty chains. Pickaxes and barrows, under a grey sky of falling ash.", "dim grey daylight", "grey, with falling ash"),
"Captives' camp": ("Rows of patched grey tents with washing lines between them, behind a low fence of iron spikes. Water buckets and cold fire pits, under a grey sky of falling ash.", "dim grey daylight", "grey, with falling ash"),
"Overseers' tower": ("A black iron watchtower on a mound of ash, with a long ladder and a signal horn as big as a boat. Chains and spikes, under a grey sky of falling ash.", "a red lamp in the tower", "grey, with falling ash"),
"Ash sieves": ("A long row of wooden sieves as big as carts on high legs, a neat pointed heap of fine ash under each. Shovels and sacks, under a grey sky of falling ash.", "dim grey daylight", "grey, with falling ash"),
"Ore shed": ("A long open shed of rusty iron with mountains of dark ore that glows red inside, and a row of iron carts. A grey sky of falling ash shows behind it.", "the red glow of the ore", "grey, with falling ash"),
"Jailers' hut": ("A long low hut of rusty iron sheets, with rough bunks, a card table and hundreds of keys on its walls. Whips on hooks, tin mugs and a small stove.", "a smoky oil lamp and the stove"),
"Fighting pit": ("A round arena dug into the ash, with a wall of iron spikes and steep stone benches around it. Broken weapons and iron gates, under a grey sky of falling ash.", "dim grey daylight", "grey, with falling ash"),
"Unfinished demon statue": ("A stone statue of a horned demon lord, as high as a mountain, only half finished and covered with scaffolding and ropes. Cranes and stone blocks, under a grey sky of falling ash.", "dim grey daylight", "grey, with falling ash"),
}
C = {
"Slag heap with gold drops": ("A heap of black slag with fat drops of pure gold in it, like raisins in a cake.", "Only a low heap of crumbled black slag is left, without one drop of gold.", 1.0),
"Hyena with a box": ("A big grey hyena grinning from ear to ear, a small locked box held tight between its teeth.", "The hyena sits there with its tongue hanging out, its mouth empty.", .85),
"Rebel leader": ("A strong orc woman in torn grey clothes and a red headband, sitting on a heap of rocks. Her wrists are chained, but her fists are clenched.", "She sits high on the heap of rocks with one fist raised, the broken chain hanging from her wrists.", None),
"Cruel jailer": ("A broad dragonkin man with a whip and a ring of keys on his belt, sitting on a crate of iron shackles and greedily eating a whole roast chicken.", "He sits on the crate with a sour face, shackled hand and foot. The chicken lies on the ground out of his reach.", None),
"Fire cactus": ("A grey, spiny cactus with three big glowing flowers that sparkle like red rubies.", "The grey cactus stands there without flowers, with three small cut stubs.", 1.1),
"Handcart of tools": ("A wooden handcart full of pickaxes, shovels and big hammers, half of them with broken handles.", "The handcart is empty except for a few broken handles.", .95),
"Broken sedan chair": ("A splendid black sedan chair with horned carvings and one broken carrying pole. Its curtains are woven of real, shining gold thread.", "The black sedan chair stands there with bare, empty windows.", 1.2),
"Water cart": ("A big wooden water barrel on two wheels, with a dripping brass tap and a tin cup on a chain.", "The lid of the barrel hangs open. It is empty, and one last drop hangs from the open tap.", 1.0),
"Old catapult": ("An old wooden catapult, its arm pulled down and loaded with a big rock. It points straight at a small demon watchtower built of bones, with a horned skull on top.", "The arm of the catapult stands straight up. The watchtower is only a heap of bones with a big rock on it.", 1.4),
"Whirl of hot ash": ("A roaring whirlwind of hot grey ash with a fiery core, hurling glowing stones around itself.", "Only a still, round heap of grey ash is left, a few dark stones in it.", 2.0),
"Burning signal basket": ("An iron basket of fire on a tall pole. Its thick red smoke forms a giant hand with one finger pointing straight down.", "The basket on the pole is full of grey ash, without any fire or smoke.", 2.1),
"Racing wheelbarrow": ("An iron wheelbarrow full of glowing slag, racing along all by itself with sparks flying from its wheel.", "The wheelbarrow lies on its side in a heap of grey slag, its wheel in the air.", .8),
"Fence of iron spikes": ("A high fence of thick crossed iron spikes, their points sticking out on all sides, between two heavy iron posts.", "The fence has a wide gap in it, the broken spikes lying on the ground.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Rebel leader": ('A strong orc man with a black braid, in torn grey clothes and a red headband, sitting on a heap of rocks. His wrists are chained, but his fists are clenched.', 'He sits high on the heap of rocks with one fist raised, the broken chain hanging from his wrists.', None),
 "Cruel jailer": ('A tall, strong dragonkin woman in a leather vest and trousers, a whip and a ring of keys on her belt, sitting on a crate of iron shackles and greedily eating a whole roast chicken.', 'She sits on the crate with a sour face, shackled hand and foot. The chicken lies on the ground out of her reach.', None),
}
