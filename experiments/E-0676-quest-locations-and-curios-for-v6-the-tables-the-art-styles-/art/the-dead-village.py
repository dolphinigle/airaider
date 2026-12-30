# art concepts (docs/design/tables.md "Writing an art concept"). R: room -> words, or (words, its own light, its own sky). C: curio -> before, after, height beside a grown person
R = {
"Muddy village road": "A road between rotting timbered cottages with boarded windows, a trail of muddy footprints leading out of every open door. Fallen shutters, broken fences and puddles.",
"Dead farmyard": "A square farmyard between a sagging wooden barn, a crooked henhouse and a row of empty pigsties. A broken cart, a rusty pump and rotten hay.",
"Slimy duck pond": "A round village pond thick with green slime, with a sunken rowing boat and a dead willow. Rotten reeds, a little duck house and a broken jetty.",
"Boarded-up cottage": ("A low cottage room with planks over its windows, an overturned table and a cold open fireplace. Broken plates, a cupboard pushed against the door and torn curtains.", "one candle on the mantelpiece"),
"Mouldy bakery": ("A village bakery with a big brick oven, its shelves full of loaves covered in thick green and blue mould. Torn flour sacks, a broken counter and cobwebs.", "a last glow in the oven"),
"Wheelmaker's yard": "An open timber workshop with wooden wheels of every size hanging under its roof and leaning on its walls. Half-made spokes, saws and an iron tyre ring.",
"Black cabbage field": "Long straight rows of black, rotten cabbages behind a broken fence, with a rusty plough left standing among them. Baskets, a hoe and a torn scarecrow.",
"Rotten water mill": "A crooked wooden mill beside a dry stream, its huge wheel fallen from its axle. Mossy planks, a broken water channel and split flour sacks.",
"Burst graves": "A small village graveyard where every grave has burst open from below, split coffins between the leaning wooden crosses. Heaps of earth, withered wreaths and a low stone wall.",
"Villagers' hiding cellar": ("A round brick cellar with straw beds along its wall, and a ladder up to a trapdoor. Burnt-down candles, empty jars, blankets and bundles.", "the last burning candle stumps"),
"Hollow village oak": "A giant dead oak on a village square, a round bench at its hollow trunk and hundreds of dark lanterns in its branches. Rotten cottages and a dry stone trough.",
"Barn of footprints": ("A huge dark barn with thousands of muddy footprints all over its plank walls, its beams and even its roof. Old hay, pitchforks and hanging ropes.", "lanterns hanging from the beams"),
}
C = {
"Zombie granny knitting": ("A zombie granny in a rocking chair, knitting a very long striped sock that is stuffed full of gold coins.", "She rocks happily with a ball of wool in her lap, and the long sock is gone.", None),
"Zombie dog with box": ("A grey zombie dog before its wooden kennel, holding a small locked box in its mouth like a stick and wagging its bony tail.", "The dog lies flat with its chin on its paws, and the box is gone.", 1.0),
"Stinking pig farmer": ("A big orc farmer stuck in a wooden trough of thick brown muck, flies all around him. He holds his nose and waves desperately.", "He sits in the trough in clean soapy water, shining and laughing, a towel around his neck.", 1.1),
"Looter at a cupboard": ("A catfolk man with a sack full of silver plates, leaning deep into a tall kitchen cupboard and reaching for a last silver spoon.", "The cupboard is locked. His sour face and his roped hands look out through the heart-shaped hole in its door.", 1.8),
"Glowing bread dough": ("A baker's wooden trough brimming with puffy bread dough, which glows softly golden and sparkles as if it were full of stars.", "The trough is scraped empty, with only a little flour on its bottom.", .8),
"Stack of new wheels": ("A high stack of new wooden cart wheels with a rope around it.", "Only one cracked wheel and the loose rope are left.", 1.4),
"Painted wedding chest": ("A wooden chest painted with flowers and birds, a string of big pearls caught in its closed lid.", "The lid of the painted chest stands open, with only a dry bunch of lavender inside.", .75),
"Last living cow": ("A healthy brown cow with a full udder lying in clean straw, a wooden milk bucket beside her.", "The cow chews contentedly on a flower, and the milk bucket is empty.", .9),
"Bull that hates zombies": ("A mighty, snorting brown bull tied to a post, one flattened zombie already under its hooves. It pulls hard at its rope.", "The bull stands proudly on the flat zombie, a bit of cut rope around its neck, its horns lowered.", 1.3),
"Threshing zombies": ("Two zombie farmers in straw hats, swinging heavy wooden flails high over their heads and beating the bare ground with all their might.", "The two zombies sit side by side and rest, their flails on their knees.", None),
"Squeaking gate": ("A crooked wooden garden gate with rusty hinges, swinging between its two posts. Below it two dead men push their heads and arms out of the earth.", "The gate stands straight and still between its posts, its hinges shining with oil. The earth below it is smooth.", 1.2),
"Zombie in the well": ("An old stone well covered in green slime. A dripping zombie climbs out of it, clawing far out with both hands.", "The well is quiet and empty, with only two muddy hand prints on its slimy edge.", 1.3),
"Wagon on its side": ("A big wooden farm wagon lying on its side, barrels, chairs and an iron stove spilled out of it in a heap.", "The wagon stands loaded on its wheels again, turned to the side, a free way beside it.", 1.6),
}
# The other sex of the recruit and the captive (other.py), by the first version's name
O = {
 "Stinking pig farmer": ("An orc woman, strong and beautiful, with thick black braids, in a farmer's shirt and dungarees, stuck in a wooden trough of thick brown muck, flies all around her. She holds her nose and waves desperately.", "An orc woman with thick black braids, in a farmer's shirt and dungarees, sits in the trough in clean soapy water, shining and laughing, a towel around her neck.", 1.1),
 "Looter at a cupboard": ('A catfolk woman, slim and nimble, in a patched vest and trousers, with a sack full of silver plates, leaning deep into a tall kitchen cupboard and reaching for a last silver spoon. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines, a tall, grown-up build.', 'A tall kitchen cupboard, locked. The sour face and roped hands of a catfolk woman look out through the heart-shaped hole in its door. She is plainly a woman of about forty: a long face with strong cheekbones and chin, narrow eyes and laugh lines.', 1.8),
}
