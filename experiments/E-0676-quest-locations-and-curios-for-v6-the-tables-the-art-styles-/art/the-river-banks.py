# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Fishermen's huts": "A row of small log huts at the edge of a wide river, behind a high fence of sharpened stakes. Drying nets, fish racks and upturned boats.",
"River ford": "A wide river running shallow over flat stones, the broad muddy track of a great herd leading out of it on the far side. Willows and hoof prints.",
"Clay bank": "A high bank of smooth red clay beside a river, with hundreds of round swallow holes in it. Hanging grass roots and fallen lumps of clay.",
"Rapids": "White water rushing between black boulders, with a whole tree trunk jammed across them. Spray, wet moss and dark firs.",
"Flattened reeds": "A round place in high green reeds, pressed flat by some enormous animal. Bent stalks, cattails and a glimpse of still water.",
"Beaver dam": "A dam of logs and mud right across a river, as high as a house, with a calm lake behind it. Trickling water and peeled branches.",
"Beavers' lodge": ("The inside of a giant beavers' lodge, a round dome of woven branches and mud with a dark water hole at the back. Beds of shavings and gnawed logs.", "a fisherman's lantern on a branch"),
"Gnawed trees": "A river bank full of pointed stumps, with a few tall trees still standing on trunks gnawed as thin as a waist. Fallen logs and tooth marks.",
"Fish bone beach": "A small gravel beach where the clean-picked bones of giant fish lie about like broken combs. Driftwood, big shells and river weed.",
"Drowned trees": "A flooded wood where old trees stand on high bare roots in still brown water. Hanging moss, duckweed and a sunken rowing boat.",
"Salmon falls": "A wide waterfall coming down in low rocky steps, with boulders full of claw marks. Leaping white water, fish bones and dark firs.",
"Snake tree": "A huge dead tree on a river island, with the pale shed skins of giant snakes hanging from all its branches. Tangled bare roots and driftwood.",
}
C = {
"Gold washing trough": ("A long sloping wooden trough on legs, wet with river water, gold nuggets shining between its ribs.", "The wooden trough is wet and bare, with only a little grey sand in it.", 1.0),
"Boat full of leeches": ("An old wooden rowing boat on two blocks, full of brown water and fat black leeches, a small locked box sticking half out of it.", "The rowing boat on its blocks is empty, a few last drops running out of it.", .8),
"Soaked knight": ("An orc man in heavy, dripping armour, sitting shivering on a driftwood log and pouring water out of his boot.", "He sits on the log with both boots on and a big grin, his sword over his shoulder.", None),
"Fish poacher": ("A wolfkin woman in high waxed boots, kneeling beside a heap of fishing net and slyly counting stolen fish into a basket.", "She sits scowling beside the basket, wrapped tightly in her own net, her roped hands sticking out.", None),
"Blue crayfish shells": ("A heap of shed giant crayfish shells, claws and tails, shining as blue as sapphires.", "Only a few broken grey shells are left.", .6),
"Baskets of salmon": ("Three big wicker baskets full of fresh silver salmon.", "The three wicker baskets are empty, with a few silver scales in them.", .7),
"Otter with a pearl": ("A brown otter as big as a person, sitting up and turning a shining pearl as big as an apple in its paws.", "The big otter sits there turning a round grey pebble in its paws, just as happy.", 1.1),
"Bed of wood shavings": ("A high, wide heap of soft, curly wood shavings with a fisherman's checked blanket spread on it like a bed.", "The heap of shavings is pressed flat, and the blanket lies rumpled on it.", .8),
"Crocodile with jammed jaws": ("A giant crocodile with a gnawed log jammed upright in its wide-open jaws, unable to bite and rolling its eyes.", "The giant crocodile lies there sulking, its jaws tied shut with a thick rope and the log beside it.", 1.2),
"Stone-throwing otters": ("Five brown otters on a heap of river pebbles, laughing and hurling a hail of stones.", "The five otters sit quietly on their heap of pebbles, each holding a fish in its paws.", 1.1),
"Giant beaver": ("A beaver as big as a cow, beating its flat tail on a hollow log like a drum, its mouth open to call.", "The giant beaver gnaws quietly on a thick willow branch, its tail flat on the ground.", 1.2),
"Giant frog": ("A green frog as big as a cart, whipping its long red tongue far out of its mouth.", "The giant frog sits there puzzled, with a big knot in its tongue.", 1.2),
"Beavers' wall": ("A high wall of gnawed sticks and wet mud, closing the whole way.", "There is a wide gap in the wall, between two heaps of sticks and mud.", 1.8),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Soaked knight": ('An orc woman, tall and athletic, with a long wet braid and heavy, dripping armour, sitting shivering on a driftwood log and pouring water out of her boot.', 'She sits on the log with both boots on and a big grin, her sword over her shoulder.', None),
 "Fish poacher": ('A wolfkin man, lean and strong, in a linen shirt, trousers and high waxed boots, kneeling beside a heap of fishing net and slyly counting stolen fish into a basket.', 'He sits scowling beside the basket, wrapped tightly in his own net, his roped hands sticking out.', None),
}
