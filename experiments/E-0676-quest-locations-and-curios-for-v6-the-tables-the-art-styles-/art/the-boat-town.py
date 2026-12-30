# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Floating town gate": "Two tall ship's masts standing in the water as a gate, a big yellow sail painted with a laughing fish between them. Rope ladders, pennants and houseboats beyond.",
"Boat market": "A square of open water crowded with small flat boats, each heaped high with fruit, flowers, pots or fish. Striped sunshades, baskets and mooring posts.",
"Street under the sails": "A narrow street of planks between two rows of painted houseboats, red, yellow and blue sails stretched above it as a roof. Flower pots, lanterns and little gangways.",
"Map maker's shop": ("A cramped wooden ship's cabin with sea maps on every wall and even the ceiling, and a table covered with globes, inks and compasses. Rolled charts in barrels.", "a brass lamp over the table"),
"Barrel tavern": ("A tavern inside one gigantic old rum barrel, with round plank walls and a curved wooden bar. Small kegs, tin mugs and stools.", "swinging ship's lamps"),
"Smoky fish raft": "A big wooden raft with a long row of clay ovens, hundreds of silver fish hanging in the smoke under a palm-leaf roof. Baskets, firewood and salt barrels.",
"Between the hulls": "A dim passage between the high, tarred wooden sides of two old ships, with lanterns and dripping ropes. Barnacles, portholes and rope ladders.",
"Rope makers' boat": "A very long, very narrow wooden boat with dozens of fresh yellow ropes stretched from one end to the other. Winding wheels, heaps of fibre and coils.",
"Lighthouse ship": "The flat deck of a fat red ship, a light tower in red and white stripes rising from it. A big glass lamp, railings and lifebelts.",
"Wedding boat": "A big flat boat decorated for a wedding, with garlands of white flowers, paper lanterns and one long table. White cloths, wine jugs and a flower arch.",
"Ring of seven ships": "The high carved wooden backs of seven old ships standing in a ring, with lit windows, balconies and seven captains' flags. Gangways, flower boxes and golden carvings.",
"Giant town ship": "One gigantic old wooden ship with a hundred windows, shops and stairs in its side, thick mooring ropes tied to it. Awnings, balconies and washing lines.",
}
C = {
"One-man band": ("A merry man in a bright waistcoat, playing a guitar with a big drum on his back. A hat full of gold coins lies before him.", "He leans panting on his guitar and laughs, the hat before him empty.", None),
"Fishing game": ("A round wooden tub full of floating wooden fish with rings on their noses, a small locked box floating among them. Little rods lean on it.", "Only the wooden fish float in the tub, around an empty spot.", .8),
"Half-tattooed man": ("A huge, bare-chested orc man on a stool with half a blue sea monster tattooed across his chest, showing his empty pocket sadly.", "He stands there with a whole blue sea monster across his chest, flexing his arms and beaming.", None),
"False sea monster show": ("A sly dragonkin woman beside a big barrel. With one hand she waves a green cloth tentacle, with the other she hides purses behind her back.", "She stands in the barrel, only her cross face and her roped hands looking out, the cloth tentacle over her head.", None),
"Giant crab's shell": ("The empty shell of a giant crab, gleaming like polished red gold, set on four wooden posts as the roof of a small stall.", "Only the four wooden posts of the stall are left, with nothing on top.", 2.1),
"Boat full of rum": ("A small flat-bottomed boat set up as a bar, a row of rum barrels lying in it, a brass tap in every one.", "The boat is empty except for one little barrel lying on its side.", 1.1),
"Cake with a golden couple": ("A tall white wedding cake on a small table, two little dancers of pure gold on its top.", "Two pink prawns dance on top of the tall white cake.", 1.7),
"Cook with prawns": ("A laughing, stout woman in an apron behind an iron pan as wide as a cartwheel, full of sizzling pink prawns. She holds out a full bowl.", "She stands behind the empty pan, her hands on her hips, looking very pleased.", None),
"Pelican full of swords": ("An enormous pelican gulping down cutlasses out of a barrel. Four handles stick out of its beak, and more cutlasses still stand in the barrel.", "The pelican sits beside the empty barrel with a fat, bumpy pouch, one wing on its belly.", 1.7),
"Fish-slapping boat women": ("Two angry women in headscarves and aprons, swinging silver fish as long as oars and slapping each other with them.", "The two women sit side by side and laugh, their big fish on the ground.", None),
"Sea lion with horns": ("A sea lion on a painted tub, honking loudly on a row of five brass horns with its nose.", "The sea lion sits on its tub and proudly balances a red ball on its nose. The horns are gone.", 1.7),
"Giant thrashing tuna": ("A live silver-blue tuna, longer than a person, thrashing on a low wooden table and slapping wildly with its heavy tail.", "The big tuna lies quite still on the table, its tail hanging down.", 1.3),
"Gate of oars": ("A high gate made of crossed wooden oars between two posts, held shut by a rusty chain and a great brass padlock.", "The gate of oars stands wide open between its posts, chain and padlock on the ground.", 2.3),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Half-tattooed man": ('A tall, strong orc woman in a short backless top and trousers on a stool, half a blue sea monster tattooed across her back, looking over her shoulder and showing her empty pocket sadly.', 'A tall, strong orc woman in a short backless top and trousers, seen from behind, a whole blue sea monster tattooed across her back, flexing her arms and beaming over her shoulder.', None),
 "False sea monster show": ("A sly, slim dragonkin man in a showman's bright waistcoat beside a big barrel. With one hand he waves a green cloth tentacle, with the other he hides purses behind his back.", 'A dragonkin man stands in a big barrel, only his cross face and his roped hands looking out, a green cloth tentacle over his head.', None),
}
